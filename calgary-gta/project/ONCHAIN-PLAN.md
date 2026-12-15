# Calgary GTA — On-Chain Game Plan

Decided 2026-12-14: Calgary GTA becomes an on-chain game, **Base Sepolia
testnet first** (chainId 84532). Local prep only — nothing deployed, no
hosting/public release; the inside-Muse boundary for the game itself stands
until Tanaz lifts it.

## Architecture: settle value on-chain, play off-chain

Fully on-chain driving is too slow and expensive. Every serious on-chain game
keeps the loop off-chain and settles value on-chain. Calgary GTA follows that:

| Layer | What | Where |
|---|---|---|
| Gameplay | driving, jobs (lumberMill etc.), economy ticks, street verification | off-chain: frontend + server (this repo) |
| Payouts | job-shift earnings | server signs EIP-712 `JobPayoutVoucher` (`POST /api/pay/job-claim`, amount derived server-side, never client-trusted) → player claims on `WorldPaymentGateway.claimJobPayout()` |
| Identity | player pass | `PlayerPass` ERC-721, soulbound, one per wallet |
| Assets | vehicles / weapons registry | Phase 2 (registry entries first, NFTs only if needed) |
| Proof | street-verification attestations | Phase 3, genesis = Tanaz's 302/303 log |
| Economy | gold / payout token | test token now (`PayoutToken`, CGTAT); production token is a separate audited design |

## Tanaz's rules (non-negotiable)

- **Testnet until professional audit.** No mainnet, no real funds, before audit.
- **Single Connect button** — every wallet option behind one dialog (EIP-6963 discovery).
- **Fees visible and capped** — any user-facing fee shown in UI, 0.5–1% max, never hidden in spreads.
- **Fresh dedicated wallets** — deployer and signer are new wallets made for this; never the main wallet, never any exposed/burner key. Signer key lives only in `server/.env`.
- Deploy is Tanaz's tap. Muse builds the pack; Tanaz runs `--broadcast`.

## Phases

### Phase 0 — Gateway + payout token on Base Sepolia
- [x] Broadcast path wired + locally proven (2026-12-14): artifacts in
  `contracts/artifacts/` (solc 0.8.26, optimizer 200, evm shanghai —
  regenerate after any contract edit with
  `node scripts/compile-contracts.mjs`), `deploy-sepolia.mjs --broadcast`
  deploys all 3 contracts, mints 1,000,000 CGTAT to the gateway, verifies
  on-chain (code present, `gateway.signer()`, gateway balance), writes
  `deployments/base-sepolia.json`, prints the `server/.env` lines.
  Proven end-to-end against a local EVM reporting chainId 84532 (ganache,
  throwaway keys): 3 deploys + mint + EIP-712 voucher claim of 145 CGTAT +
  replay revert + all guards refusing (wrong chain, signer = main/deployer,
  invalid signer, zero balance, existing deployment file). Nothing has
  touched Base Sepolia or any real network.
- [ ] Create fresh deployer wallet + fresh signer wallet (separate keys)
- [ ] Fund deployer with Base Sepolia ETH (faucets below)
- [ ] Dry-run: `node scripts/deploy-sepolia.mjs`
- [ ] Deploy (one command — see below): `PayoutToken`,
  `WorldPaymentGateway(signer)`, `PlayerPass`, mint 1,000,000 CGTAT to gateway
- [ ] Set `server/.env` from the lines the deploy prints:
  `SIGNER_PRIVATE_KEY` (paste yourself), `WORLD_PAYMENT_GATEWAY_ADDRESS`,
  `PAYOUT_TOKEN_ADDRESS`, `CHAIN_ID=84532`
- [ ] End-to-end: complete shift → `/api/pay/job-claim` → claim on Sepolia → balance moves

Deploy commands (run from the project root; env var names only — fill in
your own fresh-wallet values, never paste keys into chat):

```bash
npm install   # once — workspaces install server's viem, which the script resolves
node scripts/deploy-sepolia.mjs   # dry-run: shows plan + artifact sizes, no network
DEPLOYER_PRIVATE_KEY=<fresh deployer key> SIGNER_ADDRESS=<fresh signer address> \
  node scripts/deploy-sepolia.mjs --broadcast
```

Guards refuse before any transaction: RPC chainId ≠ 84532, signer invalid /
= deployer / = main wallet, deployer = main wallet, deployer balance 0,
artifacts missing, or `deployments/base-sepolia.json` already exists
(`--force` to redeploy). `BASE_SEPOLIA_RPC_URL` overrides the public RPC.

### Phase 1 — Player pass + claim flow in client
- [ ] `frontend/src/wallet.ts` wired to UI (single Connect button)
- [ ] Mint PlayerPass from client; server links pass ↔ account
- [ ] Claim button: fetch voucher, `claimJobPayout`, show tx + fee (gas) plainly
- [ ] Wrong-chain handling: prompt switch/add Base Sepolia (84532)

### Phase 2 — Vehicle / weapon registry
- [ ] Registry contract sketch: ownership records for the 43 vehicles / weapons catalogue
- [ ] Decide: registry-only vs ERC-721 per asset (veto point)
- [ ] Server checks ownership before spawn/equip

### Phase 3 — Street-verification attestations
- [ ] Attestation format: road, bestDistanceM, verified, timestamp, player pass
- [ ] Genesis batch: Tanaz's 302/303 (Atlanta 239/240, only Alley behind West End Ave unverified at 42m)
- [ ] Server signs, contract/batch anchor stores hashes (cheap, not 303 txs)

### Phase 4 — Audit → Base mainnet
- [ ] Professional audit of gateway/pass/registry/token
- [ ] Production economy token design (supply, faucets/sinks, fee policy)
- [ ] Mainnet deploy with fresh keys, multisig owner where sensible
- [ ] Public release decision (domain/hosting) — separate from this plan

## Faucet / funding checklist (Base Sepolia ETH)

- Coinbase Developer Platform faucet (Base Sepolia) — coinbase.com/faucets
- Alchemy Base Sepolia faucet — alchemy.com/faucets
- QuickNode / thirdweb faucets also list Base Sepolia
- You need only a small amount: 3 contract deploys + a few test claims.
- ⚠️ Faucet ETH goes to the **fresh deployer wallet only**. Never request
  testnet funds to, or deploy from, the main wallet or any exposed burner.
- Signer wallet needs **no funds** — it only signs vouchers off-chain.
  Players pay their own claim gas on testnet (faucet ETH to their wallet).

## Wallet separation

| Wallet | Holds | Key lives |
|---|---|---|
| Deployer (fresh) | testnet ETH, contract ownership | Tanaz's hands, env only at deploy time |
| Signer (fresh, different) | nothing — signs vouchers | `server/.env` only, never client |
| Player | PlayerPass, payout tokens | player's own wallet |
| Main wallet | — not involved — | — |
