#ifndef PATINA_MARKET_H
#define PATINA_MARKET_H

#include <thru-sdk/c/tn_sdk.h>

#define PATINA_IX_CONFIGURE      (0)
#define PATINA_IX_LIST           (1)
#define PATINA_IX_CANCEL         (2)
#define PATINA_IX_BUY            (3)
#define PATINA_IX_REPRICE        (4)
#define PATINA_IX_SET_COLLECTION (5)
#define PATINA_IX_INIT_VAULT     (6)
#define PATINA_IX_MAKE_OFFER     (7)
#define PATINA_IX_CANCEL_OFFER   (8)
#define PATINA_IX_ACCEPT_OFFER   (9)
#define PATINA_IX_CREATE_AUCTION (10)
#define PATINA_IX_BID            (11)
#define PATINA_IX_SETTLE_AUCTION (12)
#define PATINA_IX_CANCEL_AUCTION (13)
#define PATINA_IX_WITHDRAW_CLAIM (14)
#define PATINA_IX_SET_INFO       (15)
#define PATINA_IX_SET_VERIFIED   (16)
#define PATINA_IX_SET_PROFILE    (17)
#define PATINA_IX_MAKE_COLL_OFFER   (18)
#define PATINA_IX_CANCEL_COLL_OFFER (19)
#define PATINA_IX_ACCEPT_COLL_OFFER (20)

#define PATINA_CURRENCY_THRU   ((uchar)0)
#define PATINA_CURRENCY_THRUSD ((uchar)1)

/* Byte 0 of every account the market owns. Never reuse a value. */
#define PATINA_ACCOUNT_CONFIG_V1     ((uchar)1)
#define PATINA_ACCOUNT_LISTING_V1    ((uchar)2)
#define PATINA_ACCOUNT_COLLECTION_V1 ((uchar)3)
#define PATINA_ACCOUNT_OFFER_V1      ((uchar)4)
#define PATINA_ACCOUNT_VAULT_V1      ((uchar)5)
#define PATINA_ACCOUNT_AUCTION_V1    ((uchar)6)
#define PATINA_ACCOUNT_CLAIM_V1      ((uchar)7)
#define PATINA_ACCOUNT_LISTING_V2    ((uchar)8)
#define PATINA_ACCOUNT_INFO_V1       ((uchar)9)
#define PATINA_ACCOUNT_PROFILE_V1    ((uchar)10)
#define PATINA_ACCOUNT_COLL_OFFER_V1 ((uchar)11)

#define PATINA_LISTING_CLOSED ((uchar)0)
#define PATINA_LISTING_OPEN   ((uchar)1)

#define PATINA_OFFER_CLOSED ((uchar)0)
#define PATINA_OFFER_OPEN   ((uchar)1)

#define PATINA_AUCTION_CLOSED ((uchar)0)
#define PATINA_AUCTION_OPEN   ((uchar)1)

/* Bounds on how long bidding runs, and how far a late bid pushes the end out. */
#define PATINA_MIN_AUCTION_SLOTS    (60UL)
#define PATINA_MAX_AUCTION_SLOTS    (20000000UL)
#define PATINA_AUCTION_EXTEND_SLOTS (400UL)
#define PATINA_MAX_STEP_BPS         ((ushort)5000)
/* Every bid has to clear the last by at least this much, whatever the auction
   was created with, so a lead can only be extended by someone paying more. */
#define PATINA_MIN_STEP_BPS         ((ushort)100)

/* A collection offer can buy at most this many pieces. */
#define PATINA_MAX_OFFER_QTY        (50UL)

#define PATINA_EVENT_LISTED          ((uchar)1)
#define PATINA_EVENT_REPRICED        ((uchar)2)
#define PATINA_EVENT_CANCELLED       ((uchar)3)
#define PATINA_EVENT_SOLD            ((uchar)4)
#define PATINA_EVENT_OFFER_MADE      ((uchar)5)
#define PATINA_EVENT_OFFER_WITHDRAWN ((uchar)6)
#define PATINA_EVENT_AUCTION_STARTED ((uchar)7)
#define PATINA_EVENT_BID             ((uchar)8)
#define PATINA_EVENT_AUCTION_CLOSED  ((uchar)9)
#define PATINA_EVENT_HELD            ((uchar)10)
#define PATINA_EVENT_CLAIMED         ((uchar)11)
#define PATINA_EVENT_COLL_OFFER_MADE      ((uchar)12)
#define PATINA_EVENT_COLL_OFFER_WITHDRAWN ((uchar)13)
#define PATINA_EVENT_VERIFIED             ((uchar)14)

#define PATINA_MAX_FEE_BPS     ((ushort)1000)
#define PATINA_MAX_ROYALTY_BPS ((ushort)1000)
#define PATINA_NAME_LEN        (48UL)
#define PATINA_ABOUT_LEN       (200UL)
#define PATINA_SITE_LEN        (96UL)
#define PATINA_HANDLE_LEN      (16UL)
#define PATINA_DISCORD_LEN     (48UL)
#define PATINA_PROFILE_NAME_LEN (32UL)
#define PATINA_BIO_LEN         (160UL)

#define PATINA_ERR_BAD_INSTRUCTION   (0x7001UL)
#define PATINA_ERR_BAD_ACCOUNT_INDEX (0x7002UL)
#define PATINA_ERR_BAD_CONFIG        (0x7003UL)
#define PATINA_ERR_BAD_LISTING       (0x7004UL)
#define PATINA_ERR_BAD_NFT           (0x7005UL)
#define PATINA_ERR_BAD_PROGRAM       (0x7006UL)
#define PATINA_ERR_UNAUTHORIZED      (0x7007UL)
#define PATINA_ERR_BAD_CURRENCY      (0x7008UL)
#define PATINA_ERR_BAD_PAYOUT        (0x7009UL)
#define PATINA_ERR_BAD_PRICE         (0x700AUL)
#define PATINA_ERR_LISTING_CLOSED    (0x700BUL)
#define PATINA_ERR_LISTING_OPEN      (0x700CUL)
#define PATINA_ERR_PRICE_CHANGED     (0x700DUL)
#define PATINA_ERR_SELF_TRADE        (0x700EUL)
#define PATINA_ERR_BAD_FEE           (0x700FUL)
#define PATINA_ERR_ACCOUNT_CREATE    (0x7010UL)
#define PATINA_ERR_ACCOUNT_WRITE     (0x7011UL)
#define PATINA_ERR_BAD_COLLECTION    (0x7012UL)
#define PATINA_ERR_BAD_ROYALTY       (0x7013UL)
#define PATINA_ERR_BAD_VAULT         (0x7014UL)
#define PATINA_ERR_BAD_OFFER         (0x7015UL)
#define PATINA_ERR_OFFER_CLOSED      (0x7016UL)
#define PATINA_ERR_OFFER_EXPIRED     (0x7017UL)
#define PATINA_ERR_OFFER_OPEN        (0x7018UL)
#define PATINA_ERR_BAD_AUCTION       (0x7019UL)
#define PATINA_ERR_AUCTION_CLOSED    (0x701AUL)
#define PATINA_ERR_AUCTION_ENDED     (0x701BUL)
#define PATINA_ERR_AUCTION_LIVE      (0x701CUL)
#define PATINA_ERR_BID_TOO_LOW       (0x701DUL)
#define PATINA_ERR_BAD_DURATION      (0x701EUL)
#define PATINA_ERR_BAD_CLAIM         (0x701FUL)
#define PATINA_ERR_LISTING_EXPIRED   (0x7020UL)
#define PATINA_ERR_BAD_INFO          (0x7021UL)
#define PATINA_ERR_BAD_PROFILE       (0x7022UL)
#define PATINA_ERR_BAD_QUANTITY      (0x7023UL)

typedef struct __attribute__(( packed )) {
  uchar       account_type;
  ushort      fee_bps;
  tn_pubkey_t admin;
  tn_pubkey_t treasury;
  tn_pubkey_t treasury_usd;
  tn_pubkey_t usd_mint;
} patina_config_t;

typedef struct __attribute__(( packed )) {
  uchar       account_type;
  uchar       state;
  uchar       currency;
  tn_pubkey_t nft;
  tn_pubkey_t mint;
  tn_pubkey_t seller;
  tn_pubkey_t payout;
  ulong       price;
  ulong       listed_slot;
  tn_pubkey_t last_buyer;
  ulong       last_price;
  uchar       last_currency;
  ulong       sale_count;
  /* Only on LISTING_V2. Zero means the listing never lapses. */
  ulong       expiry_slot;
} patina_listing_t;

/* A LISTING_V1 account is the same layout without expiry_slot. */
#define PATINA_LISTING_V1_SZ ( sizeof( patina_listing_t ) - sizeof( ulong ) )

/* What a collection says about itself, and whether Patina has checked it.
   The authority writes the text and links; only the config admin sets
   verified. verified_name is the collection's name when it was verified, so a
   rename after the fact does not carry the badge with it. Address:
   pda(market, sha256("patina.info" || mint)). */
typedef struct __attribute__(( packed )) {
  uchar       account_type;
  uchar       verified;
  tn_pubkey_t mint;
  ulong       verified_slot;
  uchar       verified_name[ PATINA_NAME_LEN ];
  uchar       about[ PATINA_ABOUT_LEN ];
  uchar       website[ PATINA_SITE_LEN ];
  uchar       x[ PATINA_HANDLE_LEN ];
  uchar       discord[ PATINA_DISCORD_LEN ];
} patina_info_t;

/* A wallet's public profile. avatar is an NFT address or all zeros; whether
   the wallet still holds it is for readers to check. Address:
   pda(market, sha256("patina.profile" || owner)). */
typedef struct __attribute__(( packed )) {
  uchar       account_type;
  tn_pubkey_t owner;
  tn_pubkey_t avatar;
  uchar       name[ PATINA_PROFILE_NAME_LEN ];
  uchar       bio[ PATINA_BIO_LEN ];
  uchar       website[ PATINA_SITE_LEN ];
  uchar       x[ PATINA_HANDLE_LEN ];
} patina_profile_t;

/* An offer on any piece of a collection, for up to quantity pieces at price
   each. The money for all of them waits in the vault; quantity counts down as
   pieces are sold into it. Address: pda(market, sha256("patina.coffer" || mint || buyer)). */
typedef struct __attribute__(( packed )) {
  uchar       account_type;
  uchar       state;
  uchar       currency;
  tn_pubkey_t mint;
  tn_pubkey_t buyer;
  ulong       price;
  ulong       quantity;
  ulong       filled;
  ulong       created_slot;
  ulong       expiry_slot;
} patina_coll_offer_t;

/* Set by whoever holds the collection's mint authority. */
typedef struct __attribute__(( packed )) {
  uchar       account_type;
  ushort      royalty_bps;
  tn_pubkey_t mint;
  tn_pubkey_t creator;
  tn_pubkey_t creator_usd;
  uchar       name[ PATINA_NAME_LEN ];
} patina_collection_t;

typedef struct __attribute__(( packed )) {
  uchar       account_type;
  uchar       state;
  uchar       currency;
  tn_pubkey_t nft;
  tn_pubkey_t mint;
  tn_pubkey_t buyer;
  ulong       price;
  ulong       created_slot;
  ulong       expiry_slot;
} patina_offer_t;

/* Holds escrowed offer money: THRU on the vault itself, THRUSD on its token account. */
typedef struct __attribute__(( packed )) {
  uchar       account_type;
  tn_pubkey_t usd_account;
} patina_vault_t;

/* One per piece, reused once settled. The piece sits on this account while
   bidding runs; the leading bid waits in the vault like an offer, and refund
   is where it goes back to when someone outbids it. */
typedef struct __attribute__(( packed )) {
  uchar       account_type;
  uchar       state;
  uchar       currency;
  ushort      step_bps;
  tn_pubkey_t nft;
  tn_pubkey_t mint;
  tn_pubkey_t seller;
  tn_pubkey_t payout;
  ulong       reserve;
  ulong       start_slot;
  ulong       end_slot;
  tn_pubkey_t bidder;
  tn_pubkey_t refund;
  ulong       bid;
  ulong       bid_count;
} patina_auction_t;

/* THRU the vault could not hand back because the owner's account was gone or
   could not take native transfers; the owner withdraws it later. Address:
   pda(market, sha256("patina.claim" || owner)). */
typedef struct __attribute__(( packed )) {
  uchar       account_type;
  tn_pubkey_t owner;
  ulong       amount;
} patina_claim_t;

typedef struct __attribute__(( packed )) {
  uchar       kind;
  uchar       currency;
  tn_pubkey_t nft;
  tn_pubkey_t actor;
  ulong       price;
} patina_event_t;

typedef struct __attribute__(( packed )) {
  uchar       tag;
  ushort      config_idx;
  ushort      fee_bps;
  tn_pubkey_t treasury;
  tn_pubkey_t treasury_usd;
  tn_pubkey_t usd_mint;
  uint        proof_sz;
} patina_configure_args_t;

typedef struct __attribute__(( packed )) {
  uchar  tag;
  uchar  currency;
  ushort config_idx;
  ushort listing_idx;
  ushort nft_idx;
  ushort mint_idx;
  ushort nft_program_idx;
  ushort payout_idx;
  ulong  price;
  ulong  expiry_slot;
  uint   proof_sz;
} patina_list_args_t;

typedef struct __attribute__(( packed )) {
  uchar  tag;
  ushort listing_idx;
  ushort nft_idx;
  ushort mint_idx;
  ushort nft_program_idx;
  ushort seller_idx;
} patina_cancel_args_t;

/* pay_from is the buyer itself for THRU and the buyer's THRUSD token
   account for THRUSD. pay_program is whichever program can move those
   funds: EOA or wallet program for THRU, the token program for THRUSD.
   collection_idx is always the collection profile address; royalty_idx
   only matters when that profile exists. */
typedef struct __attribute__(( packed )) {
  uchar  tag;
  uchar  currency;
  ushort config_idx;
  ushort listing_idx;
  ushort nft_idx;
  ushort mint_idx;
  ushort nft_program_idx;
  ushort buyer_idx;
  ushort pay_from_idx;
  ushort payout_idx;
  ushort treasury_idx;
  ushort pay_program_idx;
  ushort collection_idx;
  ushort royalty_idx;
  ulong  price;
} patina_buy_args_t;

typedef struct __attribute__(( packed )) {
  uchar  tag;
  uchar  currency;
  ushort config_idx;
  ushort listing_idx;
  ushort payout_idx;
  ulong  price;
  ulong  expiry_slot;
} patina_reprice_args_t;

typedef struct __attribute__(( packed )) {
  uchar       tag;
  ushort      config_idx;
  ushort      collection_idx;
  ushort      mint_idx;
  ushort      creator_usd_idx;
  ushort      royalty_bps;
  tn_pubkey_t creator;
  uchar       name[ PATINA_NAME_LEN ];
  uint        proof_sz;
} patina_set_collection_args_t;

/* vault_usd is a THRUSD token account the admin opened with the vault as owner. */
typedef struct __attribute__(( packed )) {
  uchar  tag;
  ushort config_idx;
  ushort vault_idx;
  ushort vault_usd_idx;
  uint   proof_sz;
} patina_init_vault_args_t;

/* escrow is the vault for THRU and the vault's THRUSD account for THRUSD. */
typedef struct __attribute__(( packed )) {
  uchar  tag;
  uchar  currency;
  ushort config_idx;
  ushort offer_idx;
  ushort nft_idx;
  ushort mint_idx;
  ushort buyer_idx;
  ushort pay_from_idx;
  ushort pay_program_idx;
  ushort vault_idx;
  ushort escrow_idx;
  ulong  price;
  ulong  expiry_slot;
  uint   proof_sz;
} patina_make_offer_args_t;

typedef struct __attribute__(( packed )) {
  uchar  tag;
  ushort config_idx;
  ushort offer_idx;
  ushort vault_idx;
  ushort escrow_idx;
  ushort refund_idx;
  ushort token_program_idx;
} patina_cancel_offer_args_t;

typedef struct __attribute__(( packed )) {
  uchar  tag;
  ushort config_idx;
  ushort offer_idx;
  ushort nft_idx;
  ushort mint_idx;
  ushort nft_program_idx;
  ushort seller_idx;
  ushort listing_idx;
  ushort buyer_idx;
  ushort vault_idx;
  ushort escrow_idx;
  ushort payout_idx;
  ushort treasury_idx;
  ushort collection_idx;
  ushort royalty_idx;
  ushort token_program_idx;
  ulong  price;
} patina_accept_offer_args_t;

/* step_bps is how far each bid must clear the one before it. */
typedef struct __attribute__(( packed )) {
  uchar  tag;
  uchar  currency;
  ushort config_idx;
  ushort auction_idx;
  ushort nft_idx;
  ushort mint_idx;
  ushort nft_program_idx;
  ushort payout_idx;
  ushort step_bps;
  ulong  reserve;
  ulong  duration_slots;
  uint   proof_sz;
} patina_create_auction_args_t;

/* prev_refund takes the outbid bid back: the outbid bidder for THRU, any
   THRUSD account they own for THRUSD; ignored on the first bid. claim is that
   bidder's claim account, only touched when a THRU refund cannot be delivered
   (with a creation proof if it does not exist yet). */
typedef struct __attribute__(( packed )) {
  uchar  tag;
  ushort config_idx;
  ushort auction_idx;
  ushort bidder_idx;
  ushort pay_from_idx;
  ushort pay_program_idx;
  ushort vault_idx;
  ushort escrow_idx;
  ushort prev_refund_idx;
  ushort token_program_idx;
  ushort claim_idx;
  ulong  amount;
  uint   proof_sz;
} patina_bid_args_t;

/* Anyone may settle once bidding is over. recipient is the winner, or the
   seller when nobody bid. payout is where the money goes: the seller (or any
   THRUSD account the seller owns), or the winner's refund when the piece has
   left the auction. claim is the claim account of whoever payout belongs to,
   only touched when THRU cannot be delivered. */
typedef struct __attribute__(( packed )) {
  uchar  tag;
  ushort config_idx;
  ushort auction_idx;
  ushort nft_idx;
  ushort mint_idx;
  ushort nft_program_idx;
  ushort recipient_idx;
  ushort vault_idx;
  ushort escrow_idx;
  ushort payout_idx;
  ushort treasury_idx;
  ushort collection_idx;
  ushort royalty_idx;
  ushort token_program_idx;
  ushort claim_idx;
  uint   proof_sz;
} patina_settle_auction_args_t;

/* Pays a claim out in full to its owner's own account. */
typedef struct __attribute__(( packed )) {
  uchar  tag;
  ushort claim_idx;
  ushort vault_idx;
  ushort to_idx;
} patina_withdraw_claim_args_t;

typedef struct __attribute__(( packed )) {
  uchar  tag;
  ushort auction_idx;
  ushort nft_idx;
  ushort mint_idx;
  ushort nft_program_idx;
  ushort seller_idx;
} patina_cancel_auction_args_t;

typedef struct __attribute__(( packed )) {
  uchar  tag;
  ushort info_idx;
  ushort mint_idx;
  uchar  about[ PATINA_ABOUT_LEN ];
  uchar  website[ PATINA_SITE_LEN ];
  uchar  x[ PATINA_HANDLE_LEN ];
  uchar  discord[ PATINA_DISCORD_LEN ];
  uint   proof_sz;
} patina_set_info_args_t;

/* collection_idx is read for the name being vouched for; it must exist to verify. */
typedef struct __attribute__(( packed )) {
  uchar  tag;
  uchar  verified;
  ushort config_idx;
  ushort info_idx;
  ushort mint_idx;
  ushort collection_idx;
  uint   proof_sz;
} patina_set_verified_args_t;

typedef struct __attribute__(( packed )) {
  uchar       tag;
  ushort      profile_idx;
  ushort      owner_idx;
  tn_pubkey_t avatar;
  uchar       name[ PATINA_PROFILE_NAME_LEN ];
  uchar       bio[ PATINA_BIO_LEN ];
  uchar       website[ PATINA_SITE_LEN ];
  uchar       x[ PATINA_HANDLE_LEN ];
  uint        proof_sz;
} patina_set_profile_args_t;

typedef struct __attribute__(( packed )) {
  uchar  tag;
  uchar  currency;
  ushort config_idx;
  ushort offer_idx;
  ushort mint_idx;
  ushort buyer_idx;
  ushort pay_from_idx;
  ushort pay_program_idx;
  ushort vault_idx;
  ushort escrow_idx;
  ulong  price;
  ulong  quantity;
  ulong  expiry_slot;
  uint   proof_sz;
} patina_make_coll_offer_args_t;

typedef struct __attribute__(( packed )) {
  uchar  tag;
  ushort config_idx;
  ushort offer_idx;
  ushort vault_idx;
  ushort escrow_idx;
  ushort refund_idx;
  ushort token_program_idx;
} patina_cancel_coll_offer_args_t;

/* Same accounts as accepting an offer on one piece; the piece is any of the
   collection's, in the seller's wallet or in the seller's own listing. */
typedef struct __attribute__(( packed )) {
  uchar  tag;
  ushort config_idx;
  ushort offer_idx;
  ushort nft_idx;
  ushort mint_idx;
  ushort nft_program_idx;
  ushort seller_idx;
  ushort listing_idx;
  ushort buyer_idx;
  ushort vault_idx;
  ushort escrow_idx;
  ushort payout_idx;
  ushort treasury_idx;
  ushort collection_idx;
  ushort royalty_idx;
  ushort token_program_idx;
  ulong  price;
} patina_accept_coll_offer_args_t;

#endif /* PATINA_MARKET_H */
