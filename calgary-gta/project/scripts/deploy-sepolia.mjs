#!/usr/bin/env node
// Calgary GTA — Base Sepolia (84532) deploy pack.
// DRY-RUN BY DEFAULT: prints order/args/env/artifacts and broadcasts nothing.
// Broadcast only with explicit --broadcast AND env present. Deploy is Tanaz's tap.
//
//   node scripts/deploy-sepolia.mjs              # dry-run, no network
//   DEPLOYER_PRIVATE_KEY=… SIGNER_ADDRESS=0x… \
//     node scripts/deploy-sepolia.mjs --broadcast
//
// Env (names only here, never embed keys):
//   DEPLOYER_PRIVATE_KEY  fresh dedicated deployer wallet (NEVER main/exposed)
//   SIGNER_ADDRESS        fresh dedicated voucher signer address (key stays in server/.env)
//   BASE_SEPOLIA_RPC_URL  optional, defaults to public RPC
//
// Broadcast guards (ALL refuse before any transaction is sent):
//   RPC chainId must be 84532 · signer valid, != deployer, != main wallet ·
//   deployer != main wallet · deployer balance > 0 · artifacts present ·
//   no existing deployments/base-sepolia.json (pass --force to redeploy).
// After deploy it verifies on-chain: code exists at all 3 addresses,
// gateway.signer() == SIGNER_ADDRESS, token.balanceOf(gateway) == minted.
import { readFileSync, existsSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const CHAIN_ID = 84532; // Base Sepolia — chain guard refuses anything else
const RPC = process.env.BASE_SEPOLIA_RPC_URL ?? "https://sepolia.base.org";
const MAIN_WALLET = "0xba397faae1d5fe10c0356f2e585bef34577ab111"; // must never deploy/sign here
const MINT_AMOUNT = 1_000_000_000000n; // 1,000,000 CGTAT at 6 decimals
const broadcast = process.argv.includes("--broadcast");
const force = process.argv.includes("--force");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const deploymentsFile = join(root, "deployments", "base-sepolia.json");

const PLAN = [
  { name: "PayoutToken", args: [], note: "test payout token (CGTAT, 6dp), owner = deployer" },
  { name: "WorldPaymentGateway", args: ["$SIGNER_ADDRESS"], note: "EIP-712 voucher claims; signer = dedicated server wallet" },
  { name: "PlayerPass", args: [], note: "soulbound ERC-721 pass, one per wallet" },
  { name: "PayoutToken.mint(gateway, 1_000_000_000000)", args: [], note: "fund gateway with 1,000,000 test CGTAT" },
];

function loadArtifact(name) {
  const file = join(root, "contracts", "artifacts", `${name}.json`);
  if (!existsSync(file)) return null;
  try {
    const a = JSON.parse(readFileSync(file, "utf8"));
    if (!Array.isArray(a.abi) || typeof a.bytecode !== "string" || !a.bytecode.startsWith("0x")) return null;
    return a;
  } catch { return null; }
}

console.log(`Calgary GTA deploy — Base Sepolia chainId ${CHAIN_ID}, RPC ${RPC}`);
console.log(broadcast ? "MODE: BROADCAST" : "MODE: dry-run (pass --broadcast to deploy)");
console.log("\nDeploy order:");
PLAN.forEach((s, i) => console.log(`  ${i + 1}. ${s.name}(${s.args.join(", ")}) — ${s.note}`));
console.log("\nEnv needed: DEPLOYER_PRIVATE_KEY (fresh dedicated, never main/exposed), SIGNER_ADDRESS, BASE_SEPOLIA_RPC_URL (optional)");
console.log("After deploy set server/.env: SIGNER_PRIVATE_KEY, WORLD_PAYMENT_GATEWAY_ADDRESS, PAYOUT_TOKEN_ADDRESS, CHAIN_ID=84532");

const artifacts = {};
let artifactsOk = true;
for (const s of PLAN.slice(0, 3)) {
  const a = loadArtifact(s.name);
  artifacts[s.name] = a;
  if (!a) artifactsOk = false;
  console.log(a
    ? `  ✓ contracts/artifacts/${s.name}.json (creation bytecode ${(a.bytecode.length - 2) / 2} B, solc ${a.compiler?.solc ?? "?"})`
    : `  ✗ MISSING contracts/artifacts/${s.name}.json — run: node scripts/compile-contracts.mjs`);
}
if (existsSync(deploymentsFile)) {
  console.log(`  ⚠ deployments/base-sepolia.json already exists — broadcast refuses without --force.`);
}

if (!broadcast) { console.log("\nDry-run only — nothing broadcast, no network touched."); process.exit(0); }

// --- broadcast path (Tanaz runs this himself) ---
function refuse(msg) { console.error(`Refusing: ${msg}`); process.exit(1); }

if (!artifactsOk) refuse("compiled artifacts missing/invalid — run node scripts/compile-contracts.mjs first.");
if (existsSync(deploymentsFile) && !force) {
  refuse("deployments/base-sepolia.json already exists (already deployed?). Rename/delete it or pass --force to redeploy.");
}

const { DEPLOYER_PRIVATE_KEY, SIGNER_ADDRESS } = process.env;
if (!DEPLOYER_PRIVATE_KEY || !SIGNER_ADDRESS) {
  refuse("DEPLOYER_PRIVATE_KEY and SIGNER_ADDRESS must be set in env.");
}

// Resolve viem from the project root first, then server/ (its declared
// dependency), so this works after a plain workspace `npm install`.
async function loadViem() {
  for (const dir of [root, join(root, "server")]) {
    try {
      const req = createRequire(join(dir, "package.json"));
      const viem = await import(pathToFileURL(req.resolve("viem")).href);
      const accounts = await import(pathToFileURL(req.resolve("viem/accounts")).href);
      return { ...viem, ...accounts };
    } catch { /* try next location */ }
  }
  refuse("viem not found at project root or in server/. Run `npm install` at the project root (workspaces install server's viem), then retry.");
}
const { createPublicClient, createWalletClient, http, isAddress, getAddress, formatEther, privateKeyToAccount } = await loadViem();

if (!isAddress(SIGNER_ADDRESS)) refuse(`SIGNER_ADDRESS is not a valid address: ${SIGNER_ADDRESS}`);
const signer = getAddress(SIGNER_ADDRESS);
if (signer.toLowerCase() === MAIN_WALLET) refuse("SIGNER_ADDRESS is the main wallet — signer must be a fresh dedicated wallet.");

const pk = DEPLOYER_PRIVATE_KEY.startsWith("0x") ? DEPLOYER_PRIVATE_KEY : `0x${DEPLOYER_PRIVATE_KEY}`;
if (!/^0x[0-9a-fA-F]{64}$/.test(pk)) refuse("DEPLOYER_PRIVATE_KEY is not a 32-byte hex private key.");
let deployer;
try { deployer = privateKeyToAccount(pk); } catch { refuse("DEPLOYER_PRIVATE_KEY could not be parsed as a private key."); }
if (deployer.address.toLowerCase() === MAIN_WALLET) refuse("deployer is the main wallet — use a fresh dedicated deployer wallet.");
if (signer.toLowerCase() === deployer.address.toLowerCase()) refuse("SIGNER_ADDRESS equals the deployer — signer and deployer must be separate wallets.");

const chain = {
  id: CHAIN_ID,
  name: "Base Sepolia",
  nativeCurrency: { name: "Sepolia Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: { default: { http: [RPC] } },
};
const pub = createPublicClient({ chain, transport: http(RPC) });
const wallet = createWalletClient({ account: deployer, chain, transport: http(RPC) });

let chainId;
try { chainId = await pub.getChainId(); }
catch (e) { refuse(`could not reach RPC ${RPC} (${e.shortMessage ?? e.message}).`); }
if (chainId !== CHAIN_ID) refuse(`RPC chainId ${chainId} !== ${CHAIN_ID} (Base Sepolia). Wrong network — nothing sent.`);

const balance = await pub.getBalance({ address: deployer.address });
console.log(`\nDeployer ${deployer.address} — balance ${formatEther(balance)} ETH on chain ${chainId}`);
console.log(`Signer   ${signer} (needs no funds; signs vouchers off-chain)`);
if (balance === 0n) refuse("deployer balance is 0 — fund the fresh deployer with Base Sepolia ETH (faucets in ONCHAIN-PLAN.md) first.");

// All guards passed — from here transactions are sent.
async function deploy(name, args) {
  const a = artifacts[name];
  const hash = await wallet.deployContract({ abi: a.abi, bytecode: a.bytecode, args });
  console.log(`  ${name} tx ${hash} — waiting for receipt…`);
  const receipt = await pub.waitForTransactionReceipt({ hash });
  if (receipt.status !== "success" || !receipt.contractAddress) {
    console.error(`FAILED: ${name} deploy tx ${hash} status=${receipt.status}. Stopping; no deployment file written.`);
    process.exit(1);
  }
  console.log(`  ✓ ${name} at ${receipt.contractAddress} (block ${receipt.blockNumber})`);
  return { address: receipt.contractAddress, txHash: hash };
}

console.log("\nDeploying…");
const token = await deploy("PayoutToken", []);
const gateway = await deploy("WorldPaymentGateway", [signer]);
const pass = await deploy("PlayerPass", []);

const mintHash = await wallet.writeContract({
  address: token.address, abi: artifacts.PayoutToken.abi,
  functionName: "mint", args: [gateway.address, MINT_AMOUNT],
});
console.log(`  mint 1,000,000 CGTAT -> gateway, tx ${mintHash} — waiting…`);
const mintReceipt = await pub.waitForTransactionReceipt({ hash: mintHash });
if (mintReceipt.status !== "success") {
  console.error(`FAILED: mint tx ${mintHash} reverted. Contracts are deployed (see above) but gateway is unfunded; no deployment file written.`);
  process.exit(1);
}
console.log("  ✓ mint confirmed");

// Verify on-chain before recording anything.
console.log("\nVerifying…");
for (const [name, addr] of [["PayoutToken", token.address], ["WorldPaymentGateway", gateway.address], ["PlayerPass", pass.address]]) {
  const code = await pub.getCode({ address: addr });
  if (!code || code === "0x") { console.error(`FAILED: no code at ${name} ${addr}.`); process.exit(1); }
  console.log(`  ✓ ${name} code present (${(code.length - 2) / 2} B)`);
}
const onChainSigner = await pub.readContract({
  address: gateway.address, abi: artifacts.WorldPaymentGateway.abi, functionName: "signer",
});
if (onChainSigner.toLowerCase() !== signer.toLowerCase()) {
  console.error(`FAILED: gateway.signer()=${onChainSigner} !== SIGNER_ADDRESS=${signer}.`);
  process.exit(1);
}
console.log(`  ✓ gateway.signer() == ${signer}`);
const gatewayBalance = await pub.readContract({
  address: token.address, abi: artifacts.PayoutToken.abi, functionName: "balanceOf", args: [gateway.address],
});
if (gatewayBalance !== MINT_AMOUNT) {
  console.error(`FAILED: token.balanceOf(gateway)=${gatewayBalance} !== minted ${MINT_AMOUNT}.`);
  process.exit(1);
}
console.log(`  ✓ token.balanceOf(gateway) == ${MINT_AMOUNT} (1,000,000 CGTAT)`);

const record = {
  chainId: CHAIN_ID,
  deployedAt: new Date().toISOString(),
  deployer: deployer.address,
  signer,
  contracts: {
    PayoutToken: token.address,
    WorldPaymentGateway: gateway.address,
    PlayerPass: pass.address,
  },
  transactions: {
    PayoutToken: token.txHash,
    WorldPaymentGateway: gateway.txHash,
    PlayerPass: pass.txHash,
    mintToGateway: mintHash,
  },
  mint: { amount: MINT_AMOUNT.toString(), display: "1,000,000 CGTAT (6dp)" },
};
mkdirSync(join(root, "deployments"), { recursive: true });
writeFileSync(deploymentsFile, `${JSON.stringify(record, null, 2)}\n`);
console.log(`\n✓ Wrote deployments/base-sepolia.json (addresses + tx hashes only, no keys).`);
console.log("\nSet these in server/.env (signer key is yours to paste — never printed here):");
console.log("SIGNER_PRIVATE_KEY=<fresh signer wallet key — from your own records>");
console.log(`WORLD_PAYMENT_GATEWAY_ADDRESS=${gateway.address}`);
console.log(`PAYOUT_TOKEN_ADDRESS=${token.address}`);
console.log(`CHAIN_ID=${CHAIN_ID}`);
console.log(`# PlayerPass (not read by server yet): ${pass.address}`);
