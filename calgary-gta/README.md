# Calgary GTA — 403 / YYC Edition (code export)

A top-down, driveable, street-verifiable RP world by **Tanaz (Tgood91)**,
built inside Muse and exported here to tool around with in GitHub.
First exported 2026-12-14; this README updated 2026-12-18.

> The playable game lives inside Muse (Space `calgary-gta`). This folder is
> the code outside that runtime: the standalone TypeScript project, the
> tested Lua→TypeScript game-logic/data packages, the Base Sepolia
> contracts, and the map/verification data. Porting the live game loop into
> `project/frontend/src/game` is the first job toward a hosted version.

## The world (as of 2026-12-16)

- **Calgary 403 / YYC** — all four quadrants (NW, NE, SW, SE), spawn in
  Huntington Hills, downtown facades + Calgary Tower, real street names
  from OpenStreetMap, back alleys behind the streets.
- **Atlanta 1017** — finished: **240/240** roads verified.
- **Chicago 312** and **Mount 770** (Mt. Fuugee / GeePee), bridges and
  alleys filling the middle band.
- **Canada highways** — Hwy 1 west→east, the Coquihalla, and a
  Grande Prairie → Nova Scotia route.
- **Coverage: 577/601 roads verified (96%)**, 372.5 km driven.
  Calgary alone: 242/253 (SW quadrant complete). A road counts as
  VERIFIED at 50 m+ driven on it — coverage is earned, not vibes.

## Gameplay in the live build

- Jobs, vendors, operations, gatekeeper ammo/armour/firearms, paychecks,
  persisted cash/bank/inventory/position.
- **lumberMill job** — fell at 8 Copper Hills spots, mill log → 4 planks,
  sell at Hollow Creek. Logger nets $145/log.
- 57 vehicles, phone HUD with a slim coverage pull-down you can check
  while driving (nothing blocks the screen or pauses the drive).
- **Silver economy** — 1 Silver = 1 in-game $, pegged at $0.005 USDC.
- On-chain direction: settle value on-chain, play off-chain.
  Base Sepolia testnet first; contracts here are **unaudited**.

## What's in this folder

- `project/` — standalone TypeScript project: Vite frontend, Node/Express
  server, shared types/data, Postgres schema, Docker Compose, tests,
  `POST /api/pay/job-claim` (EIP-712 job-payout vouchers), and the
  contracts (`WorldPaymentGateway`, `PayoutToken` CGTAT, `PlayerPass`)
  + deploy scripts. Start with `project/README.md` and
  `project/ONCHAIN-PLAN.md`.
- `packages/calgary-gta/` — TypeScript port of the CalgaryGTA Lua core
  (cities, jobs, vendors, ops, vehicles, gatekeepers), 22/22 tests.
- `packages/game-data/` — shared game data port (cities/jobs/items/
  vehicles/points/tuning), 8/8 tests.
- `packages/roads-mapper/` — street/zone mapper core + FiveM adapter,
  7/7 tests.
- `packages/shared/` — shared mirror used by the ports.
- `data/` — Gemini map export, vehicles+weapons Lua, verification log.
  Atlanta verification JSON also lives in `project/data/`.

## How modules get built: Lua → JSON → TypeScript → audit

1. **Lua is the source of truth first** — behaviour defined there.
2. **Freeze behaviour as JSON golden files** — fixed inputs, expected
   outputs. The JSON is the contract; neither language owns it.
3. **Port to TypeScript** — pure core, natives behind one adapter.
4. **Verify parity** — the TS runs the same golden JSON; every case must
   match the Lua exactly (proven: roads-mapper 7/7, game-data 8/8,
   economy 12/12).
5. **Tanaz audits it himself** — final sign-off is human.

## Run the standalone project

```bash
cd project
cp server/.env.example server/.env      # fill locally, never commit
cp frontend/.env.example frontend/.env
npm install
npm run dev        # server :8787 + frontend :5173
npm run typecheck && npm test
```

## Rules that don't bend

- No `.env` files, private keys, or `node_modules` in git. `.env.example`
  files are names only. A key pasted in chat is burned — never use it.
- Contracts are unaudited and testnet-only until a professional audit.
- The game itself stays inside Muse — no domain, hosting, or public
  release until Tanaz says so. This public code export was his explicit
  choice and doesn't change that line.

## Related

- Vast game README: `calgary-gta/README.md` in
  [Tgood91/Tanazolab](https://github.com/Tgood91/Tanazolab) — Tanaz's
  public code vault / Codespaces home.
