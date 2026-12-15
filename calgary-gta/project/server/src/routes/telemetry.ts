import { Router } from "express";
import { TELEMETRY_EVENTS } from "@calgary-gta/shared";
import { env } from "../env.js";
// Telemetry proxy -> Axiom. Spec: proactivity/calgary-gta-axiom-telemetry-plan.md
// Allowlist events+fields, cap 50 events/64KB, rate-limit per IP/session,
// forward with scoped ingest-only token. Token NEVER reaches the client.
export const telemetryRouter = Router();
const ALLOWED_FIELDS = new Set(["event","session_id","build","city","device","referrer_host",
  "vehicle","distance_km","duration_s","road_id","road_name","kind","coverage_pct",
  "job_id","payout","message","where","fps_avg","fps_min"]);
const hits = new Map<string, { n: number; reset: number }>();
function rateLimited(key: string) {
  const now = Date.now(); const h = hits.get(key);
  if (!h || now > h.reset) { hits.set(key, { n: 1, reset: now + 60_000 }); return false; }
  return ++h.n > 120; // 120 batches/min/IP
}
telemetryRouter.post("/", async (req, res) => {
  if (rateLimited(req.ip ?? "?")) return res.status(429).json({ error: "rate limited" });
  const events = Array.isArray(req.body?.events) ? req.body.events : [];
  if (events.length > 50 || JSON.stringify(req.body).length > 65_536)
    return res.status(413).json({ error: "batch too large" });
  const clean = events
    .filter((e: any) => TELEMETRY_EVENTS.includes(e?.event))
    .map((e: any) => Object.fromEntries(Object.entries(e).filter(([k]) => ALLOWED_FIELDS.has(k))));
  if (!env.axiomToken) return res.json({ ok: true, forwarded: 0, note: "AXIOM_INGEST_TOKEN unset — dropped" });
  try {
    const r = await fetch(`https://api.axiom.co/v1/ingest/${env.axiomDataset}`, {
      method: "POST",
      headers: { authorization: `Bearer ${env.axiomToken}`, "content-type": "application/json" },
      body: JSON.stringify(clean),
    });
    res.json({ ok: r.ok, forwarded: clean.length });
  } catch { res.json({ ok: false, forwarded: 0 }); } // telemetry never breaks the game
});
