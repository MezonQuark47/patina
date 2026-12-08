#ifndef PATINA_MARKET_H
#define PATINA_MARKET_H

#include <thru-sdk/c/tn_sdk.h>

#define PATINA_IX_CONFIGURE (0)
#define PATINA_IX_LIST      (1)
#define PATINA_IX_CANCEL    (2)
#define PATINA_IX_BUY       (3)
#define PATINA_IX_REPRICE   (4)

#define PATINA_CURRENCY_THRU   ((uchar)0)
#define PATINA_CURRENCY_THRUSD ((uchar)1)

/* Byte 0 of every account the market owns. Never reuse a value. */
#define PATINA_ACCOUNT_CONFIG_V1  ((uchar)1)
#define PATINA_ACCOUNT_LISTING_V1 ((uchar)2)

#define PATINA_LISTING_CLOSED ((uchar)0)
#define PATINA_LISTING_OPEN   ((uchar)1)

#define PATINA_EVENT_LISTED    ((uchar)1)
#define PATINA_EVENT_REPRICED  ((uchar)2)
#define PATINA_EVENT_CANCELLED ((uchar)3)
#define PATINA_EVENT_SOLD      ((uchar)4)

#define PATINA_MAX_FEE_BPS ((ushort)1000)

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
   funds: EOA or wallet program for THRU, the token program for THRUSD. */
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

#endif /* PATINA_MARKET_H */
