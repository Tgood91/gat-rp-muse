// Marketplace + phone tuning.
// Ported 2026-12-10 from:
//   server/resources/[gameplay]/marketplace/shared/config.lua
//   server/resources/[gameplay]/phone/shared/config.lua
// Single-source rule preserved: item definitions live in items.ts only,
// never copied here.

export const MARKET = {
  // Market cut from the seller's payout, percent. 0 = no cut. The fee is
  // burned (removed from the economy), never paid to a character.
  feePercent: 0,
  maxListingsPerPlayer: 10,
  maxPrice: 1000000, // highest total price a single listing may ask (bank dollars)
  // Listings never expire in v1 (listings carry createdAt for a future sweep).
} as const;

export const PHONE = {
  // Sending requires carrying the phone item; receiving always works.
  // Numbers are derived from the character's license server-side, never
  // configured here, so a number can't be claimed or spoofed by a client.
  requirePhoneItem: true,
  ringSeconds: 30, // how long a call rings before it is given up
  maxTextLength: 160, // longer texts rejected with a message, never truncated
  inboxCap: 50, // past the cap the oldest are dropped
  inboxShow: 10, // most recent texts /inbox prints at once
} as const;
