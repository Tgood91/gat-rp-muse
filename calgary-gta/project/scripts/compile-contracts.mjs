#!/usr/bin/env node
// Calgary GTA — compile contracts/*.sol -> contracts/artifacts/<Name>.json
// (abi + bytecode) so deploy-sepolia.mjs never drifts from source.
// Re-run after ANY contract edit:  node scripts/compile-contracts.mjs
//
// solc resolution (first hit wins):
//   1. $SOLC_PATH — path to an installed `solc` npm package dir or its index
//   2. `solc` resolvable from the project root or server/ (node_modules)
// If neither works this script exits with install instructions. It never
// downloads anything itself.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const CONTRACTS = ["PayoutToken", "WorldPaymentGateway", "PlayerPass"];
const OPTIMIZER_RUNS = 200;
// shanghai, not solc 0.8.26's cancun default: runs on Base Sepolia and on
// local EVMs (ganache) that predate cancun, so the deploy pack stays
// locally provable. Revisit before any mainnet/audit phase.
const EVM_VERSION = "shanghai";

async function loadSolc() {
  const candidates = [];
  if (process.env.SOLC_PATH) candidates.push(process.env.SOLC_PATH);
  for (const dir of [root, join(root, "server")]) {
    try {
      candidates.push(createRequire(join(dir, "package.json")).resolve("solc"));
    } catch { /* not installed there — try next */ }
  }
  for (const c of candidates) {
    // SOLC_PATH may be a package dir; resolve its entry point if so.
    let entry = c;
    try { entry = createRequire(join(c, "package.json")).resolve(c); } catch { /* c may already be a file */ }
    try {
      const mod = await import(pathToFileURL(entry).href);
      const solc = mod.default ?? mod;
      if (solc && typeof solc.compile === "function") return solc;
    } catch { /* fall through to the clear error below */ }
  }
  console.error([
    "Refusing: could not load the `solc` npm package (need 0.8.26).",
    "Fix one of:",
    "  npm install --save-dev solc@0.8.26        (from the project root), or",
    "  SOLC_PATH=/path/to/node_modules/solc node scripts/compile-contracts.mjs",
    "Artifacts already in contracts/artifacts/ are untouched.",
  ].join("\n"));
  process.exit(1);
}

const solc = await loadSolc();
const version = solc.version();
if (!version.startsWith("0.8.26")) {
  console.error(`Refusing: solc ${version} loaded, but artifacts are pinned to 0.8.26.`);
  console.error("Install solc@0.8.26 or point SOLC_PATH at a 0.8.26 install.");
  process.exit(1);
}

const sources = {};
for (const name of CONTRACTS) {
  sources[`${name}.sol`] = { content: readFileSync(join(root, "contracts", `${name}.sol`), "utf8") };
}

const output = JSON.parse(solc.compile(JSON.stringify({
  language: "Solidity",
  sources,
  settings: {
    optimizer: { enabled: true, runs: OPTIMIZER_RUNS },
    evmVersion: EVM_VERSION,
    outputSelection: { "*": { "*": ["abi", "evm.bytecode.object", "evm.deployedBytecode.object"] } },
  },
})));

const errors = (output.errors ?? []).filter((e) => e.severity === "error");
for (const e of output.errors ?? []) console.error(e.formattedMessage.trim());
if (errors.length) { console.error("Compile failed — no artifacts written."); process.exit(1); }

mkdirSync(join(root, "contracts", "artifacts"), { recursive: true });
for (const name of CONTRACTS) {
  const c = output.contracts[`${name}.sol`][name];
  const artifact = {
    contractName: name,
    source: `contracts/${name}.sol`,
    compiler: { solc: version, optimizerRuns: OPTIMIZER_RUNS, evmVersion: EVM_VERSION },
    abi: c.abi,
    bytecode: `0x${c.evm.bytecode.object}`,
    deployedBytecode: `0x${c.evm.deployedBytecode.object}`,
  };
  const file = join(root, "contracts", "artifacts", `${name}.json`);
  writeFileSync(file, `${JSON.stringify(artifact, null, 2)}\n`);
  console.log(`✓ contracts/artifacts/${name}.json  creation ${(artifact.bytecode.length - 2) / 2} B, deployed ${(artifact.deployedBytecode.length - 2) / 2} B`);
}
console.log(`Compiled with solc ${version}, optimizer ${OPTIMIZER_RUNS} runs, evm ${EVM_VERSION}.`);
