# Calgary GTA — GitHub export

Exported 2026-12-14 for Tanaz to tool around with in GitHub.

## What's in here
- `project/` — the standalone TypeScript project: Vite frontend, Node/Express
  server, shared types/data, Postgres schema, Docker Compose, tests,
  `POST /api/pay/job-claim` EIP-712 voucher endpoint, and the Base Sepolia
  contracts (`WorldPaymentGateway`, `PayoutToken` CGTAT, `PlayerPass`)
  + deploy scripts. Start with `project/README.md` and `project/ONCHAIN-PLAN.md`.
- `packages/calgary-gta/` — TypeScript port of the CalgaryGTA Lua core
  (cities, jobs, vendors, ops, vehicles, gatekeepers), 22/22 tests.
- `packages/game-data/` — shared game data port (cities/jobs/items/vehicles/
  points/tuning), 8/8 tests.
- `packages/roads-mapper/` — street/zone mapper core + FiveM adapter, 7/7 tests.
- `packages/shared/` — shared mirror used by the ports (if present).
- `data/` — Gemini map export, vehicles+weapons Lua, verification log.
  Atlanta verification JSON also lives in `project/data/`.

## Honest scope
The playable game inside Muse (Space `calgary-gta`, incl. lumberMill and
302/303 road verification) runs on Muse's hosted runtime, so that exact
runtime/source is not a plain folder I can zip. This export is everything
outside it: the standalone project scaffold + the tested TS game-logic/data
packages + contracts + data, which is the codebase meant to become the
GitHub/hosted version. Porting the Space's live game loop into
`project/frontend/src/game` is step 1 in `project/README.md`.

## Run it
```bash
cd project
cp server/.env.example server/.env
cp frontend/.env.example frontend/.env
npm install
npm run dev        # server :8787 + frontend :5173
npm run typecheck && npm test
```

## Secrets
No `.env` files, keys, or `node_modules` in this zip. `.env.example` files
are names only. Contracts are UNAUDITED, Base Sepolia testnet only.
Never commit a filled `.env` or a private key.

## Push to GitHub (your tap)
```bash
cd calgary-gta
git init && git add . && git commit -m "Calgary GTA export"
# create an empty repo on github.com first (private recommended), then:
git remote add origin https://github.com/Tgood91/gat-rp-muse.git
git branch -M main && git push -u origin main
```
