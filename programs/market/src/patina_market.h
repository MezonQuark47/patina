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

#define PATINA_CURRENCY_THRU   ((uchar)0)
#define PATINA_CURRENCY_THRUSD ((uchar)1)

/* Byte 0 of every account the market owns. Never reuse a value. */
#define PATINA_ACCOUNT_CONFIG_V1     ((uchar)1)
#define PATINA_ACCOUNT_LISTING_V1    ((uchar)2)
#define PATINA_ACCOUNT_COLLECTION_V1 ((uchar)3)
#define PATINA_ACCOUNT_OFFER_V1      ((uchar)4)
#define PATINA_ACCOUNT_VAULT_V1      ((uchar)5)

#define PATINA_LISTING_CLOSED ((uchar)0)
#define PATINA_LISTING_OPEN   ((uchar)1)

#define PATINA_OFFER_CLOSED ((uchar)0)
#define PATINA_OFFER_OPEN   ((uchar)1)

#define PATINA_EVENT_LISTED          ((uchar)1)
#define PATINA_EVENT_REPRICED        ((uchar)2)
#define PATINA_EVENT_CANCELLED       ((uchar)3)
#define PATINA_EVENT_SOLD            ((uchar)4)
#define PATINA_EVENT_OFFER_MADE      ((uchar)5)
#define PATINA_EVENT_OFFER_WITHDRAWN ((uchar)6)

#define PATINA_MAX_FEE_BPS     ((ushort)1000)
#define PATINA_MAX_ROYALTY_BPS ((ushort)1000)
#define PATINA_NAME_LEN        (48UL)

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
} patina_listing_t;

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

#endif /* PATINA_MARKET_H */
