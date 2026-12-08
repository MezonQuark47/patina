#include <thru-sdk/c/tn_sdk.h>
#include <thru-sdk/c/tn_sdk_syscall.h>
#include <thru-sdk/c/tn_sdk_programs.h>

#include "patina_market.h"

static tsdk_program_addr_t const NFT_PROGRAM    = { .uc = TSDK_NFT_PROGRAM_ADDR_BYTES };
static tsdk_program_addr_t const TOKEN_PROGRAM  = { .uc = TSDK_TOKEN_PROGRAM_ADDR_BYTES };
static tsdk_program_addr_t const EOA_PROGRAM    = { .uc = TSDK_EOA_PROGRAM_ADDR_BYTES };
static tsdk_program_addr_t const WALLET_PROGRAM = { .uc = TSDK_WALLET_PROGRAM_ADDR_BYTES };

static uchar const CONFIG_SEED[ TN_SEED_SIZE ] = "patina.config";

/* Layouts owned by other programs, taken from their published ABIs. */

#define NFT_ACCOUNT_TYPE_NFT_V1     ((uchar)2)
#define TOKEN_ACCOUNT_TYPE_TOKEN_V1 ((uchar)2)

typedef struct __attribute__(( packed )) {
  uchar       account_type;
  tn_pubkey_t mint;
  tn_pubkey_t owner;
  ulong       id;
  ulong       flags;
  uchar       uri[ 256 ];
} nft_account_t;

typedef struct __attribute__(( packed )) {
  uchar       account_type;
  tn_pubkey_t mint;
  tn_pubkey_t owner;
  ulong       amount;
  uchar       is_frozen;
} token_account_t;

typedef struct __attribute__(( packed )) {
  uint   discriminant;
  ushort nft_idx;
  ushort dest_idx;
  ushort mint_idx;
} nft_transfer_ix_t;

typedef struct __attribute__(( packed )) {
  uchar  tag;
  ushort source_idx;
  ushort dest_idx;
  ulong  amount;
} token_transfer_ix_t;

typedef struct __attribute__(( packed )) {
  uint   tag;
  ulong  amount;
  ushort from_idx;
  ushort to_idx;
} eoa_transfer_ix_t;

typedef struct __attribute__(( packed )) {
  uchar  tag;
  ushort wallet_idx;
  ushort to_idx;
  ulong  amount;
} wallet_transfer_ix_t;

/* tsdk_invoke_auth_t ends in a flexible array, so give it room for one index. */
typedef union {
  tsdk_invoke_auth_t hdr;
  uchar              raw[ sizeof( tsdk_invoke_auth_t ) + sizeof( ushort ) ];
} single_auth_t;

static inline void
check( int ok, ulong err ) {
  if( !ok ) tsdk_revert( err );
}

static inline tn_pubkey_t const *
addr_at( ushort idx ) {
  return tsdk_txn_get_acct_addrs( tsdk_get_txn( ) ) + idx;
}

static inline int
same_key( void const * a, void const * b ) {
  return !memcmp( a, b, sizeof( tn_pubkey_t ) );
}

static void
check_indices( ushort const * idxs, ulong cnt ) {
  for( ulong i = 0UL; i < cnt; i++ ) {
    check( tsdk_is_account_idx_valid( idxs[ i ] ), PATINA_ERR_BAD_ACCOUNT_INDEX );
  }
}

static void
invoke( void const * ix, ulong ix_sz, ushort program_idx, tsdk_invoke_auth_t const * auth ) {
  ulong callee_err = 0UL;
  ulong res = tsys_invoke( ix, ix_sz, program_idx, auth, &callee_err );
  if( res != TSDK_SUCCESS ) tsdk_revert( res );
  if( callee_err != TSDK_SUCCESS ) tsdk_revert( callee_err );
}

static void
make_writable( ushort idx ) {
  check( tsys_set_account_data_writable( idx ) == TSDK_SUCCESS, PATINA_ERR_ACCOUNT_WRITE );
}

static void
emit( uchar kind, uchar currency, tn_pubkey_t const * nft, tn_pubkey_t const * actor, ulong price ) {
  patina_event_t ev;
  ev.kind     = kind;
  ev.currency = currency;
  ev.nft      = *nft;
  ev.actor    = *actor;
  ev.price    = price;
  tsys_emit_event( &ev, sizeof( ev ) );
}

/* price * bps / 10_000 without a 128-bit intermediate. */
static ulong
fee_for( ulong price, ushort bps ) {
  return ( price / 10000UL ) * bps + ( ( price % 10000UL ) * bps ) / 10000UL;
}

static patina_config_t const *
load_config( ushort idx ) {
  tsdk_account_meta_t const * meta = tsdk_get_account_meta( idx );
  uchar const *               data = tsdk_get_account_data_ptr( idx );
  check( tsdk_account_exists( idx ) &&
         tsdk_is_account_owned_by_current_program( idx ) &&
         tsdk_account_is( data, meta->data_sz, PATINA_ACCOUNT_CONFIG_V1, sizeof( patina_config_t ) ),
         PATINA_ERR_BAD_CONFIG );
  return (patina_config_t const *)data;
}

static patina_listing_t *
load_listing( ushort idx ) {
  tsdk_account_meta_t const * meta = tsdk_get_account_meta( idx );
  uchar *                     data = tsdk_get_account_data_ptr( idx );
  check( tsdk_account_exists( idx ) &&
         tsdk_is_account_owned_by_current_program( idx ) &&
         tsdk_account_is( data, meta->data_sz, PATINA_ACCOUNT_LISTING_V1, sizeof( patina_listing_t ) ),
         PATINA_ERR_BAD_LISTING );
  return (patina_listing_t *)data;
}

static nft_account_t const *
load_nft( ushort idx, ushort mint_idx ) {
  tsdk_account_meta_t const * meta = tsdk_get_account_meta( idx );
  uchar const *               data = tsdk_get_account_data_ptr( idx );
  check( tsdk_account_exists( idx ) &&
         same_key( &meta->owner, NFT_PROGRAM.uc ) &&
         tsdk_account_is( data, meta->data_sz, NFT_ACCOUNT_TYPE_NFT_V1, sizeof( nft_account_t ) ),
         PATINA_ERR_BAD_NFT );

  nft_account_t const * nft = (nft_account_t const *)data;
  check( same_key( &nft->mint, addr_at( mint_idx ) ), PATINA_ERR_BAD_NFT );
  return nft;
}

static token_account_t const *
load_usd_account( ushort idx, patina_config_t const * cfg ) {
  tsdk_account_meta_t const * meta = tsdk_get_account_meta( idx );
  uchar const *               data = tsdk_get_account_data_ptr( idx );
  check( tsdk_account_exists( idx ) &&
         same_key( &meta->owner, TOKEN_PROGRAM.uc ) &&
         tsdk_account_is( data, meta->data_sz, TOKEN_ACCOUNT_TYPE_TOKEN_V1, sizeof( token_account_t ) ),
         PATINA_ERR_BAD_PAYOUT );

  token_account_t const * acct = (token_account_t const *)data;
  check( same_key( &acct->mint, &cfg->usd_mint ), PATINA_ERR_BAD_CURRENCY );
  return acct;
}

/* Where the seller gets paid. THRU lands on the seller's own account, so the
   recipient has to be the seller. THRUSD lands on a token account the seller
   owns. */
static void
check_payout( uchar currency, ushort payout_idx, tn_pubkey_t const * seller, patina_config_t const * cfg ) {
  if( currency == PATINA_CURRENCY_THRU ) {
    check( same_key( addr_at( payout_idx ), seller ), PATINA_ERR_BAD_PAYOUT );
  } else if( currency == PATINA_CURRENCY_THRUSD ) {
    token_account_t const * acct = load_usd_account( payout_idx, cfg );
    check( same_key( &acct->owner, seller ), PATINA_ERR_BAD_PAYOUT );
  } else {
    tsdk_revert( PATINA_ERR_BAD_CURRENCY );
  }
}

static void
move_nft( ushort nft_program_idx, ushort nft_idx, ushort dest_idx, ushort mint_idx, ushort escrow_idx ) {
  nft_transfer_ix_t ix = {
    .discriminant = 2U,
    .nft_idx      = nft_idx,
    .dest_idx     = dest_idx,
    .mint_idx     = mint_idx,
  };

  if( escrow_idx == 0U ) {
    invoke( &ix, sizeof( ix ), nft_program_idx, NULL );
    return;
  }

  single_auth_t auth;
  auth.hdr.magic         = TSDK_INVOKE_AUTH_MAGIC;
  auth.hdr.auth_cnt      = 1U;
  auth.hdr.deauth_cnt    = 0U;
  auth.hdr.acc_idxs[ 0 ] = escrow_idx;
  invoke( &ix, sizeof( ix ), nft_program_idx, &auth.hdr );
}

static void
pay( uchar currency, ushort program_idx, ushort from_idx, ushort to_idx, ulong amount ) {
  if( !amount ) return;

  if( currency == PATINA_CURRENCY_THRUSD ) {
    check( tsdk_is_program_at_idx( program_idx, &TOKEN_PROGRAM ), PATINA_ERR_BAD_PROGRAM );
    token_transfer_ix_t ix = { .tag = 2U, .source_idx = from_idx, .dest_idx = to_idx, .amount = amount };
    invoke( &ix, sizeof( ix ), program_idx, NULL );
    return;
  }

  /* Native THRU can only leave an account through the program that owns it. */
  if( tsdk_is_program_at_idx( program_idx, &EOA_PROGRAM ) ) {
    eoa_transfer_ix_t ix = { .tag = 1U, .amount = amount, .from_idx = from_idx, .to_idx = to_idx };
    invoke( &ix, sizeof( ix ), program_idx, NULL );
  } else if( tsdk_is_program_at_idx( program_idx, &WALLET_PROGRAM ) ) {
    wallet_transfer_ix_t ix = { .tag = 2U, .wallet_idx = from_idx, .to_idx = to_idx, .amount = amount };
    invoke( &ix, sizeof( ix ), program_idx, NULL );
  } else {
    tsdk_revert( PATINA_ERR_BAD_PROGRAM );
  }
}

static void
handle_configure( uchar const * data, ulong sz ) {
  check( sz >= sizeof( patina_configure_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_configure_args_t const * args = (patina_configure_args_t const *)data;
  check( sz == sizeof( patina_configure_args_t ) + args->proof_sz, PATINA_ERR_BAD_INSTRUCTION );
  check( args->fee_bps <= PATINA_MAX_FEE_BPS, PATINA_ERR_BAD_FEE );

  ushort idx = args->config_idx;
  check( tsdk_is_account_idx_valid( idx ), PATINA_ERR_BAD_ACCOUNT_INDEX );

  patina_config_t * cfg;
  if( tsdk_account_exists( idx ) ) {
    cfg = (patina_config_t *)load_config( idx );
    check( tsdk_is_account_authorized_by_pubkey( &cfg->admin ), PATINA_ERR_UNAUTHORIZED );
    make_writable( idx );
  } else {
    uchar const * proof = data + sizeof( patina_configure_args_t );
    check( tsys_account_create( idx, CONFIG_SEED, proof, args->proof_sz ) == TSDK_SUCCESS,
           PATINA_ERR_ACCOUNT_CREATE );
    make_writable( idx );
    check( tsys_account_resize( idx, sizeof( patina_config_t ) ) == TSDK_SUCCESS, PATINA_ERR_ACCOUNT_WRITE );

    cfg = tsdk_get_account_data_ptr( idx );
    cfg->account_type = PATINA_ACCOUNT_CONFIG_V1;
    cfg->admin        = *addr_at( 0U );
  }

  cfg->fee_bps      = args->fee_bps;
  cfg->treasury     = args->treasury;
  cfg->treasury_usd = args->treasury_usd;
  cfg->usd_mint     = args->usd_mint;
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_list( uchar const * data, ulong sz ) {
  check( sz >= sizeof( patina_list_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_list_args_t const * args = (patina_list_args_t const *)data;
  check( sz == sizeof( patina_list_args_t ) + args->proof_sz, PATINA_ERR_BAD_INSTRUCTION );

  ushort const idxs[] = { args->config_idx, args->listing_idx, args->nft_idx,
                          args->mint_idx, args->nft_program_idx, args->payout_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );
  check( args->price > 0UL, PATINA_ERR_BAD_PRICE );
  check( tsdk_is_program_at_idx( args->nft_program_idx, &NFT_PROGRAM ), PATINA_ERR_BAD_PROGRAM );

  patina_config_t const * cfg = load_config( args->config_idx );
  nft_account_t const *   nft = load_nft( args->nft_idx, args->mint_idx );
  tn_pubkey_t             seller = nft->owner;

  check( tsdk_is_account_authorized_by_pubkey( &seller ), PATINA_ERR_UNAUTHORIZED );
  check_payout( args->currency, args->payout_idx, &seller, cfg );

  ushort idx = args->listing_idx;
  patina_listing_t * listing;
  if( tsdk_account_exists( idx ) ) {
    listing = load_listing( idx );
    check( same_key( &listing->nft, addr_at( args->nft_idx ) ), PATINA_ERR_BAD_LISTING );
    check( listing->state == PATINA_LISTING_CLOSED, PATINA_ERR_LISTING_OPEN );
    make_writable( idx );
  } else {
    /* One listing account per NFT, addressed by the NFT's own address. */
    uchar const * proof = data + sizeof( patina_list_args_t );
    check( tsys_account_create( idx, addr_at( args->nft_idx )->uc, proof, args->proof_sz ) == TSDK_SUCCESS,
           PATINA_ERR_ACCOUNT_CREATE );
    make_writable( idx );
    check( tsys_account_resize( idx, sizeof( patina_listing_t ) ) == TSDK_SUCCESS, PATINA_ERR_ACCOUNT_WRITE );

    listing = tsdk_get_account_data_ptr( idx );
    listing->account_type = PATINA_ACCOUNT_LISTING_V1;
    listing->nft          = *addr_at( args->nft_idx );
  }

  listing->state       = PATINA_LISTING_OPEN;
  listing->currency    = args->currency;
  listing->mint        = *addr_at( args->mint_idx );
  listing->seller      = seller;
  listing->payout      = *addr_at( args->payout_idx );
  listing->price       = args->price;
  listing->listed_slot = tsdk_get_current_block_ctx( )->slot;

  move_nft( args->nft_program_idx, args->nft_idx, idx, args->mint_idx, 0U );

  emit( PATINA_EVENT_LISTED, args->currency, &listing->nft, &seller, args->price );
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_cancel( uchar const * data, ulong sz ) {
  check( sz == sizeof( patina_cancel_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_cancel_args_t const * args = (patina_cancel_args_t const *)data;

  ushort const idxs[] = { args->listing_idx, args->nft_idx, args->mint_idx,
                          args->nft_program_idx, args->seller_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );
  check( tsdk_is_program_at_idx( args->nft_program_idx, &NFT_PROGRAM ), PATINA_ERR_BAD_PROGRAM );

  patina_listing_t * listing = load_listing( args->listing_idx );
  check( listing->state == PATINA_LISTING_OPEN, PATINA_ERR_LISTING_CLOSED );
  check( same_key( &listing->nft, addr_at( args->nft_idx ) ), PATINA_ERR_BAD_NFT );
  check( same_key( &listing->mint, addr_at( args->mint_idx ) ), PATINA_ERR_BAD_NFT );
  check( same_key( &listing->seller, addr_at( args->seller_idx ) ), PATINA_ERR_UNAUTHORIZED );
  check( tsdk_is_account_authorized_by_idx( args->seller_idx ), PATINA_ERR_UNAUTHORIZED );

  make_writable( args->listing_idx );
  listing->state = PATINA_LISTING_CLOSED;

  move_nft( args->nft_program_idx, args->nft_idx, args->seller_idx, args->mint_idx, args->listing_idx );

  emit( PATINA_EVENT_CANCELLED, listing->currency, &listing->nft, &listing->seller, listing->price );
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_buy( uchar const * data, ulong sz ) {
  check( sz == sizeof( patina_buy_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_buy_args_t const * args = (patina_buy_args_t const *)data;

  ushort const idxs[] = { args->config_idx, args->listing_idx, args->nft_idx, args->mint_idx,
                          args->nft_program_idx, args->buyer_idx, args->pay_from_idx,
                          args->payout_idx, args->treasury_idx, args->pay_program_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );
  check( tsdk_is_program_at_idx( args->nft_program_idx, &NFT_PROGRAM ), PATINA_ERR_BAD_PROGRAM );

  patina_config_t const * cfg     = load_config( args->config_idx );
  patina_listing_t *      listing = load_listing( args->listing_idx );
  check( listing->state == PATINA_LISTING_OPEN, PATINA_ERR_LISTING_CLOSED );
  check( same_key( &listing->nft, addr_at( args->nft_idx ) ), PATINA_ERR_BAD_NFT );
  check( same_key( &listing->mint, addr_at( args->mint_idx ) ), PATINA_ERR_BAD_NFT );

  /* The buyer signs for an exact price and currency, so a reprice that lands
     first makes the purchase fail instead of charging something else. */
  check( listing->price == args->price && listing->currency == args->currency, PATINA_ERR_PRICE_CHANGED );

  tn_pubkey_t const * buyer = addr_at( args->buyer_idx );
  check( tsdk_is_account_authorized_by_idx( args->buyer_idx ), PATINA_ERR_UNAUTHORIZED );
  check( !same_key( buyer, &listing->seller ), PATINA_ERR_SELF_TRADE );
  check( same_key( addr_at( args->payout_idx ), &listing->payout ), PATINA_ERR_BAD_PAYOUT );

  if( listing->currency == PATINA_CURRENCY_THRU ) {
    check( same_key( addr_at( args->pay_from_idx ), buyer ), PATINA_ERR_BAD_PAYOUT );
    check( same_key( addr_at( args->treasury_idx ), &cfg->treasury ), PATINA_ERR_BAD_CONFIG );
  } else {
    token_account_t const * from = load_usd_account( args->pay_from_idx, cfg );
    check( same_key( &from->owner, buyer ), PATINA_ERR_UNAUTHORIZED );
    check( same_key( addr_at( args->treasury_idx ), &cfg->treasury_usd ), PATINA_ERR_BAD_CONFIG );
  }

  ulong fee = fee_for( listing->price, cfg->fee_bps );
  pay( listing->currency, args->pay_program_idx, args->pay_from_idx, args->payout_idx, listing->price - fee );
  pay( listing->currency, args->pay_program_idx, args->pay_from_idx, args->treasury_idx, fee );

  make_writable( args->listing_idx );
  listing->state         = PATINA_LISTING_CLOSED;
  listing->last_buyer    = *buyer;
  listing->last_price    = listing->price;
  listing->last_currency = listing->currency;
  listing->sale_count   += 1UL;

  move_nft( args->nft_program_idx, args->nft_idx, args->buyer_idx, args->mint_idx, args->listing_idx );

  emit( PATINA_EVENT_SOLD, listing->currency, &listing->nft, buyer, listing->price );
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_reprice( uchar const * data, ulong sz ) {
  check( sz == sizeof( patina_reprice_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_reprice_args_t const * args = (patina_reprice_args_t const *)data;

  ushort const idxs[] = { args->config_idx, args->listing_idx, args->payout_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );
  check( args->price > 0UL, PATINA_ERR_BAD_PRICE );

  patina_config_t const * cfg     = load_config( args->config_idx );
  patina_listing_t *      listing = load_listing( args->listing_idx );
  check( listing->state == PATINA_LISTING_OPEN, PATINA_ERR_LISTING_CLOSED );
  check( tsdk_is_account_authorized_by_pubkey( &listing->seller ), PATINA_ERR_UNAUTHORIZED );
  check_payout( args->currency, args->payout_idx, &listing->seller, cfg );

  make_writable( args->listing_idx );
  listing->currency = args->currency;
  listing->price    = args->price;
  listing->payout   = *addr_at( args->payout_idx );

  emit( PATINA_EVENT_REPRICED, args->currency, &listing->nft, &listing->seller, args->price );
  tsdk_return( TSDK_SUCCESS );
}

/* The VM hands every frame its own instruction bytes in a0/a1. Reading them
   from the transaction instead would break as soon as the wallet program
   invokes us, since the transaction body then holds the wallet's payload. */
TSDK_ENTRYPOINT_FN void
start( uchar const * data, ulong sz ) {
  check( data != NULL && sz >= 1UL, PATINA_ERR_BAD_INSTRUCTION );

  switch( data[ 0 ] ) {
    case PATINA_IX_CONFIGURE: handle_configure( data, sz ); break;
    case PATINA_IX_LIST:      handle_list( data, sz );      break;
    case PATINA_IX_CANCEL:    handle_cancel( data, sz );    break;
    case PATINA_IX_BUY:       handle_buy( data, sz );       break;
    case PATINA_IX_REPRICE:   handle_reprice( data, sz );   break;
    default: break;
  }
  tsdk_revert( PATINA_ERR_BAD_INSTRUCTION );
}
