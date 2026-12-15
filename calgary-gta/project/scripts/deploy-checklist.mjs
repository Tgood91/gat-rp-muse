// DRY-RUN ONLY. Prints the checklist, deploys nothing.
// Boundary: no hosting/domain/public release until Tanaz says so.
const steps = [
  "Tanaz lifts the inside-Muse boundary (explicit yes)",
  "Pick host: Render / Railway / Fly (~$5-25/mo) + Postgres",
  "Domain: calgary403.win/.trade ($4.18, renews $5.18) or calgarygta.ca — NOT .us (US nexus)",
  "Axiom: create calgary-gta dataset + ingest-only scoped token (never the PAT, never in client)",
  "Server env set on host (DATABASE_URL, SESSION_SECRET, AXIOM_INGEST_TOKEN, RPC URLs)",
  "Rotate any chat-pasted keys (Axiom PAT 2026-12-14)",
  "Trademark/name check on 'GTA' before public launch",
  "Smoke: session_start lands in Axiom, verification segment persists, coverage loads",
];
steps.forEach((s, i) => console.log(`${i + 1}. [ ] ${s}`));
console.log("\nDry run — nothing deployed.");
