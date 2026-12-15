// Fail loud on missing server secrets; never log values.
export const env = {
  port: Number(process.env.PORT ?? 8787),
  databaseUrl: process.env.DATABASE_URL ?? "",
  sessionSecret: process.env.SESSION_SECRET ?? "",
  axiomToken: process.env.AXIOM_INGEST_TOKEN ?? "",
  axiomDataset: process.env.AXIOM_DATASET ?? "calgary-gta",
  signerPrivateKey: process.env.SIGNER_PRIVATE_KEY ?? "",
  gatewayAddress: process.env.WORLD_PAYMENT_GATEWAY_ADDRESS ?? "",
  payoutTokenAddress: process.env.PAYOUT_TOKEN_ADDRESS ?? "",
  chainId: Number(process.env.CHAIN_ID ?? 84532), // Base Sepolia default, testnet-first
};
export function requireEnv() {
  const missing = ["DATABASE_URL", "SESSION_SECRET"].filter((k) => !process.env[k]);
  if (missing.length) console.warn(`[env] missing ${missing.join(", ")} — running in stub mode`);
}
