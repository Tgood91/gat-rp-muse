#!/usr/bin/env node
// Validate a Copy-Verified-JSON export and print normalized JSON (default)
// or a compact summary (--summary). No DB writes yet: upsert into Postgres
// street_log is a TODO once the DB is wired (DATABASE_URL in server/.env).
// Usage:
//   node scripts/import-verification.mjs <verification.json>
//   node scripts/import-verification.mjs <verification.json> --summary
import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
const summary = args.includes("--summary");
const file = args.find((a) => !a.startsWith("--"));
if (!file) {
  console.error("usage: import-verification.mjs <file.json> [--summary]");
  process.exit(1);
}

const errors = [];
const warnings = [];
let data;
try {
  data = JSON.parse(readFileSync(file, "utf8"));
} catch (e) {
  console.error(`ERROR: cannot read/parse ${file}: ${e.message}`);
  process.exit(1);
}

// --- structure validation (hard errors) ---
if (typeof data !== "object" || data === null || Array.isArray(data))
  errors.push("top level must be a JSON object");
if (!data.generatedAt || Number.isNaN(Date.parse(data.generatedAt)))
  errors.push("generatedAt missing or not a valid date");
const area = data.area ?? null;
if (!area) warnings.push("area missing (older export format?)");
const roads = data.roads ?? data.streetLog;
if (!Array.isArray(roads) || roads.length === 0)
  errors.push("roads[] missing or empty");

const num = (v) => typeof v === "number" && Number.isFinite(v);
const rows = [];
if (Array.isArray(roads)) {
  roads.forEach((r, i) => {
    const at = `roads[${i}]${r?.name ? ` (${r.name})` : ""}`;
    if (typeof r?.name !== "string" || !r.name) errors.push(`${at}: name missing`);
    if (typeof r?.type !== "string" || !r.type) errors.push(`${at}: type missing`);
    if (typeof r?.alley !== "boolean") errors.push(`${at}: alley must be boolean`);
    for (const k of ["bestDistanceM", "totalDistanceM", "drives"])
      if (!num(r?.[k])) errors.push(`${at}: ${k} must be a number`);
    if (typeof r?.verified !== "boolean") errors.push(`${at}: verified must be boolean`);
    if (errors.length) return;
    // rule check: VERIFIED at 50m+ in one drive
    const expect = r.bestDistanceM >= 50;
    if (r.verified !== expect)
      warnings.push(`${at}: verified=${r.verified} but bestDistanceM=${r.bestDistanceM} (rule: >=50)`);
    if (r.totalDistanceM < r.bestDistanceM)
      warnings.push(`${at}: totalDistanceM ${r.totalDistanceM} < bestDistanceM ${r.bestDistanceM}`);
    rows.push(r);
  });
}

// duplicates (same city+name; name alone if no city field)
const seen = new Map();
for (const r of rows) {
  const key = `${r.city ?? area ?? ""}|${r.name}`;
  if (seen.has(key)) warnings.push(`duplicate road: ${key.replace("|", " / ")}`);
  seen.set(key, (seen.get(key) ?? 0) + 1);
}

// --- counts from actual rows ---
const isBridge = (r) => r.type === "bridge";
const bucket = (pred) => {
  const rs = rows.filter(pred);
  return { verified: rs.filter((r) => r.verified).length, total: rs.length };
};
const counts = {
  streets: bucket((r) => !r.alley && !isBridge(r)),
  bridges: bucket(isBridge),
  alleys: bucket((r) => r.alley),
};
const totalDrivenM = data.coverage?.totalDrivenM ?? data.totalDrivenM ?? null;
if (!num(totalDrivenM)) warnings.push("totalDrivenM missing");
const rowTotalM = rows.reduce((s, r) => s + r.totalDistanceM, 0);
if (num(totalDrivenM) && totalDrivenM < rowTotalM)
  warnings.push(`totalDrivenM ${totalDrivenM} < sum of road totalDistanceM ${rowTotalM}`);

// coverage block vs actual rows
if (data.coverage) {
  for (const k of ["streets", "bridges", "alleys"]) {
    const c = data.coverage[k];
    if (!c) continue;
    // coverage totals include never-entered roads, so total >= rows is OK;
    // verified must match rows exactly.
    if (c.verified !== counts[k].verified)
      warnings.push(`coverage.${k}.verified=${c.verified} but rows show ${counts[k].verified}`);
    if (c.total < counts[k].total)
      warnings.push(`coverage.${k}.total=${c.total} < rows present ${counts[k].total}`);
  }
} else {
  warnings.push("coverage block missing (older export format?); counts derived from rows");
}

for (const w of warnings) console.error(`WARN: ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`ERROR: ${e}`);
  process.exit(1);
}

const unverified = rows.filter((r) => !r.verified);

if (summary) {
  const km = num(totalDrivenM) ? (totalDrivenM / 1000).toFixed(2) : "?";
  console.log(`area: ${area ?? "(missing)"}  generatedAt: ${data.generatedAt}`);
  for (const k of ["streets", "bridges", "alleys"]) {
    const c = data.coverage?.[k];
    const denom = c ? c.total : counts[k].total;
    console.log(`${k}: ${counts[k].verified}/${denom} verified`);
  }
  console.log(`roads in file: ${rows.length}, verified: ${rows.length - unverified.length}`);
  console.log(`totalDriven: ${totalDrivenM} m (${km} km)`);
  console.log(`unverified (${unverified.length}):`);
  for (const r of unverified.sort((a, b) => a.name.localeCompare(b.name)))
    console.log(`  - ${r.name} (best ${r.bestDistanceM}m)`);
  console.log(`warnings: ${warnings.length}`);
} else {
  // normalized: stable key order, roads sorted by name, numbers as numbers
  const normRoad = (r) => {
    const out = {};
    for (const k of Object.keys(r).sort()) out[k] = r[k];
    return out;
  };
  const normalized = {
    generatedAt: data.generatedAt,
    area,
    ...(data.rule ? { rule: data.rule } : {}),
    coverage: data.coverage ?? { ...counts, totalDrivenM },
    roads: [...rows].sort((a, b) => a.name.localeCompare(b.name)).map(normRoad),
    ...(Array.isArray(data.drives) ? { drives: data.drives } : {}),
  };
  console.log(JSON.stringify(normalized, null, 2));
}
