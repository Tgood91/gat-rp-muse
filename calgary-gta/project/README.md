# Calgary GTA — project scaffold

Local prep only. **Boundary: Calgary GTA stays inside Muse — no domain, hosting,
or public release until Tanaz says so.** Nothing in this repo deploys anything;
`scripts/deploy-checklist.mjs` is a dry-run checklist that prints steps and exits.

Cities: Atlanta 1017 · Chicago 312 · Mount 770. TypeScript everywhere.

## Tree
```
project/
├── frontend/   Vite + TS game client (canvas, phone UI, coverage, telemetry client)
├── server/     Node + TS API (auth/session, player, economy, jobs, vehicles,
│               street verification, telemetry proxy -> Axiom)
├── shared/     Types + game-data stubs shared by frontend/server (roads, cities,
│               jobs, vehicles, items). Port real data from
│               ~/workspace/gta-rp-server/packages/{calgary-gta,game-data}
├── scripts/    dev / seed / verification-JSON import / deploy checklist (dry-run)
├── tests/      cross-package smoke tests
└── docker-compose.yml   local Postgres + server + frontend
```

## Run dev
```bash
cp server/.env.example server/.env      # fill values locally, never commit
cp frontend/.env.example frontend/.env
npm install
npm run dev          # server :8787 + frontend :5173
npm run typecheck && npm test
```
Or `docker compose up` for Postgres + both apps.

## Env rules
- `server/.env` holds ALL secrets (gitignored). `.env.example` = names only.
- Frontend only ever sees `VITE_*` public vars. No tokens in the client, ever —
  telemetry batches to server `POST /api/telemetry`, server forwards to Axiom
  with a scoped ingest-only token (see server/src/routes/telemetry.ts).

## DB choice
Postgres (not MariaDB): JSONB fits street-log/coverage blobs, first-class on
Render/Railway/Fly, and one less dialect to fight if FiveM/MariaDB stays separate.
Schema: server/src/db/schema.sql. Migrations: server/src/db/migrations/ (TODO runner).

## Next steps
1. Port game logic from the Muse Space + gta-rp-server packages into frontend/src/game + shared.
2. Wire auth/session + player persistence (server routes are skeletons with TODOs).
3. When Tanaz lifts the boundary: follow scripts/deploy-checklist.mjs.

## Job payout vouchers (2026-12-14)
`POST /api/pay/job-claim {shiftId, player}` → `{voucher, signature}` signed EIP-712
`JobPayoutVoucher` for `WorldPaymentGateway.claimJobPayout()`. Amount derived from
server shift record only. Schema was invented (no canonical contract existed) —
see `server/src/pay/voucher.ts` + `contracts/WorldPaymentGateway.sol` (UNAUDITED,
testnet-only). Env names: `SIGNER_PRIVATE_KEY` (dedicated signer, never main
wallet), `WORLD_PAYMENT_GATEWAY_ADDRESS`, `PAYOUT_TOKEN_ADDRESS`, `CHAIN_ID`.
