import { Router } from "express";
// Street verification segments from client. TODO: sanity-check distance/speed
// server-side (client reportShot-style trust was a known Lua-port quirk — don't repeat).
export const verificationRouter = Router();
verificationRouter.post("/segment", (req, res) => {
  const { roadId, bestM } = req.body ?? {};
  if (typeof roadId !== "string" || typeof bestM !== "number")
    return res.status(400).json({ error: "roadId + bestM required" });
  // TODO: upsert street_log, verified = bestM >= 50
  res.json({ ok: true, verified: bestM >= 50 });
});
verificationRouter.get("/coverage", (_req, res) => res.json({ todo: "coverage per city" }));
