#include <thru-sdk/c/tn_sdk.h>
#include <thru-sdk/c/tn_sdk_programs.h>
#include <thru-sdk/c/tn_sdk_sha256.h>
#include <thru-sdk/c/tn_sdk_syscall.h>

#include "patina_market.h"

static tsdk_program_addr_t const NFT_PROGRAM    = { .uc = TSDK_NFT_PROGRAM_ADDR_BYTES };
static tsdk_program_addr_t const TOKEN_PROGRAM  = { .uc = TSDK_TOKEN_PROGRAM_ADDR_BYTES };
static tsdk_program_addr_t const EOA_PROGRAM    = { .uc = TSDK_EOA_PROGRAM_ADDR_BYTES };
static tsdk_program_addr_t const WALLET_PROGRAM = { .uc = TSDK_WALLET_PROGRAM_ADDR_BYTES };

static uchar const CONFIG_SEED[ TN_SEED_SIZE ] = "patina.config";
static uchar const VAULT_SEED[ TN_SEED_SIZE ]  = "patina.vault";

static char const COLLECTION_TAG[] = "patina.collection";
static char const OFFER_TAG[]      = "patina.offer";
static char const AUCTION_TAG[]    = "patina.auction";
static char const CLAIM_TAG[]      = "patina.claim";
static char const INFO_TAG[]       = "patina.info";
static char const PROFILE_TAG[]    = "patina.profile";
static char const COFFER_TAG[]     = "patina.coffer";
static char const DROP_TAG[]       = "patina.drop";
static char const ALLOW_TAG[]      = "patina.allow";
static char const MINTED_TAG[]     = "patina.minted";

/* Layouts owned by other programs, taken from their published ABIs. */

#define NFT_ACCOUNT_TYPE_MINT_V1    ((uchar)1)
#define NFT_ACCOUNT_TYPE_NFT_V1     ((uchar)2)
#define TOKEN_ACCOUNT_TYPE_TOKEN_V1 ((uchar)2)

typedef struct __attribute__(( packed )) {
  uchar       account_type;
  tn_pubkey_t mint_authority;
  ulong       supply;
  ulong       next_id;
} nft_mint_t;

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
  uint   discriminant;
  ushort mint_idx;
  ushort nft_idx;
  ushort owner_idx;
  ulong  flags;
  uchar  uri[ PATINA_URI_LEN ];
  uchar  proof[ PATINA_MAX_MINT_PROOF ];
} nft_mint_to_ix_t;

typedef struct __attribute__(( packed )) {
  uint        discriminant;
  ushort      mint_idx;
  tn_pubkey_t new_authority;
} nft_set_authority_ix_t;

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

static inline ulong
now_slot( void ) {
  return tsdk_get_current_block_ctx( )->slot;
}

static void
check_indices( ushort const * idxs, ulong cnt ) {
  for( ulong i = 0UL; i < cnt; i++ ) {
    check( tsdk_is_account_idx_valid( idxs[ i ] ), PATINA_ERR_BAD_ACCOUNT_INDEX );
  }
}

static void
invoke( void const * ix, ulong ix_sz, ushort program_idx, ushort auth_idx ) {
  ulong callee_err = 0UL;
  ulong res;
  if( auth_idx == 0U ) {
    res = tsys_invoke( ix, ix_sz, program_idx, NULL, &callee_err );
  } else {
    single_auth_t auth;
    auth.hdr.magic         = TSDK_INVOKE_AUTH_MAGIC;
    auth.hdr.auth_cnt      = 1U;
    auth.hdr.deauth_cnt    = 0U;
    auth.hdr.acc_idxs[ 0 ] = auth_idx;
    res = tsys_invoke( ix, ix_sz, program_idx, &auth.hdr, &callee_err );
  }
  if( res != TSDK_SUCCESS ) tsdk_revert( res );
  if( callee_err != TSDK_SUCCESS ) tsdk_revert( callee_err );
}

static void
make_writable( ushort idx ) {
  check( tsys_set_account_data_writable( idx ) == TSDK_SUCCESS, PATINA_ERR_ACCOUNT_WRITE );
}

static void *
create_account( ushort idx, uchar const seed[ TN_SEED_SIZE ], uchar const * proof, ulong proof_sz, ulong data_sz ) {
  check( tsys_account_create( idx, seed, proof, proof_sz ) == TSDK_SUCCESS, PATINA_ERR_ACCOUNT_CREATE );
  make_writable( idx );
  check( tsys_account_resize( idx, data_sz ) == TSDK_SUCCESS, PATINA_ERR_ACCOUNT_WRITE );
  return tsdk_get_account_data_ptr( idx );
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
share_of( ulong price, ushort bps ) {
  return ( price / 10000UL ) * bps + ( ( price % 10000UL ) * bps ) / 10000UL;
}

/* ---- addresses ---------------------------------------------------------- */

static void
hashed_seed( char const * tag, ulong tag_sz, tn_pubkey_t const * a, tn_pubkey_t const * b, uchar out[ TN_SEED_SIZE ] ) {
  uchar buf[ 32UL + 2UL * sizeof( tn_pubkey_t ) ];
  ulong sz = 0UL;
  memcpy( buf, tag, tag_sz );
  sz += tag_sz;
  memcpy( buf + sz, a, sizeof( tn_pubkey_t ) );
  sz += sizeof( tn_pubkey_t );
  if( b ) {
    memcpy( buf + sz, b, sizeof( tn_pubkey_t ) );
    sz += sizeof( tn_pubkey_t );
  }
  tsdk_sha256_hash( buf, sz, out );
}

static int
is_derived( ushort idx, uchar const seed[ TN_SEED_SIZE ] ) {
  tn_pubkey_t expect;
  tsdk_create_program_defined_account_address( tsdk_get_current_program_acc_addr( ), 0U, seed, &expect );
  return same_key( addr_at( idx ), &expect );
}

/* ---- loaders ------------------------------------------------------------ */

static void *
load_own( ushort idx, uchar type, ulong sz, ulong err ) {
  tsdk_account_meta_t const * meta = tsdk_get_account_meta( idx );
  uchar *                     data = tsdk_get_account_data_ptr( idx );
  check( tsdk_account_exists( idx ) &&
         tsdk_is_account_owned_by_current_program( idx ) &&
         tsdk_account_is( data, meta->data_sz, type, sz ),
         err );
  return data;
}

#define load_config( idx )  ( (patina_config_t const *)load_own( idx, PATINA_ACCOUNT_CONFIG_V1, sizeof( patina_config_t ), PATINA_ERR_BAD_CONFIG ) )
#define load_offer( idx )   ( (patina_offer_t *)load_own( idx, PATINA_ACCOUNT_OFFER_V1, sizeof( patina_offer_t ), PATINA_ERR_BAD_OFFER ) )
#define load_vault( idx )   ( (patina_vault_t const *)load_own( idx, PATINA_ACCOUNT_VAULT_V1, sizeof( patina_vault_t ), PATINA_ERR_BAD_VAULT ) )
#define load_auction( idx ) ( (patina_auction_t *)load_own( idx, PATINA_ACCOUNT_AUCTION_V1, sizeof( patina_auction_t ), PATINA_ERR_BAD_AUCTION ) )
#define load_claim( idx )   ( (patina_claim_t *)load_own( idx, PATINA_ACCOUNT_CLAIM_V1, sizeof( patina_claim_t ), PATINA_ERR_BAD_CLAIM ) )
#define load_info( idx )    ( (patina_info_t *)load_own( idx, PATINA_ACCOUNT_INFO_V1, sizeof( patina_info_t ), PATINA_ERR_BAD_INFO ) )
#define load_profile( idx ) ( (patina_profile_t *)load_own( idx, PATINA_ACCOUNT_PROFILE_V1, sizeof( patina_profile_t ), PATINA_ERR_BAD_PROFILE ) )
#define load_coll_offer( idx ) ( (patina_coll_offer_t *)load_own( idx, PATINA_ACCOUNT_COLL_OFFER_V1, sizeof( patina_coll_offer_t ), PATINA_ERR_BAD_OFFER ) )
#define load_drop( idx )    ( (patina_drop_t *)load_own( idx, PATINA_ACCOUNT_DROP_V1, sizeof( patina_drop_t ), PATINA_ERR_BAD_DROP ) )
#define load_minted( idx )  ( (patina_minted_t *)load_own( idx, PATINA_ACCOUNT_MINTED_V1, sizeof( patina_minted_t ), PATINA_ERR_BAD_DROP ) )

/* Listings opened before 3.0 are LISTING_V1, the same layout without an
   expiry. Both are read; giving an old one an expiry widens it in place. */
static patina_listing_t *
load_listing( ushort idx ) {
  tsdk_account_meta_t const * meta = tsdk_get_account_meta( idx );
  uchar *                     data = tsdk_get_account_data_ptr( idx );
  check( tsdk_account_exists( idx ) &&
         tsdk_is_account_owned_by_current_program( idx ) &&
         ( tsdk_account_is( data, meta->data_sz, PATINA_ACCOUNT_LISTING_V2, sizeof( patina_listing_t ) ) ||
           tsdk_account_is( data, meta->data_sz, PATINA_ACCOUNT_LISTING_V1, PATINA_LISTING_V1_SZ ) ),
         PATINA_ERR_BAD_LISTING );
  return (patina_listing_t *)data;
}

static ulong
listing_expiry( ushort idx, patina_listing_t const * listing ) {
  return tsdk_get_account_meta( idx )->data_sz == sizeof( patina_listing_t ) ? listing->expiry_slot : 0UL;
}

static int
listing_lapsed( ushort idx, patina_listing_t const * listing ) {
  ulong expiry = listing_expiry( idx, listing );
  return expiry && now_slot( ) > expiry;
}

/* The listing, writable and in the current layout. */
static patina_listing_t *
widen_listing( ushort idx ) {
  check( tsys_set_account_data_writable( idx ) == TSDK_SUCCESS, PATINA_ERR_ACCOUNT_WRITE );
  if( tsdk_get_account_meta( idx )->data_sz != sizeof( patina_listing_t ) ) {
    check( tsys_account_resize( idx, sizeof( patina_listing_t ) ) == TSDK_SUCCESS, PATINA_ERR_ACCOUNT_WRITE );
    ( (patina_listing_t *)tsdk_get_account_data_ptr( idx ) )->expiry_slot = 0UL;
  }
  patina_listing_t * listing = (patina_listing_t *)tsdk_get_account_data_ptr( idx );
  listing->account_type = PATINA_ACCOUNT_LISTING_V2;
  return listing;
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

/* Whether the piece still sits on holder_idx. A collection's mint authority can
   move or burn any of its pieces, including one held in escrow here, so code
   that releases a piece checks this instead of assuming it. */
static int
nft_held_by( ushort nft_idx, ushort holder_idx ) {
  if( !tsdk_account_exists( nft_idx ) ) return 0;
  tsdk_account_meta_t const * meta = tsdk_get_account_meta( nft_idx );
  uchar const *               data = tsdk_get_account_data_ptr( nft_idx );
  if( !same_key( &meta->owner, NFT_PROGRAM.uc ) ||
      !tsdk_account_is( data, meta->data_sz, NFT_ACCOUNT_TYPE_NFT_V1, sizeof( nft_account_t ) ) ) return 0;
  return same_key( &( (nft_account_t const *)data )->owner, addr_at( holder_idx ) );
}

/* Whether THRU sent from the vault would land: the account has to be live, and
   either an EOA or marked as taking native transfers. An EOA can be deleted by
   its owner, so a refund or payout cannot simply assume it. */
static int
native_ok( ushort idx ) {
  if( !tsdk_account_exists( idx ) ) return 0;
  tsdk_account_meta_t const * meta = tsdk_get_account_meta( idx );
  if( meta->flags & ( TSDK_ACCOUNT_FLAG_DELETED | TSDK_ACCOUNT_FLAG_COMPRESSED ) ) return 0;
  return same_key( &meta->owner, EOA_PROGRAM.uc ) || ( meta->flags & TSDK_ACCOUNT_FLAG_RECEIVE_NATIVE );
}

static nft_mint_t const *
load_nft_mint( ushort idx ) {
  tsdk_account_meta_t const * meta = tsdk_get_account_meta( idx );
  uchar const *               data = tsdk_get_account_data_ptr( idx );
  check( tsdk_account_exists( idx ) &&
         same_key( &meta->owner, NFT_PROGRAM.uc ) &&
         tsdk_account_is( data, meta->data_sz, NFT_ACCOUNT_TYPE_MINT_V1, sizeof( nft_mint_t ) ),
         PATINA_ERR_BAD_NFT );
  return (nft_mint_t const *)data;
}

static token_account_t const *
load_usd_account( ushort idx, patina_config_t const * cfg, ulong err ) {
  tsdk_account_meta_t const * meta = tsdk_get_account_meta( idx );
  uchar const *               data = tsdk_get_account_data_ptr( idx );
  check( tsdk_account_exists( idx ) &&
         same_key( &meta->owner, TOKEN_PROGRAM.uc ) &&
         tsdk_account_is( data, meta->data_sz, TOKEN_ACCOUNT_TYPE_TOKEN_V1, sizeof( token_account_t ) ),
         err );

  token_account_t const * acct = (token_account_t const *)data;
  check( same_key( &acct->mint, &cfg->usd_mint ), PATINA_ERR_BAD_CURRENCY );
  return acct;
}

/* The profile address is fixed by the mint, so a buyer cannot dodge the
   royalty by pointing at some other account. NULL means no profile yet. */
static patina_collection_t const *
load_collection( ushort idx, tn_pubkey_t const * mint ) {
  uchar seed[ TN_SEED_SIZE ];
  hashed_seed( COLLECTION_TAG, sizeof( COLLECTION_TAG ) - 1UL, mint, NULL, seed );
  check( is_derived( idx, seed ), PATINA_ERR_BAD_COLLECTION );
  if( !tsdk_account_exists( idx ) ) return NULL;
  return load_own( idx, PATINA_ACCOUNT_COLLECTION_V1, sizeof( patina_collection_t ), PATINA_ERR_BAD_COLLECTION );
}

static void
drop_address( tn_pubkey_t const * mint, tn_pubkey_t * out ) {
  uchar seed[ TN_SEED_SIZE ];
  hashed_seed( DROP_TAG, sizeof( DROP_TAG ) - 1UL, mint, NULL, seed );
  tsdk_create_program_defined_account_address( tsdk_get_current_program_acc_addr( ), 0U, seed, out );
}

/* Whether the collection's owner signed. While a drop runs the drop account
   holds the mint authority, and the creator it records stands in for it; the
   caller lists that drop account anywhere in the transaction. */
static int
creator_authorized( nft_mint_t const * mint, tn_pubkey_t const * mint_key ) {
  if( tsdk_is_account_authorized_by_pubkey( &mint->mint_authority ) ) return 1;

  tn_pubkey_t drop_key;
  drop_address( mint_key, &drop_key );
  if( !same_key( &mint->mint_authority, &drop_key ) ) return 0;

  ulong cnt = tsdk_txn_account_cnt( tsdk_get_txn( ) );
  for( ulong i = 0UL; i < cnt; i++ ) {
    if( !same_key( addr_at( (ushort)i ), &drop_key ) ) continue;
    patina_drop_t const * drop = load_drop( (ushort)i );
    return tsdk_is_account_authorized_by_pubkey( &drop->creator );
  }
  return 0;
}

/* Where a party gets paid. THRU lands on the party's own account; THRUSD on
   a token account the party owns. */
static void
check_recipient( uchar currency, ushort idx, tn_pubkey_t const * party, patina_config_t const * cfg ) {
  if( currency == PATINA_CURRENCY_THRU ) {
    check( same_key( addr_at( idx ), party ), PATINA_ERR_BAD_PAYOUT );
  } else if( currency == PATINA_CURRENCY_THRUSD ) {
    token_account_t const * acct = load_usd_account( idx, cfg, PATINA_ERR_BAD_PAYOUT );
    check( same_key( &acct->owner, party ), PATINA_ERR_BAD_PAYOUT );
  } else {
    tsdk_revert( PATINA_ERR_BAD_CURRENCY );
  }
}

/* ---- money -------------------------------------------------------------- */

static void
move_nft( ushort nft_program_idx, ushort nft_idx, ushort dest_idx, ushort mint_idx, ushort escrow_idx ) {
  nft_transfer_ix_t ix = { .discriminant = 2U, .nft_idx = nft_idx, .dest_idx = dest_idx, .mint_idx = mint_idx };
  invoke( &ix, sizeof( ix ), nft_program_idx, escrow_idx );
}

/* From a buyer: only the program that owns the buyer's funds can move them.
   A creator buying from their own collection owes the royalty to themselves,
   so a payment whose two ends are the same account is skipped. */
static void
pay( uchar currency, ushort program_idx, ushort from_idx, ushort to_idx, ulong amount ) {
  if( !amount || from_idx == to_idx ) return;

  if( currency == PATINA_CURRENCY_THRUSD ) {
    check( tsdk_is_program_at_idx( program_idx, &TOKEN_PROGRAM ), PATINA_ERR_BAD_PROGRAM );
    token_transfer_ix_t ix = { .tag = 2U, .source_idx = from_idx, .dest_idx = to_idx, .amount = amount };
    invoke( &ix, sizeof( ix ), program_idx, 0U );
  } else if( tsdk_is_program_at_idx( program_idx, &EOA_PROGRAM ) ) {
    eoa_transfer_ix_t ix = { .tag = 1U, .amount = amount, .from_idx = from_idx, .to_idx = to_idx };
    invoke( &ix, sizeof( ix ), program_idx, 0U );
  } else if( tsdk_is_program_at_idx( program_idx, &WALLET_PROGRAM ) ) {
    wallet_transfer_ix_t ix = { .tag = 2U, .wallet_idx = from_idx, .to_idx = to_idx, .amount = amount };
    invoke( &ix, sizeof( ix ), program_idx, 0U );
  } else {
    tsdk_revert( PATINA_ERR_BAD_PROGRAM );
  }
}

/* From the vault: THRU leaves directly, THRUSD through the token program
   with the vault vouching for its own token account. */
static void
pay_from_vault( uchar currency, ushort vault_idx, ushort escrow_idx, ushort token_program_idx, ushort to_idx, ulong amount ) {
  if( !amount ) return;

  if( currency == PATINA_CURRENCY_THRU ) {
    check( tsys_account_transfer( vault_idx, to_idx, amount ) == TSDK_SUCCESS, PATINA_ERR_BAD_VAULT );
  } else {
    check( tsdk_is_program_at_idx( token_program_idx, &TOKEN_PROGRAM ), PATINA_ERR_BAD_PROGRAM );
    token_transfer_ix_t ix = { .tag = 2U, .source_idx = escrow_idx, .dest_idx = to_idx, .amount = amount };
    invoke( &ix, sizeof( ix ), token_program_idx, vault_idx );
  }
}

typedef struct {
  ulong seller;
  ulong fee;
  ulong royalty;
} split_t;

static split_t
split( ulong price, patina_config_t const * cfg, patina_collection_t const * coll ) {
  split_t s;
  s.fee     = share_of( price, cfg->fee_bps );
  s.royalty = coll ? share_of( price, coll->royalty_bps ) : 0UL;
  s.seller  = price - s.fee - s.royalty;
  return s;
}

/* Checks the royalty account belongs to the creator and says whether the
   royalty can be paid into it. THRUSD may land on any account the creator
   owns, so a closed one cannot block a sale (anyone can open another for
   them). THRU goes to the creator's own account; if that is gone, the share
   stays with the seller rather than stopping the sale. */
static int
royalty_payable( uchar currency, ushort royalty_idx, patina_collection_t const * coll, patina_config_t const * cfg ) {
  if( !coll || !coll->royalty_bps ) return 0;
  if( currency == PATINA_CURRENCY_THRU ) {
    check( same_key( addr_at( royalty_idx ), &coll->creator ), PATINA_ERR_BAD_ROYALTY );
    return native_ok( royalty_idx );
  }
  token_account_t const * acct = load_usd_account( royalty_idx, cfg, PATINA_ERR_BAD_ROYALTY );
  check( same_key( &acct->owner, &coll->creator ), PATINA_ERR_BAD_ROYALTY );
  return 1;
}

static split_t
split_sale( ulong price, uchar currency, ushort royalty_idx, patina_config_t const * cfg, patina_collection_t const * coll ) {
  split_t s = split( price, cfg, coll );
  if( s.royalty && !royalty_payable( currency, royalty_idx, coll, cfg ) ) {
    s.seller += s.royalty;
    s.royalty = 0UL;
  }
  return s;
}

/* Adds THRU the vault owes `owner` to their claim, opening it if needed. */
static void
credit_claim( ushort idx, tn_pubkey_t const * owner, ulong amount, uchar const * proof, ulong proof_sz ) {
  uchar seed[ TN_SEED_SIZE ];
  hashed_seed( CLAIM_TAG, sizeof( CLAIM_TAG ) - 1UL, owner, NULL, seed );
  check( is_derived( idx, seed ), PATINA_ERR_BAD_CLAIM );

  patina_claim_t * claim;
  if( tsdk_account_exists( idx ) ) {
    claim = load_claim( idx );
    make_writable( idx );
  } else {
    check( proof_sz > 0UL, PATINA_ERR_BAD_CLAIM );
    claim = create_account( idx, seed, proof, proof_sz, sizeof( patina_claim_t ) );
    claim->account_type = PATINA_ACCOUNT_CLAIM_V1;
    claim->owner        = *owner;
    claim->amount       = 0UL;
  }
  claim->amount += amount;
}

/* Money leaving the vault for someone who did not sign this transaction. If
   THRU cannot land on their account it waits in their claim instead, so a
   deleted account can never block the auction it was part of. */
typedef struct {
  ushort        vault_idx;
  ushort        escrow_idx;
  ushort        token_program_idx;
  ushort        claim_idx;
  uchar const * proof;
  ulong         proof_sz;
} release_t;

static void
release( release_t const * r, uchar currency, ushort to_idx, tn_pubkey_t const * owner, ulong amount, tn_pubkey_t const * nft ) {
  if( !amount ) return;
  if( currency != PATINA_CURRENCY_THRU || native_ok( to_idx ) ) {
    pay_from_vault( currency, r->vault_idx, r->escrow_idx, r->token_program_idx, to_idx, amount );
    return;
  }
  credit_claim( r->claim_idx, owner, amount, r->proof, r->proof_sz );
  emit( PATINA_EVENT_HELD, currency, nft, owner, amount );
}

static void
check_treasury( uchar currency, ushort treasury_idx, patina_config_t const * cfg ) {
  tn_pubkey_t const * expect = currency == PATINA_CURRENCY_THRU ? &cfg->treasury : &cfg->treasury_usd;
  check( same_key( addr_at( treasury_idx ), expect ), PATINA_ERR_BAD_CONFIG );
}

static void
check_escrow( uchar currency, ushort vault_idx, ushort escrow_idx ) {
  patina_vault_t const * vault = load_vault( vault_idx );
  check( is_derived( vault_idx, VAULT_SEED ), PATINA_ERR_BAD_VAULT );
  if( currency == PATINA_CURRENCY_THRU ) {
    check( escrow_idx == vault_idx, PATINA_ERR_BAD_VAULT );
  } else {
    check( same_key( addr_at( escrow_idx ), &vault->usd_account ), PATINA_ERR_BAD_VAULT );
  }
}

/* ---- handlers ----------------------------------------------------------- */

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
    cfg = create_account( idx, CONFIG_SEED, data + sizeof( *args ), args->proof_sz, sizeof( patina_config_t ) );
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
  check( !args->expiry_slot || args->expiry_slot > now_slot( ), PATINA_ERR_LISTING_EXPIRED );
  check( tsdk_is_program_at_idx( args->nft_program_idx, &NFT_PROGRAM ), PATINA_ERR_BAD_PROGRAM );

  patina_config_t const * cfg    = load_config( args->config_idx );
  nft_account_t const *   nft    = load_nft( args->nft_idx, args->mint_idx );
  tn_pubkey_t             seller = nft->owner;

  check( tsdk_is_account_authorized_by_pubkey( &seller ), PATINA_ERR_UNAUTHORIZED );
  check_recipient( args->currency, args->payout_idx, &seller, cfg );

  ushort idx = args->listing_idx;
  patina_listing_t * listing;
  if( tsdk_account_exists( idx ) ) {
    listing = load_listing( idx );
    check( same_key( &listing->nft, addr_at( args->nft_idx ) ), PATINA_ERR_BAD_LISTING );
    check( listing->state == PATINA_LISTING_CLOSED, PATINA_ERR_LISTING_OPEN );
    listing = widen_listing( idx );
  } else {
    /* One listing account per NFT, addressed by the NFT's own address. */
    listing = create_account( idx, addr_at( args->nft_idx )->uc, data + sizeof( *args ), args->proof_sz, sizeof( patina_listing_t ) );
    listing->account_type = PATINA_ACCOUNT_LISTING_V2;
    listing->nft          = *addr_at( args->nft_idx );
  }

  listing->state       = PATINA_LISTING_OPEN;
  listing->currency    = args->currency;
  listing->mint        = *addr_at( args->mint_idx );
  listing->seller      = seller;
  listing->payout      = *addr_at( args->payout_idx );
  listing->price       = args->price;
  listing->listed_slot = now_slot( );
  listing->expiry_slot = args->expiry_slot;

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
  /* Anyone may close a lapsed listing; the piece only ever goes back to the seller. */
  check( listing_lapsed( args->listing_idx, listing ) || tsdk_is_account_authorized_by_idx( args->seller_idx ),
         PATINA_ERR_UNAUTHORIZED );

  make_writable( args->listing_idx );
  listing->state = PATINA_LISTING_CLOSED;

  /* If the collection's authority already took the piece, closing the listing is all that is left. */
  if( nft_held_by( args->nft_idx, args->listing_idx ) ) {
    move_nft( args->nft_program_idx, args->nft_idx, args->seller_idx, args->mint_idx, args->listing_idx );
  }

  emit( PATINA_EVENT_CANCELLED, listing->currency, &listing->nft, &listing->seller, listing->price );
  tsdk_return( TSDK_SUCCESS );
}

static void
record_sale( patina_listing_t * listing, ushort listing_idx, tn_pubkey_t const * buyer, ulong price, uchar currency ) {
  make_writable( listing_idx );
  listing->state         = PATINA_LISTING_CLOSED;
  listing->last_buyer    = *buyer;
  listing->last_price    = price;
  listing->last_currency = currency;
  listing->sale_count   += 1UL;
}

static void
handle_buy( uchar const * data, ulong sz ) {
  check( sz == sizeof( patina_buy_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_buy_args_t const * args = (patina_buy_args_t const *)data;

  ushort const idxs[] = { args->config_idx, args->listing_idx, args->nft_idx, args->mint_idx,
                          args->nft_program_idx, args->buyer_idx, args->pay_from_idx,
                          args->payout_idx, args->treasury_idx, args->pay_program_idx,
                          args->collection_idx, args->royalty_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );
  check( tsdk_is_program_at_idx( args->nft_program_idx, &NFT_PROGRAM ), PATINA_ERR_BAD_PROGRAM );

  patina_config_t const * cfg     = load_config( args->config_idx );
  patina_listing_t *      listing = load_listing( args->listing_idx );
  check( listing->state == PATINA_LISTING_OPEN, PATINA_ERR_LISTING_CLOSED );
  check( !listing_lapsed( args->listing_idx, listing ), PATINA_ERR_LISTING_EXPIRED );
  check( same_key( &listing->nft, addr_at( args->nft_idx ) ), PATINA_ERR_BAD_NFT );
  check( same_key( &listing->mint, addr_at( args->mint_idx ) ), PATINA_ERR_BAD_NFT );

  /* The buyer signs for an exact price and currency, so a reprice that lands
     first makes the purchase fail instead of charging something else. */
  check( listing->price == args->price && listing->currency == args->currency, PATINA_ERR_PRICE_CHANGED );

  tn_pubkey_t const * buyer = addr_at( args->buyer_idx );
  check( tsdk_is_account_authorized_by_idx( args->buyer_idx ), PATINA_ERR_UNAUTHORIZED );
  check( !same_key( buyer, &listing->seller ), PATINA_ERR_SELF_TRADE );
  check( same_key( addr_at( args->payout_idx ), &listing->payout ), PATINA_ERR_BAD_PAYOUT );
  check_treasury( listing->currency, args->treasury_idx, cfg );

  if( listing->currency == PATINA_CURRENCY_THRU ) {
    check( same_key( addr_at( args->pay_from_idx ), buyer ), PATINA_ERR_BAD_PAYOUT );
  } else {
    token_account_t const * from = load_usd_account( args->pay_from_idx, cfg, PATINA_ERR_BAD_PAYOUT );
    check( same_key( &from->owner, buyer ), PATINA_ERR_UNAUTHORIZED );
  }

  patina_collection_t const * coll = load_collection( args->collection_idx, &listing->mint );
  split_t s = split_sale( listing->price, listing->currency, args->royalty_idx, cfg, coll );
  pay( listing->currency, args->pay_program_idx, args->pay_from_idx, args->payout_idx, s.seller );
  pay( listing->currency, args->pay_program_idx, args->pay_from_idx, args->treasury_idx, s.fee );
  pay( listing->currency, args->pay_program_idx, args->pay_from_idx, args->royalty_idx, s.royalty );

  record_sale( listing, args->listing_idx, buyer, listing->price, listing->currency );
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
  check( !args->expiry_slot || args->expiry_slot > now_slot( ), PATINA_ERR_LISTING_EXPIRED );

  patina_config_t const * cfg     = load_config( args->config_idx );
  patina_listing_t *      listing = load_listing( args->listing_idx );
  check( listing->state == PATINA_LISTING_OPEN, PATINA_ERR_LISTING_CLOSED );
  check( tsdk_is_account_authorized_by_pubkey( &listing->seller ), PATINA_ERR_UNAUTHORIZED );
  check_recipient( args->currency, args->payout_idx, &listing->seller, cfg );

  listing = widen_listing( args->listing_idx );
  listing->currency    = args->currency;
  listing->price       = args->price;
  listing->payout      = *addr_at( args->payout_idx );
  listing->expiry_slot = args->expiry_slot;

  emit( PATINA_EVENT_REPRICED, args->currency, &listing->nft, &listing->seller, args->price );
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_set_collection( uchar const * data, ulong sz ) {
  check( sz >= sizeof( patina_set_collection_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_set_collection_args_t const * args = (patina_set_collection_args_t const *)data;
  check( sz == sizeof( patina_set_collection_args_t ) + args->proof_sz, PATINA_ERR_BAD_INSTRUCTION );
  check( args->royalty_bps <= PATINA_MAX_ROYALTY_BPS, PATINA_ERR_BAD_ROYALTY );

  ushort const idxs[] = { args->config_idx, args->collection_idx, args->mint_idx, args->creator_usd_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );

  patina_config_t const * cfg  = load_config( args->config_idx );
  nft_mint_t const *      mint = load_nft_mint( args->mint_idx );
  check( creator_authorized( mint, addr_at( args->mint_idx ) ), PATINA_ERR_UNAUTHORIZED );

  /* THRUSD royalties need somewhere to land before a single sale can settle. */
  if( args->royalty_bps ) {
    token_account_t const * usd = load_usd_account( args->creator_usd_idx, cfg, PATINA_ERR_BAD_ROYALTY );
    check( same_key( &usd->owner, &args->creator ), PATINA_ERR_BAD_ROYALTY );
  }

  tn_pubkey_t const * mint_key = addr_at( args->mint_idx );
  uchar seed[ TN_SEED_SIZE ];
  hashed_seed( COLLECTION_TAG, sizeof( COLLECTION_TAG ) - 1UL, mint_key, NULL, seed );

  ushort idx = args->collection_idx;
  patina_collection_t * coll;
  if( tsdk_account_exists( idx ) ) {
    coll = (patina_collection_t *)load_collection( idx, mint_key );
    make_writable( idx );
  } else {
    check( is_derived( idx, seed ), PATINA_ERR_BAD_COLLECTION );
    coll = create_account( idx, seed, data + sizeof( *args ), args->proof_sz, sizeof( patina_collection_t ) );
    coll->account_type = PATINA_ACCOUNT_COLLECTION_V1;
    coll->mint         = *mint_key;
  }

  coll->royalty_bps = args->royalty_bps;
  coll->creator     = args->creator;
  coll->creator_usd = *addr_at( args->creator_usd_idx );
  memcpy( coll->name, args->name, PATINA_NAME_LEN );
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_init_vault( uchar const * data, ulong sz ) {
  check( sz >= sizeof( patina_init_vault_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_init_vault_args_t const * args = (patina_init_vault_args_t const *)data;
  check( sz == sizeof( patina_init_vault_args_t ) + args->proof_sz, PATINA_ERR_BAD_INSTRUCTION );

  ushort const idxs[] = { args->config_idx, args->vault_idx, args->vault_usd_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );

  patina_config_t const * cfg = load_config( args->config_idx );
  check( tsdk_is_account_authorized_by_pubkey( &cfg->admin ), PATINA_ERR_UNAUTHORIZED );
  check( is_derived( args->vault_idx, VAULT_SEED ), PATINA_ERR_BAD_VAULT );

  token_account_t const * usd = load_usd_account( args->vault_usd_idx, cfg, PATINA_ERR_BAD_VAULT );
  check( same_key( &usd->owner, addr_at( args->vault_idx ) ), PATINA_ERR_BAD_VAULT );

  patina_vault_t * vault;
  if( tsdk_account_exists( args->vault_idx ) ) {
    vault = (patina_vault_t *)load_vault( args->vault_idx );
    make_writable( args->vault_idx );
  } else {
    vault = create_account( args->vault_idx, VAULT_SEED, data + sizeof( *args ), args->proof_sz, sizeof( patina_vault_t ) );
    vault->account_type = PATINA_ACCOUNT_VAULT_V1;
    uchar flags = tsdk_get_account_meta( args->vault_idx )->flags;
    check( tsys_account_set_flags( args->vault_idx, (uchar)( flags | TSDK_ACCOUNT_FLAG_RECEIVE_NATIVE ) ) == TSDK_SUCCESS,
           PATINA_ERR_ACCOUNT_WRITE );
  }

  /* Pointing at a new account is how the vault follows a THRUSD mint change. */
  vault->usd_account = *addr_at( args->vault_usd_idx );
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_make_offer( uchar const * data, ulong sz ) {
  check( sz >= sizeof( patina_make_offer_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_make_offer_args_t const * args = (patina_make_offer_args_t const *)data;
  check( sz == sizeof( patina_make_offer_args_t ) + args->proof_sz, PATINA_ERR_BAD_INSTRUCTION );

  ushort const idxs[] = { args->config_idx, args->offer_idx, args->nft_idx, args->mint_idx, args->buyer_idx,
                          args->pay_from_idx, args->pay_program_idx, args->vault_idx, args->escrow_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );
  check( args->price > 0UL, PATINA_ERR_BAD_PRICE );
  check( !args->expiry_slot || args->expiry_slot > now_slot( ), PATINA_ERR_OFFER_EXPIRED );

  patina_config_t const * cfg   = load_config( args->config_idx );
  nft_account_t const *   nft   = load_nft( args->nft_idx, args->mint_idx );
  tn_pubkey_t const *     buyer = addr_at( args->buyer_idx );
  check( tsdk_is_account_authorized_by_idx( args->buyer_idx ), PATINA_ERR_UNAUTHORIZED );
  check( !same_key( buyer, &nft->owner ), PATINA_ERR_SELF_TRADE );
  check_escrow( args->currency, args->vault_idx, args->escrow_idx );

  if( args->currency == PATINA_CURRENCY_THRU ) {
    check( same_key( addr_at( args->pay_from_idx ), buyer ), PATINA_ERR_BAD_PAYOUT );
  } else if( args->currency == PATINA_CURRENCY_THRUSD ) {
    token_account_t const * from = load_usd_account( args->pay_from_idx, cfg, PATINA_ERR_BAD_PAYOUT );
    check( same_key( &from->owner, buyer ), PATINA_ERR_UNAUTHORIZED );
  } else {
    tsdk_revert( PATINA_ERR_BAD_CURRENCY );
  }

  uchar seed[ TN_SEED_SIZE ];
  hashed_seed( OFFER_TAG, sizeof( OFFER_TAG ) - 1UL, addr_at( args->nft_idx ), buyer, seed );

  ushort idx = args->offer_idx;
  patina_offer_t * offer;
  if( tsdk_account_exists( idx ) ) {
    offer = load_offer( idx );
    check( is_derived( idx, seed ), PATINA_ERR_BAD_OFFER );
    check( offer->state == PATINA_OFFER_CLOSED, PATINA_ERR_OFFER_OPEN );
    make_writable( idx );
  } else {
    check( is_derived( idx, seed ), PATINA_ERR_BAD_OFFER );
    offer = create_account( idx, seed, data + sizeof( *args ), args->proof_sz, sizeof( patina_offer_t ) );
    offer->account_type = PATINA_ACCOUNT_OFFER_V1;
  }

  pay( args->currency, args->pay_program_idx, args->pay_from_idx, args->escrow_idx, args->price );

  offer->state        = PATINA_OFFER_OPEN;
  offer->currency     = args->currency;
  offer->nft          = *addr_at( args->nft_idx );
  offer->mint         = *addr_at( args->mint_idx );
  offer->buyer        = *buyer;
  offer->price        = args->price;
  offer->created_slot = now_slot( );
  offer->expiry_slot  = args->expiry_slot;

  emit( PATINA_EVENT_OFFER_MADE, args->currency, &offer->nft, buyer, args->price );
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_cancel_offer( uchar const * data, ulong sz ) {
  check( sz == sizeof( patina_cancel_offer_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_cancel_offer_args_t const * args = (patina_cancel_offer_args_t const *)data;

  ushort const idxs[] = { args->config_idx, args->offer_idx, args->vault_idx, args->escrow_idx,
                          args->refund_idx, args->token_program_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );

  patina_config_t const * cfg   = load_config( args->config_idx );
  patina_offer_t *        offer = load_offer( args->offer_idx );
  check( offer->state == PATINA_OFFER_OPEN, PATINA_ERR_OFFER_CLOSED );

  /* Anyone may sweep an expired offer; the money only ever goes back to the buyer. */
  int expired = offer->expiry_slot && now_slot( ) > offer->expiry_slot;
  check( expired || tsdk_is_account_authorized_by_pubkey( &offer->buyer ), PATINA_ERR_UNAUTHORIZED );
  check_escrow( offer->currency, args->vault_idx, args->escrow_idx );
  check_recipient( offer->currency, args->refund_idx, &offer->buyer, cfg );

  make_writable( args->offer_idx );
  offer->state = PATINA_OFFER_CLOSED;
  pay_from_vault( offer->currency, args->vault_idx, args->escrow_idx, args->token_program_idx, args->refund_idx, offer->price );

  emit( PATINA_EVENT_OFFER_WITHDRAWN, offer->currency, &offer->nft, &offer->buyer, offer->price );
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_accept_offer( uchar const * data, ulong sz ) {
  check( sz == sizeof( patina_accept_offer_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_accept_offer_args_t const * args = (patina_accept_offer_args_t const *)data;

  ushort const idxs[] = { args->config_idx, args->offer_idx, args->nft_idx, args->mint_idx, args->nft_program_idx,
                          args->seller_idx, args->listing_idx, args->buyer_idx, args->vault_idx, args->escrow_idx,
                          args->payout_idx, args->treasury_idx, args->collection_idx, args->royalty_idx,
                          args->token_program_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );
  check( tsdk_is_program_at_idx( args->nft_program_idx, &NFT_PROGRAM ), PATINA_ERR_BAD_PROGRAM );

  patina_config_t const * cfg   = load_config( args->config_idx );
  patina_offer_t *        offer = load_offer( args->offer_idx );
  check( offer->state == PATINA_OFFER_OPEN, PATINA_ERR_OFFER_CLOSED );
  check( !offer->expiry_slot || now_slot( ) <= offer->expiry_slot, PATINA_ERR_OFFER_EXPIRED );
  check( offer->price == args->price, PATINA_ERR_PRICE_CHANGED );
  check( same_key( &offer->nft, addr_at( args->nft_idx ) ), PATINA_ERR_BAD_NFT );
  check( same_key( &offer->buyer, addr_at( args->buyer_idx ) ), PATINA_ERR_BAD_OFFER );

  nft_account_t const * nft    = load_nft( args->nft_idx, args->mint_idx );
  tn_pubkey_t const *    seller = addr_at( args->seller_idx );
  check( tsdk_is_account_authorized_by_idx( args->seller_idx ), PATINA_ERR_UNAUTHORIZED );

  /* The piece is either in the seller's wallet or sitting in its listing. */
  patina_listing_t * listing = NULL;
  ushort             escrow  = 0U;
  if( !same_key( &nft->owner, seller ) ) {
    check( same_key( &nft->owner, addr_at( args->listing_idx ) ), PATINA_ERR_UNAUTHORIZED );
    listing = load_listing( args->listing_idx );
    check( listing->state == PATINA_LISTING_OPEN && same_key( &listing->seller, seller ), PATINA_ERR_UNAUTHORIZED );
    escrow = args->listing_idx;
  }

  check_escrow( offer->currency, args->vault_idx, args->escrow_idx );
  check_recipient( offer->currency, args->payout_idx, seller, cfg );
  check_treasury( offer->currency, args->treasury_idx, cfg );

  patina_collection_t const * coll = load_collection( args->collection_idx, &offer->mint );
  split_t s = split_sale( offer->price, offer->currency, args->royalty_idx, cfg, coll );

  make_writable( args->offer_idx );
  offer->state = PATINA_OFFER_CLOSED;

  pay_from_vault( offer->currency, args->vault_idx, args->escrow_idx, args->token_program_idx, args->payout_idx, s.seller );
  pay_from_vault( offer->currency, args->vault_idx, args->escrow_idx, args->token_program_idx, args->treasury_idx, s.fee );
  pay_from_vault( offer->currency, args->vault_idx, args->escrow_idx, args->token_program_idx, args->royalty_idx, s.royalty );

  if( listing ) record_sale( listing, args->listing_idx, &offer->buyer, offer->price, offer->currency );
  move_nft( args->nft_program_idx, args->nft_idx, args->buyer_idx, args->mint_idx, escrow );

  emit( PATINA_EVENT_SOLD, offer->currency, &offer->nft, &offer->buyer, offer->price );
  tsdk_return( TSDK_SUCCESS );
}

/* The buyer's side of a payment, checked the same way for offers and bids. */
static void
check_payer( uchar currency, ushort pay_from_idx, tn_pubkey_t const * payer, patina_config_t const * cfg ) {
  if( currency == PATINA_CURRENCY_THRU ) {
    check( same_key( addr_at( pay_from_idx ), payer ), PATINA_ERR_BAD_PAYOUT );
  } else {
    token_account_t const * from = load_usd_account( pay_from_idx, cfg, PATINA_ERR_BAD_PAYOUT );
    check( same_key( &from->owner, payer ), PATINA_ERR_UNAUTHORIZED );
  }
}

static void
handle_create_auction( uchar const * data, ulong sz ) {
  check( sz >= sizeof( patina_create_auction_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_create_auction_args_t const * args = (patina_create_auction_args_t const *)data;
  check( sz == sizeof( patina_create_auction_args_t ) + args->proof_sz, PATINA_ERR_BAD_INSTRUCTION );

  ushort const idxs[] = { args->config_idx, args->auction_idx, args->nft_idx,
                          args->mint_idx, args->nft_program_idx, args->payout_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );
  check( args->reserve > 0UL && args->step_bps >= PATINA_MIN_STEP_BPS && args->step_bps <= PATINA_MAX_STEP_BPS,
         PATINA_ERR_BAD_PRICE );
  check( args->duration_slots >= PATINA_MIN_AUCTION_SLOTS && args->duration_slots <= PATINA_MAX_AUCTION_SLOTS,
         PATINA_ERR_BAD_DURATION );
  check( tsdk_is_program_at_idx( args->nft_program_idx, &NFT_PROGRAM ), PATINA_ERR_BAD_PROGRAM );

  patina_config_t const * cfg    = load_config( args->config_idx );
  nft_account_t const *   nft    = load_nft( args->nft_idx, args->mint_idx );
  tn_pubkey_t             seller = nft->owner;
  check( tsdk_is_account_authorized_by_pubkey( &seller ), PATINA_ERR_UNAUTHORIZED );
  check_recipient( args->currency, args->payout_idx, &seller, cfg );

  uchar seed[ TN_SEED_SIZE ];
  hashed_seed( AUCTION_TAG, sizeof( AUCTION_TAG ) - 1UL, addr_at( args->nft_idx ), NULL, seed );

  ushort idx = args->auction_idx;
  check( is_derived( idx, seed ), PATINA_ERR_BAD_AUCTION );
  patina_auction_t * auction;
  if( tsdk_account_exists( idx ) ) {
    auction = load_auction( idx );
    check( auction->state == PATINA_AUCTION_CLOSED, PATINA_ERR_AUCTION_LIVE );
    make_writable( idx );
  } else {
    auction = create_account( idx, seed, data + sizeof( *args ), args->proof_sz, sizeof( patina_auction_t ) );
    auction->account_type = PATINA_ACCOUNT_AUCTION_V1;
  }

  ulong now = now_slot( );
  auction->state      = PATINA_AUCTION_OPEN;
  auction->currency   = args->currency;
  auction->step_bps   = args->step_bps;
  auction->nft        = *addr_at( args->nft_idx );
  auction->mint       = *addr_at( args->mint_idx );
  auction->seller     = seller;
  auction->payout     = *addr_at( args->payout_idx );
  auction->reserve    = args->reserve;
  auction->start_slot = now;
  auction->end_slot   = now + args->duration_slots;
  auction->bid        = 0UL;
  auction->bid_count  = 0UL;
  memset( &auction->bidder, 0, sizeof( tn_pubkey_t ) );
  memset( &auction->refund, 0, sizeof( tn_pubkey_t ) );

  move_nft( args->nft_program_idx, args->nft_idx, idx, args->mint_idx, 0U );

  emit( PATINA_EVENT_AUCTION_STARTED, args->currency, &auction->nft, &seller, args->reserve );
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_bid( uchar const * data, ulong sz ) {
  check( sz >= sizeof( patina_bid_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_bid_args_t const * args = (patina_bid_args_t const *)data;
  check( sz == sizeof( patina_bid_args_t ) + args->proof_sz, PATINA_ERR_BAD_INSTRUCTION );

  ushort const idxs[] = { args->config_idx, args->auction_idx, args->bidder_idx, args->pay_from_idx,
                          args->pay_program_idx, args->vault_idx, args->escrow_idx, args->prev_refund_idx,
                          args->token_program_idx, args->claim_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );

  patina_config_t const * cfg     = load_config( args->config_idx );
  patina_auction_t *      auction = load_auction( args->auction_idx );
  ulong                   now     = now_slot( );
  check( auction->state == PATINA_AUCTION_OPEN, PATINA_ERR_AUCTION_CLOSED );
  check( now <= auction->end_slot, PATINA_ERR_AUCTION_ENDED );

  tn_pubkey_t const * bidder = addr_at( args->bidder_idx );
  check( tsdk_is_account_authorized_by_idx( args->bidder_idx ), PATINA_ERR_UNAUTHORIZED );
  check( !same_key( bidder, &auction->seller ), PATINA_ERR_SELF_TRADE );
  /* Raising your own lead would only push the close out with every late bid. */
  check( !auction->bid || !same_key( bidder, &auction->bidder ), PATINA_ERR_SELF_TRADE );
  check_escrow( auction->currency, args->vault_idx, args->escrow_idx );
  check_payer( auction->currency, args->pay_from_idx, bidder, cfg );

  ulong need = auction->reserve;
  if( auction->bid ) {
    ushort bps  = auction->step_bps < PATINA_MIN_STEP_BPS ? PATINA_MIN_STEP_BPS : auction->step_bps;
    ulong  step = share_of( auction->bid, bps );
    need = auction->bid + ( step ? step : 1UL );
  }
  check( args->amount >= need, PATINA_ERR_BID_TOO_LOW );

  /* Take the new bid before handing the old one back, so the vault never
     pays out money it has not got. The refund may go to any account the
     outbid bidder owns: if it had to be the one they paid from, closing that
     account would make them impossible to outbid. */
  pay( auction->currency, args->pay_program_idx, args->pay_from_idx, args->escrow_idx, args->amount );
  if( auction->bid ) {
    check_recipient( auction->currency, args->prev_refund_idx, &auction->bidder, cfg );
    release_t r = { args->vault_idx, args->escrow_idx, args->token_program_idx, args->claim_idx,
                    data + sizeof( *args ), args->proof_sz };
    release( &r, auction->currency, args->prev_refund_idx, &auction->bidder, auction->bid, &auction->nft );
  }

  make_writable( args->auction_idx );
  auction->bidder     = *bidder;
  auction->refund     = *addr_at( args->pay_from_idx );
  auction->bid        = args->amount;
  auction->bid_count += 1UL;
  if( auction->end_slot - now < PATINA_AUCTION_EXTEND_SLOTS ) auction->end_slot = now + PATINA_AUCTION_EXTEND_SLOTS;

  emit( PATINA_EVENT_BID, auction->currency, &auction->nft, bidder, args->amount );
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_settle_auction( uchar const * data, ulong sz ) {
  check( sz >= sizeof( patina_settle_auction_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_settle_auction_args_t const * args = (patina_settle_auction_args_t const *)data;
  check( sz == sizeof( patina_settle_auction_args_t ) + args->proof_sz, PATINA_ERR_BAD_INSTRUCTION );

  ushort const idxs[] = { args->config_idx, args->auction_idx, args->nft_idx, args->mint_idx,
                          args->nft_program_idx, args->recipient_idx, args->vault_idx, args->escrow_idx,
                          args->payout_idx, args->treasury_idx, args->collection_idx, args->royalty_idx,
                          args->token_program_idx, args->claim_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );
  check( tsdk_is_program_at_idx( args->nft_program_idx, &NFT_PROGRAM ), PATINA_ERR_BAD_PROGRAM );

  patina_config_t const * cfg     = load_config( args->config_idx );
  patina_auction_t *      auction = load_auction( args->auction_idx );
  check( auction->state == PATINA_AUCTION_OPEN, PATINA_ERR_AUCTION_CLOSED );
  check( now_slot( ) > auction->end_slot, PATINA_ERR_AUCTION_LIVE );
  check( same_key( &auction->nft, addr_at( args->nft_idx ) ), PATINA_ERR_BAD_NFT );
  check( same_key( &auction->mint, addr_at( args->mint_idx ) ), PATINA_ERR_BAD_NFT );

  int held = nft_held_by( args->nft_idx, args->auction_idx );
  make_writable( args->auction_idx );
  auction->state = PATINA_AUCTION_CLOSED;

  if( !auction->bid ) {
    if( held ) {
      check( same_key( addr_at( args->recipient_idx ), &auction->seller ), PATINA_ERR_BAD_PAYOUT );
      move_nft( args->nft_program_idx, args->nft_idx, args->recipient_idx, args->mint_idx, args->auction_idx );
    }
    emit( PATINA_EVENT_AUCTION_CLOSED, auction->currency, &auction->nft, &auction->seller, auction->reserve );
    tsdk_return( TSDK_SUCCESS );
  }

  check_escrow( auction->currency, args->vault_idx, args->escrow_idx );
  release_t r = { args->vault_idx, args->escrow_idx, args->token_program_idx, args->claim_idx,
                  data + sizeof( *args ), args->proof_sz };

  /* The collection's mint authority can take any of its pieces, even one in
     an auction. Without the piece there is nothing to sell: the winner gets
     the bid back instead of the settlement failing forever. */
  if( !held ) {
    check_recipient( auction->currency, args->payout_idx, &auction->bidder, cfg );
    release( &r, auction->currency, args->payout_idx, &auction->bidder, auction->bid, &auction->nft );
    emit( PATINA_EVENT_AUCTION_CLOSED, auction->currency, &auction->nft, &auction->bidder, auction->bid );
    tsdk_return( TSDK_SUCCESS );
  }

  /* Payout may be any account the seller owns, for the same reason refunds may. */
  check( same_key( addr_at( args->recipient_idx ), &auction->bidder ), PATINA_ERR_BAD_PAYOUT );
  check_recipient( auction->currency, args->payout_idx, &auction->seller, cfg );
  check_treasury( auction->currency, args->treasury_idx, cfg );

  patina_collection_t const * coll = load_collection( args->collection_idx, &auction->mint );
  split_t s = split_sale( auction->bid, auction->currency, args->royalty_idx, cfg, coll );
  release( &r, auction->currency, args->payout_idx, &auction->seller, s.seller, &auction->nft );
  pay_from_vault( auction->currency, args->vault_idx, args->escrow_idx, args->token_program_idx, args->treasury_idx, s.fee );
  pay_from_vault( auction->currency, args->vault_idx, args->escrow_idx, args->token_program_idx, args->royalty_idx, s.royalty );

  move_nft( args->nft_program_idx, args->nft_idx, args->recipient_idx, args->mint_idx, args->auction_idx );

  emit( PATINA_EVENT_SOLD, auction->currency, &auction->nft, &auction->bidder, auction->bid );
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_cancel_auction( uchar const * data, ulong sz ) {
  check( sz == sizeof( patina_cancel_auction_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_cancel_auction_args_t const * args = (patina_cancel_auction_args_t const *)data;

  ushort const idxs[] = { args->auction_idx, args->nft_idx, args->mint_idx, args->nft_program_idx, args->seller_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );
  check( tsdk_is_program_at_idx( args->nft_program_idx, &NFT_PROGRAM ), PATINA_ERR_BAD_PROGRAM );

  patina_auction_t * auction = load_auction( args->auction_idx );
  check( auction->state == PATINA_AUCTION_OPEN, PATINA_ERR_AUCTION_CLOSED );
  check( !auction->bid, PATINA_ERR_AUCTION_LIVE );
  check( same_key( &auction->nft, addr_at( args->nft_idx ) ), PATINA_ERR_BAD_NFT );
  check( same_key( &auction->mint, addr_at( args->mint_idx ) ), PATINA_ERR_BAD_NFT );
  check( same_key( &auction->seller, addr_at( args->seller_idx ) ), PATINA_ERR_UNAUTHORIZED );
  check( tsdk_is_account_authorized_by_idx( args->seller_idx ), PATINA_ERR_UNAUTHORIZED );

  make_writable( args->auction_idx );
  auction->state = PATINA_AUCTION_CLOSED;
  if( nft_held_by( args->nft_idx, args->auction_idx ) ) {
    move_nft( args->nft_program_idx, args->nft_idx, args->seller_idx, args->mint_idx, args->auction_idx );
  }

  emit( PATINA_EVENT_AUCTION_CLOSED, auction->currency, &auction->nft, &auction->seller, auction->reserve );
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_withdraw_claim( uchar const * data, ulong sz ) {
  check( sz == sizeof( patina_withdraw_claim_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_withdraw_claim_args_t const * args = (patina_withdraw_claim_args_t const *)data;

  ushort const idxs[] = { args->claim_idx, args->vault_idx, args->to_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );

  patina_claim_t * claim = load_claim( args->claim_idx );
  check( tsdk_is_account_authorized_by_pubkey( &claim->owner ), PATINA_ERR_UNAUTHORIZED );
  check( same_key( addr_at( args->to_idx ), &claim->owner ), PATINA_ERR_BAD_PAYOUT );
  check_escrow( PATINA_CURRENCY_THRU, args->vault_idx, args->vault_idx );
  check( claim->amount > 0UL, PATINA_ERR_BAD_CLAIM );

  ulong amount = claim->amount;
  make_writable( args->claim_idx );
  claim->amount = 0UL;
  pay_from_vault( PATINA_CURRENCY_THRU, args->vault_idx, args->vault_idx, args->vault_idx, args->to_idx, amount );

  emit( PATINA_EVENT_CLAIMED, PATINA_CURRENCY_THRU, addr_at( args->claim_idx ), &claim->owner, amount );
  tsdk_return( TSDK_SUCCESS );
}

/* ---- 3.0: collection info, verification, profiles, collection offers ----- */

static void
handle_set_info( uchar const * data, ulong sz ) {
  check( sz >= sizeof( patina_set_info_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_set_info_args_t const * args = (patina_set_info_args_t const *)data;
  check( sz == sizeof( patina_set_info_args_t ) + args->proof_sz, PATINA_ERR_BAD_INSTRUCTION );

  ushort const idxs[] = { args->info_idx, args->mint_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );

  nft_mint_t const * mint = load_nft_mint( args->mint_idx );
  check( creator_authorized( mint, addr_at( args->mint_idx ) ), PATINA_ERR_UNAUTHORIZED );

  uchar seed[ TN_SEED_SIZE ];
  hashed_seed( INFO_TAG, sizeof( INFO_TAG ) - 1UL, addr_at( args->mint_idx ), NULL, seed );
  check( is_derived( args->info_idx, seed ), PATINA_ERR_BAD_INFO );

  patina_info_t * info;
  if( tsdk_account_exists( args->info_idx ) ) {
    info = load_info( args->info_idx );
    make_writable( args->info_idx );
  } else {
    info = create_account( args->info_idx, seed, data + sizeof( *args ), args->proof_sz, sizeof( patina_info_t ) );
    info->account_type = PATINA_ACCOUNT_INFO_V1;
    info->verified     = 0U;
    info->mint         = *addr_at( args->mint_idx );
  }

  /* The badge vouched for these links. New ones need checking again. */
  if( info->verified &&
      ( memcmp( info->website, args->website, PATINA_SITE_LEN ) ||
        memcmp( info->x, args->x, PATINA_HANDLE_LEN ) ||
        memcmp( info->discord, args->discord, PATINA_DISCORD_LEN ) ) ) {
    info->verified = 0U;
    emit( PATINA_EVENT_VERIFIED, 0U, &info->mint, &mint->mint_authority, 0UL );
  }

  memcpy( info->about, args->about, PATINA_ABOUT_LEN );
  memcpy( info->website, args->website, PATINA_SITE_LEN );
  memcpy( info->x, args->x, PATINA_HANDLE_LEN );
  memcpy( info->discord, args->discord, PATINA_DISCORD_LEN );
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_set_verified( uchar const * data, ulong sz ) {
  check( sz >= sizeof( patina_set_verified_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_set_verified_args_t const * args = (patina_set_verified_args_t const *)data;
  check( sz == sizeof( patina_set_verified_args_t ) + args->proof_sz, PATINA_ERR_BAD_INSTRUCTION );

  ushort const idxs[] = { args->config_idx, args->info_idx, args->mint_idx, args->collection_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );

  patina_config_t const * cfg = load_config( args->config_idx );
  check( tsdk_is_account_authorized_by_pubkey( &cfg->admin ), PATINA_ERR_UNAUTHORIZED );
  load_nft_mint( args->mint_idx );

  tn_pubkey_t const * mint_key = addr_at( args->mint_idx );
  uchar seed[ TN_SEED_SIZE ];
  hashed_seed( INFO_TAG, sizeof( INFO_TAG ) - 1UL, mint_key, NULL, seed );
  check( is_derived( args->info_idx, seed ), PATINA_ERR_BAD_INFO );

  patina_info_t * info;
  if( tsdk_account_exists( args->info_idx ) ) {
    info = load_info( args->info_idx );
    make_writable( args->info_idx );
  } else {
    info = create_account( args->info_idx, seed, data + sizeof( *args ), args->proof_sz, sizeof( patina_info_t ) );
    info->account_type = PATINA_ACCOUNT_INFO_V1;
    info->mint         = *mint_key;
  }

  if( args->verified ) {
    /* A badge is for a name: the collection has to have one, and keeps the badge only while it does. */
    patina_collection_t const * coll = load_collection( args->collection_idx, mint_key );
    check( coll != NULL && coll->name[ 0 ] != 0U, PATINA_ERR_BAD_COLLECTION );
    memcpy( info->verified_name, coll->name, PATINA_NAME_LEN );
    info->verified      = 1U;
    info->verified_slot = now_slot( );
  } else {
    info->verified = 0U;
  }

  emit( PATINA_EVENT_VERIFIED, 0U, mint_key, &cfg->admin, args->verified ? 1UL : 0UL );
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_set_profile( uchar const * data, ulong sz ) {
  check( sz >= sizeof( patina_set_profile_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_set_profile_args_t const * args = (patina_set_profile_args_t const *)data;
  check( sz == sizeof( patina_set_profile_args_t ) + args->proof_sz, PATINA_ERR_BAD_INSTRUCTION );

  ushort const idxs[] = { args->profile_idx, args->owner_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );
  check( tsdk_is_account_authorized_by_idx( args->owner_idx ), PATINA_ERR_UNAUTHORIZED );

  tn_pubkey_t const * owner = addr_at( args->owner_idx );
  uchar seed[ TN_SEED_SIZE ];
  hashed_seed( PROFILE_TAG, sizeof( PROFILE_TAG ) - 1UL, owner, NULL, seed );
  check( is_derived( args->profile_idx, seed ), PATINA_ERR_BAD_PROFILE );

  patina_profile_t * profile;
  if( tsdk_account_exists( args->profile_idx ) ) {
    profile = load_profile( args->profile_idx );
    make_writable( args->profile_idx );
  } else {
    profile = create_account( args->profile_idx, seed, data + sizeof( *args ), args->proof_sz, sizeof( patina_profile_t ) );
    profile->account_type = PATINA_ACCOUNT_PROFILE_V1;
    profile->owner        = *owner;
  }

  profile->avatar = args->avatar;
  memcpy( profile->name, args->name, PATINA_PROFILE_NAME_LEN );
  memcpy( profile->bio, args->bio, PATINA_BIO_LEN );
  memcpy( profile->website, args->website, PATINA_SITE_LEN );
  memcpy( profile->x, args->x, PATINA_HANDLE_LEN );
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_make_coll_offer( uchar const * data, ulong sz ) {
  check( sz >= sizeof( patina_make_coll_offer_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_make_coll_offer_args_t const * args = (patina_make_coll_offer_args_t const *)data;
  check( sz == sizeof( patina_make_coll_offer_args_t ) + args->proof_sz, PATINA_ERR_BAD_INSTRUCTION );

  ushort const idxs[] = { args->config_idx, args->offer_idx, args->mint_idx, args->buyer_idx,
                          args->pay_from_idx, args->pay_program_idx, args->vault_idx, args->escrow_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );
  check( args->currency == PATINA_CURRENCY_THRU || args->currency == PATINA_CURRENCY_THRUSD, PATINA_ERR_BAD_CURRENCY );
  check( args->price > 0UL, PATINA_ERR_BAD_PRICE );
  check( args->quantity >= 1UL && args->quantity <= PATINA_MAX_OFFER_QTY, PATINA_ERR_BAD_QUANTITY );
  check( args->price <= ~0UL / args->quantity, PATINA_ERR_BAD_PRICE );
  check( !args->expiry_slot || args->expiry_slot > now_slot( ), PATINA_ERR_OFFER_EXPIRED );

  patina_config_t const * cfg   = load_config( args->config_idx );
  tn_pubkey_t const *     buyer = addr_at( args->buyer_idx );
  load_nft_mint( args->mint_idx );
  check( tsdk_is_account_authorized_by_idx( args->buyer_idx ), PATINA_ERR_UNAUTHORIZED );
  check_escrow( args->currency, args->vault_idx, args->escrow_idx );
  check_payer( args->currency, args->pay_from_idx, buyer, cfg );

  uchar seed[ TN_SEED_SIZE ];
  hashed_seed( COFFER_TAG, sizeof( COFFER_TAG ) - 1UL, addr_at( args->mint_idx ), buyer, seed );
  check( is_derived( args->offer_idx, seed ), PATINA_ERR_BAD_OFFER );

  patina_coll_offer_t * offer;
  if( tsdk_account_exists( args->offer_idx ) ) {
    offer = load_coll_offer( args->offer_idx );
    check( offer->state == PATINA_OFFER_CLOSED, PATINA_ERR_OFFER_OPEN );
    make_writable( args->offer_idx );
  } else {
    offer = create_account( args->offer_idx, seed, data + sizeof( *args ), args->proof_sz, sizeof( patina_coll_offer_t ) );
    offer->account_type = PATINA_ACCOUNT_COLL_OFFER_V1;
  }

  pay( args->currency, args->pay_program_idx, args->pay_from_idx, args->escrow_idx, args->price * args->quantity );

  offer->state        = PATINA_OFFER_OPEN;
  offer->currency     = args->currency;
  offer->mint         = *addr_at( args->mint_idx );
  offer->buyer        = *buyer;
  offer->price        = args->price;
  offer->quantity     = args->quantity;
  offer->filled       = 0UL;
  offer->created_slot = now_slot( );
  offer->expiry_slot  = args->expiry_slot;

  emit( PATINA_EVENT_COLL_OFFER_MADE, args->currency, &offer->mint, buyer, args->price );
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_cancel_coll_offer( uchar const * data, ulong sz ) {
  check( sz == sizeof( patina_cancel_coll_offer_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_cancel_coll_offer_args_t const * args = (patina_cancel_coll_offer_args_t const *)data;

  ushort const idxs[] = { args->config_idx, args->offer_idx, args->vault_idx, args->escrow_idx,
                          args->refund_idx, args->token_program_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );

  patina_config_t const * cfg   = load_config( args->config_idx );
  patina_coll_offer_t *   offer = load_coll_offer( args->offer_idx );
  check( offer->state == PATINA_OFFER_OPEN, PATINA_ERR_OFFER_CLOSED );

  /* As with single offers, anyone may sweep an expired one back to its buyer. */
  int expired = offer->expiry_slot && now_slot( ) > offer->expiry_slot;
  check( expired || tsdk_is_account_authorized_by_pubkey( &offer->buyer ), PATINA_ERR_UNAUTHORIZED );
  check_escrow( offer->currency, args->vault_idx, args->escrow_idx );
  check_recipient( offer->currency, args->refund_idx, &offer->buyer, cfg );

  ulong refund = offer->price * offer->quantity;
  make_writable( args->offer_idx );
  offer->state    = PATINA_OFFER_CLOSED;
  offer->quantity = 0UL;
  pay_from_vault( offer->currency, args->vault_idx, args->escrow_idx, args->token_program_idx, args->refund_idx, refund );

  emit( PATINA_EVENT_COLL_OFFER_WITHDRAWN, offer->currency, &offer->mint, &offer->buyer, offer->price );
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_accept_coll_offer( uchar const * data, ulong sz ) {
  check( sz == sizeof( patina_accept_coll_offer_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_accept_coll_offer_args_t const * args = (patina_accept_coll_offer_args_t const *)data;

  ushort const idxs[] = { args->config_idx, args->offer_idx, args->nft_idx, args->mint_idx, args->nft_program_idx,
                          args->seller_idx, args->listing_idx, args->buyer_idx, args->vault_idx, args->escrow_idx,
                          args->payout_idx, args->treasury_idx, args->collection_idx, args->royalty_idx,
                          args->token_program_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );
  check( tsdk_is_program_at_idx( args->nft_program_idx, &NFT_PROGRAM ), PATINA_ERR_BAD_PROGRAM );

  patina_config_t const * cfg   = load_config( args->config_idx );
  patina_coll_offer_t *   offer = load_coll_offer( args->offer_idx );
  check( offer->state == PATINA_OFFER_OPEN && offer->quantity > 0UL, PATINA_ERR_OFFER_CLOSED );
  check( !offer->expiry_slot || now_slot( ) <= offer->expiry_slot, PATINA_ERR_OFFER_EXPIRED );
  check( offer->price == args->price, PATINA_ERR_PRICE_CHANGED );
  check( same_key( &offer->mint, addr_at( args->mint_idx ) ), PATINA_ERR_BAD_NFT );
  check( same_key( &offer->buyer, addr_at( args->buyer_idx ) ), PATINA_ERR_BAD_OFFER );

  /* load_nft ties the piece to the offer's collection. */
  nft_account_t const * nft    = load_nft( args->nft_idx, args->mint_idx );
  tn_pubkey_t const *    seller = addr_at( args->seller_idx );
  check( tsdk_is_account_authorized_by_idx( args->seller_idx ), PATINA_ERR_UNAUTHORIZED );
  check( !same_key( seller, &offer->buyer ), PATINA_ERR_SELF_TRADE );

  patina_listing_t * listing = NULL;
  ushort             escrow  = 0U;
  if( !same_key( &nft->owner, seller ) ) {
    check( same_key( &nft->owner, addr_at( args->listing_idx ) ), PATINA_ERR_UNAUTHORIZED );
    listing = load_listing( args->listing_idx );
    check( listing->state == PATINA_LISTING_OPEN && same_key( &listing->seller, seller ), PATINA_ERR_UNAUTHORIZED );
    escrow = args->listing_idx;
  }

  check_escrow( offer->currency, args->vault_idx, args->escrow_idx );
  check_recipient( offer->currency, args->payout_idx, seller, cfg );
  check_treasury( offer->currency, args->treasury_idx, cfg );

  patina_collection_t const * coll = load_collection( args->collection_idx, &offer->mint );
  split_t s = split_sale( offer->price, offer->currency, args->royalty_idx, cfg, coll );

  make_writable( args->offer_idx );
  offer->quantity -= 1UL;
  offer->filled   += 1UL;
  if( !offer->quantity ) offer->state = PATINA_OFFER_CLOSED;

  pay_from_vault( offer->currency, args->vault_idx, args->escrow_idx, args->token_program_idx, args->payout_idx, s.seller );
  pay_from_vault( offer->currency, args->vault_idx, args->escrow_idx, args->token_program_idx, args->treasury_idx, s.fee );
  pay_from_vault( offer->currency, args->vault_idx, args->escrow_idx, args->token_program_idx, args->royalty_idx, s.royalty );

  if( listing ) record_sale( listing, args->listing_idx, &offer->buyer, offer->price, offer->currency );
  move_nft( args->nft_program_idx, args->nft_idx, args->buyer_idx, args->mint_idx, escrow );

  emit( PATINA_EVENT_SOLD, offer->currency, addr_at( args->nft_idx ), &offer->buyer, offer->price );
  tsdk_return( TSDK_SUCCESS );
}

/* ---- 3.1: drops ------------------------------------------------------------ */

/* A template fits if every "{n}" can grow to the longest number. */
static int
uri_fits( uchar const * tmpl ) {
  ulong len = 0UL;
  ulong marks = 0UL;
  while( len < PATINA_URI_LEN && tmpl[ len ] ) {
    if( len + 2UL < PATINA_URI_LEN && tmpl[ len ] == '{' && tmpl[ len + 1UL ] == 'n' && tmpl[ len + 2UL ] == '}' ) marks++;
    len++;
  }
  return len > 0UL && len + 17UL * marks <= PATINA_URI_LEN;
}

static void
expand_uri( uchar const * tmpl, ulong number, uchar * out ) {
  uchar digits[ 20 ];
  ulong nd = 0UL;
  do {
    digits[ nd++ ] = (uchar)( '0' + number % 10UL );
    number /= 10UL;
  } while( number );

  ulong o = 0UL;
  ulong i = 0UL;
  while( i < PATINA_URI_LEN && tmpl[ i ] ) {
    if( i + 2UL < PATINA_URI_LEN && tmpl[ i ] == '{' && tmpl[ i + 1UL ] == 'n' && tmpl[ i + 2UL ] == '}' ) {
      check( o + nd <= PATINA_URI_LEN, PATINA_ERR_BAD_DROP );
      for( ulong k = nd; k > 0UL; k-- ) out[ o++ ] = digits[ k - 1UL ];
      i += 3UL;
    } else {
      check( o < PATINA_URI_LEN, PATINA_ERR_BAD_DROP );
      out[ o++ ] = tmpl[ i++ ];
    }
  }
  while( o < PATINA_URI_LEN ) out[ o++ ] = 0U;
}

static void
hand_authority( ushort nft_program_idx, ushort mint_idx, tn_pubkey_t const * to, ushort auth_idx ) {
  nft_set_authority_ix_t ix = { .discriminant = 5U, .mint_idx = mint_idx, .new_authority = *to };
  invoke( &ix, sizeof( ix ), nft_program_idx, auth_idx );
}

static void
handle_set_drop( uchar const * data, ulong sz ) {
  check( sz >= sizeof( patina_set_drop_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_set_drop_args_t const * args = (patina_set_drop_args_t const *)data;
  check( sz == sizeof( patina_set_drop_args_t ) + args->proof_sz, PATINA_ERR_BAD_INSTRUCTION );

  ushort const idxs[] = { args->config_idx, args->drop_idx, args->mint_idx, args->nft_program_idx,
                          args->collection_idx, args->payout_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );
  check( tsdk_is_program_at_idx( args->nft_program_idx, &NFT_PROGRAM ), PATINA_ERR_BAD_PROGRAM );
  check( args->currency == PATINA_CURRENCY_THRU || args->currency == PATINA_CURRENCY_THRUSD, PATINA_ERR_BAD_CURRENCY );

  ulong now = now_slot( );
  check( args->start_slot <= args->public_slot, PATINA_ERR_BAD_DROP );
  check( !args->end_slot || ( args->end_slot > args->public_slot && args->end_slot > now ), PATINA_ERR_BAD_DROP );
  check( args->supply <= PATINA_MAX_DROP_SUPPLY, PATINA_ERR_BAD_DROP );
  check( args->supply || args->end_slot, PATINA_ERR_BAD_DROP );
  check( uri_fits( args->uri ), PATINA_ERR_BAD_DROP );

  patina_config_t const * cfg      = load_config( args->config_idx );
  nft_mint_t const *      mint     = load_nft_mint( args->mint_idx );
  tn_pubkey_t const *     mint_key = addr_at( args->mint_idx );

  /* Collectors should know what they are minting into. */
  patina_collection_t const * coll = load_collection( args->collection_idx, mint_key );
  check( coll != NULL && coll->name[ 0 ] != 0U, PATINA_ERR_BAD_COLLECTION );

  uchar seed[ TN_SEED_SIZE ];
  hashed_seed( DROP_TAG, sizeof( DROP_TAG ) - 1UL, mint_key, NULL, seed );
  check( is_derived( args->drop_idx, seed ), PATINA_ERR_BAD_DROP );

  patina_drop_t * drop;
  tn_pubkey_t     creator;
  int             take = 1;
  if( tsdk_account_exists( args->drop_idx ) ) {
    drop = load_drop( args->drop_idx );
    if( drop->state == PATINA_DROP_OPEN ) {
      check( tsdk_is_account_authorized_by_pubkey( &drop->creator ), PATINA_ERR_UNAUTHORIZED );
      check( drop->minted == 0UL, PATINA_ERR_DROP_LOCKED );
      creator = drop->creator;
      take    = 0;
    } else {
      check( tsdk_is_account_authorized_by_pubkey( &mint->mint_authority ), PATINA_ERR_UNAUTHORIZED );
      creator = mint->mint_authority;
    }
    make_writable( args->drop_idx );
  } else {
    check( tsdk_is_account_authorized_by_pubkey( &mint->mint_authority ), PATINA_ERR_UNAUTHORIZED );
    creator = mint->mint_authority;
    drop    = create_account( args->drop_idx, seed, data + sizeof( *args ), args->proof_sz, sizeof( patina_drop_t ) );
    drop->account_type = PATINA_ACCOUNT_DROP_V1;
    drop->mint         = *mint_key;
  }
  check_recipient( args->currency, args->payout_idx, &creator, cfg );

  drop->state        = PATINA_DROP_OPEN;
  drop->currency     = args->currency;
  drop->wallet_limit = args->wallet_limit;
  drop->creator      = creator;
  drop->payout       = *addr_at( args->payout_idx );
  drop->price        = args->price;
  drop->allow_price  = args->allow_price;
  drop->start_slot   = args->start_slot;
  drop->public_slot  = args->public_slot;
  drop->end_slot     = args->end_slot;
  drop->supply       = args->supply;
  drop->minted       = 0UL;
  drop->opened_slot  = now;
  drop->first_id     = mint->next_id;
  memcpy( drop->uri, args->uri, PATINA_URI_LEN );

  if( take ) hand_authority( args->nft_program_idx, args->mint_idx, addr_at( args->drop_idx ), 0U );

  emit( PATINA_EVENT_DROP_OPENED, args->currency, mint_key, &creator, args->price );
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_close_drop( uchar const * data, ulong sz ) {
  check( sz == sizeof( patina_close_drop_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_close_drop_args_t const * args = (patina_close_drop_args_t const *)data;

  ushort const idxs[] = { args->drop_idx, args->mint_idx, args->nft_program_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );
  check( tsdk_is_program_at_idx( args->nft_program_idx, &NFT_PROGRAM ), PATINA_ERR_BAD_PROGRAM );

  patina_drop_t * drop = load_drop( args->drop_idx );
  check( drop->state == PATINA_DROP_OPEN, PATINA_ERR_BAD_DROP );
  check( same_key( &drop->mint, addr_at( args->mint_idx ) ), PATINA_ERR_BAD_DROP );

  int over = ( drop->end_slot && now_slot( ) > drop->end_slot ) || ( drop->supply && drop->minted >= drop->supply );
  check( over || tsdk_is_account_authorized_by_pubkey( &drop->creator ), PATINA_ERR_UNAUTHORIZED );

  make_writable( args->drop_idx );
  drop->state = PATINA_DROP_CLOSED;

  nft_mint_t const * mint = load_nft_mint( args->mint_idx );
  if( same_key( &mint->mint_authority, addr_at( args->drop_idx ) ) ) {
    hand_authority( args->nft_program_idx, args->mint_idx, &drop->creator, args->drop_idx );
  }

  emit( PATINA_EVENT_DROP_CLOSED, drop->currency, &drop->mint, &drop->creator, drop->minted );
  tsdk_return( TSDK_SUCCESS );
}

static int
on_allowlist( ushort idx, tn_pubkey_t const * mint, tn_pubkey_t const * buyer, uint pos ) {
  uchar seed[ TN_SEED_SIZE ];
  hashed_seed( ALLOW_TAG, sizeof( ALLOW_TAG ) - 1UL, mint, NULL, seed );
  if( !is_derived( idx, seed ) || !tsdk_account_exists( idx ) || !tsdk_is_account_owned_by_current_program( idx ) ) return 0;

  tsdk_account_meta_t const * meta = tsdk_get_account_meta( idx );
  uchar const *               data = tsdk_get_account_data_ptr( idx );
  if( !tsdk_account_is_at_least( data, meta->data_sz, PATINA_ACCOUNT_ALLOWLIST_V1, sizeof( patina_allowlist_t ) ) ) return 0;

  patina_allowlist_t const * list = (patina_allowlist_t const *)data;
  if( pos >= list->count ) return 0;
  if( meta->data_sz < sizeof( patina_allowlist_t ) + (ulong)list->count * sizeof( tn_pubkey_t ) ) return 0;
  return same_key( data + sizeof( patina_allowlist_t ) + (ulong)pos * sizeof( tn_pubkey_t ), buyer );
}

/* Counts one more mint against the buyer's limit in this drop. */
static void
count_mint( ushort idx, patina_drop_t const * drop, tn_pubkey_t const * buyer, uchar const * proof, ulong proof_sz ) {
  uchar seed[ TN_SEED_SIZE ];
  hashed_seed( MINTED_TAG, sizeof( MINTED_TAG ) - 1UL, &drop->mint, buyer, seed );
  check( is_derived( idx, seed ), PATINA_ERR_BAD_DROP );

  patina_minted_t * receipt;
  if( tsdk_account_exists( idx ) ) {
    receipt = load_minted( idx );
    make_writable( idx );
  } else {
    check( proof_sz > 0UL, PATINA_ERR_BAD_DROP );
    receipt = create_account( idx, seed, proof, proof_sz, sizeof( patina_minted_t ) );
    receipt->account_type = PATINA_ACCOUNT_MINTED_V1;
    receipt->mint         = drop->mint;
    receipt->buyer        = *buyer;
    receipt->opened_slot  = drop->opened_slot;
    receipt->count        = 0UL;
  }

  /* A count from an earlier drop of the same collection does not carry over. */
  if( receipt->opened_slot != drop->opened_slot ) {
    receipt->opened_slot = drop->opened_slot;
    receipt->count       = 0UL;
  }
  check( receipt->count < drop->wallet_limit, PATINA_ERR_WALLET_LIMIT );
  receipt->count += 1UL;
}

static void
handle_mint_drop( uchar const * data, ulong sz ) {
  check( sz >= sizeof( patina_mint_drop_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_mint_drop_args_t const * args = (patina_mint_drop_args_t const *)data;
  check( sz == sizeof( patina_mint_drop_args_t ) + args->proof_sz, PATINA_ERR_BAD_INSTRUCTION );
  check( args->nft_proof_sz <= args->proof_sz && args->nft_proof_sz <= PATINA_MAX_MINT_PROOF, PATINA_ERR_BAD_INSTRUCTION );

  ushort const idxs[] = { args->config_idx, args->drop_idx, args->mint_idx, args->nft_idx, args->nft_program_idx,
                          args->buyer_idx, args->pay_from_idx, args->pay_program_idx, args->payout_idx,
                          args->treasury_idx, args->allowlist_idx, args->receipt_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );
  check( tsdk_is_program_at_idx( args->nft_program_idx, &NFT_PROGRAM ), PATINA_ERR_BAD_PROGRAM );

  patina_config_t const * cfg  = load_config( args->config_idx );
  patina_drop_t *         drop = load_drop( args->drop_idx );
  check( drop->state == PATINA_DROP_OPEN, PATINA_ERR_BAD_DROP );
  check( same_key( &drop->mint, addr_at( args->mint_idx ) ), PATINA_ERR_BAD_DROP );

  ulong now = now_slot( );
  check( now >= drop->start_slot, PATINA_ERR_DROP_NOT_STARTED );
  check( !drop->end_slot || now <= drop->end_slot, PATINA_ERR_DROP_ENDED );
  check( !drop->supply || drop->minted < drop->supply, PATINA_ERR_SOLD_OUT );

  tn_pubkey_t const * buyer = addr_at( args->buyer_idx );
  check( tsdk_is_account_authorized_by_idx( args->buyer_idx ), PATINA_ERR_UNAUTHORIZED );

  /* Until the first mint the creator may still change the terms, artwork
     included. The buyer signs for the drop as they saw it, so a change that
     lands while they are signing fails their mint instead of charging them
     for something else. */
  check( args->opened_slot == drop->opened_slot, PATINA_ERR_TERMS_CHANGED );

  /* The buyer signs for the price of the phase they think they are in. */
  int   early = now < drop->public_slot;
  ulong price = early ? drop->allow_price : drop->price;
  check( args->price == price && args->currency == drop->currency, PATINA_ERR_PRICE_CHANGED );
  if( early ) check( on_allowlist( args->allowlist_idx, &drop->mint, buyer, args->allow_pos ), PATINA_ERR_NOT_ALLOWED );

  uchar const * proof = data + sizeof( *args );
  if( drop->wallet_limit ) {
    count_mint( args->receipt_idx, drop, buyer, proof + args->nft_proof_sz, args->proof_sz - args->nft_proof_sz );
  }

  if( price ) {
    check_payer( drop->currency, args->pay_from_idx, buyer, cfg );
    check_recipient( drop->currency, args->payout_idx, &drop->creator, cfg );
    check_treasury( drop->currency, args->treasury_idx, cfg );
    ulong fee = share_of( price, cfg->fee_bps );
    pay( drop->currency, args->pay_program_idx, args->pay_from_idx, args->payout_idx, price - fee );
    pay( drop->currency, args->pay_program_idx, args->pay_from_idx, args->treasury_idx, fee );
  }

  nft_mint_t const * mint = load_nft_mint( args->mint_idx );
  nft_mint_to_ix_t   ix;
  ix.discriminant = 1U;
  ix.mint_idx     = args->mint_idx;
  ix.nft_idx      = args->nft_idx;
  ix.owner_idx    = args->buyer_idx;
  ix.flags        = 3UL;
  expand_uri( drop->uri, mint->next_id + 1UL, ix.uri );
  memcpy( ix.proof, proof, args->nft_proof_sz );

  make_writable( args->drop_idx );
  drop->minted += 1UL;

  invoke( &ix, sizeof( ix ) - PATINA_MAX_MINT_PROOF + args->nft_proof_sz, args->nft_program_idx, args->drop_idx );

  emit( PATINA_EVENT_MINTED, drop->currency, addr_at( args->nft_idx ), buyer, price );
  tsdk_return( TSDK_SUCCESS );
}

static void
handle_set_allowlist( uchar const * data, ulong sz ) {
  check( sz >= sizeof( patina_set_allowlist_args_t ), PATINA_ERR_BAD_INSTRUCTION );
  patina_set_allowlist_args_t const * args = (patina_set_allowlist_args_t const *)data;
  check( sz == sizeof( patina_set_allowlist_args_t ) + args->data_sz, PATINA_ERR_BAD_INSTRUCTION );
  check( args->proof_sz <= args->data_sz && ( args->data_sz - args->proof_sz ) % sizeof( tn_pubkey_t ) == 0UL,
         PATINA_ERR_BAD_INSTRUCTION );

  ushort const idxs[] = { args->drop_idx, args->allowlist_idx };
  check_indices( idxs, sizeof( idxs ) / sizeof( idxs[ 0 ] ) );

  ulong n = ( args->data_sz - args->proof_sz ) / sizeof( tn_pubkey_t );
  check( args->total <= PATINA_MAX_ALLOWLIST && args->offset <= args->total && n <= args->total - args->offset,
         PATINA_ERR_BAD_ALLOWLIST );

  patina_drop_t const * drop = load_drop( args->drop_idx );
  check( tsdk_is_account_authorized_by_pubkey( &drop->creator ), PATINA_ERR_UNAUTHORIZED );

  uchar seed[ TN_SEED_SIZE ];
  hashed_seed( ALLOW_TAG, sizeof( ALLOW_TAG ) - 1UL, &drop->mint, NULL, seed );
  check( is_derived( args->allowlist_idx, seed ), PATINA_ERR_BAD_ALLOWLIST );

  ushort        idx     = args->allowlist_idx;
  uchar const * payload = data + sizeof( *args );
  ulong         want    = sizeof( patina_allowlist_t ) + (ulong)args->total * sizeof( tn_pubkey_t );
  if( tsdk_account_exists( idx ) ) {
    tsdk_account_meta_t const * meta = tsdk_get_account_meta( idx );
    check( tsdk_is_account_owned_by_current_program( idx ) &&
           tsdk_account_is_at_least( tsdk_get_account_data_ptr( idx ), meta->data_sz, PATINA_ACCOUNT_ALLOWLIST_V1, sizeof( patina_allowlist_t ) ),
           PATINA_ERR_BAD_ALLOWLIST );
    make_writable( idx );
    if( meta->data_sz != want ) check( tsys_account_resize( idx, want ) == TSDK_SUCCESS, PATINA_ERR_ACCOUNT_WRITE );
  } else {
    check( args->proof_sz > 0U, PATINA_ERR_BAD_ALLOWLIST );
    patina_allowlist_t * fresh = create_account( idx, seed, payload, args->proof_sz, want );
    fresh->account_type = PATINA_ACCOUNT_ALLOWLIST_V1;
    fresh->mint         = drop->mint;
  }

  uchar *              raw  = tsdk_get_account_data_ptr( idx );
  patina_allowlist_t * list = (patina_allowlist_t *)raw;
  list->count = args->total;
  memcpy( raw + sizeof( patina_allowlist_t ) + (ulong)args->offset * sizeof( tn_pubkey_t ), payload + args->proof_sz,
          n * sizeof( tn_pubkey_t ) );
  tsdk_return( TSDK_SUCCESS );
}

/* The VM hands every frame its own instruction bytes in a0/a1. Reading them
   from the transaction instead would break as soon as the wallet program
   invokes us, since the transaction body then holds the wallet's payload. */
TSDK_ENTRYPOINT_FN void
start( uchar const * data, ulong sz ) {
  check( data != NULL && sz >= 1UL, PATINA_ERR_BAD_INSTRUCTION );

  switch( data[ 0 ] ) {
    case PATINA_IX_CONFIGURE:      handle_configure( data, sz );      break;
    case PATINA_IX_LIST:           handle_list( data, sz );           break;
    case PATINA_IX_CANCEL:         handle_cancel( data, sz );         break;
    case PATINA_IX_BUY:            handle_buy( data, sz );            break;
    case PATINA_IX_REPRICE:        handle_reprice( data, sz );        break;
    case PATINA_IX_SET_COLLECTION: handle_set_collection( data, sz ); break;
    case PATINA_IX_INIT_VAULT:     handle_init_vault( data, sz );     break;
    case PATINA_IX_MAKE_OFFER:     handle_make_offer( data, sz );     break;
    case PATINA_IX_CANCEL_OFFER:   handle_cancel_offer( data, sz );   break;
    case PATINA_IX_ACCEPT_OFFER:   handle_accept_offer( data, sz );   break;
    case PATINA_IX_CREATE_AUCTION: handle_create_auction( data, sz ); break;
    case PATINA_IX_BID:            handle_bid( data, sz );            break;
    case PATINA_IX_SETTLE_AUCTION: handle_settle_auction( data, sz ); break;
    case PATINA_IX_CANCEL_AUCTION: handle_cancel_auction( data, sz ); break;
    case PATINA_IX_WITHDRAW_CLAIM: handle_withdraw_claim( data, sz ); break;
    case PATINA_IX_SET_INFO:       handle_set_info( data, sz );       break;
    case PATINA_IX_SET_VERIFIED:   handle_set_verified( data, sz );   break;
    case PATINA_IX_SET_PROFILE:    handle_set_profile( data, sz );    break;
    case PATINA_IX_MAKE_COLL_OFFER:   handle_make_coll_offer( data, sz );   break;
    case PATINA_IX_CANCEL_COLL_OFFER: handle_cancel_coll_offer( data, sz ); break;
    case PATINA_IX_ACCEPT_COLL_OFFER: handle_accept_coll_offer( data, sz ); break;
    case PATINA_IX_SET_DROP:          handle_set_drop( data, sz );          break;
    case PATINA_IX_CLOSE_DROP:        handle_close_drop( data, sz );        break;
    case PATINA_IX_MINT_DROP:         handle_mint_drop( data, sz );         break;
    case PATINA_IX_SET_ALLOWLIST:     handle_set_allowlist( data, sz );     break;
    default: break;
  }
  tsdk_revert( PATINA_ERR_BAD_INSTRUCTION );
}
