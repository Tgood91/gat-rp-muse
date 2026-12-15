import { Router } from "express";
import { isAddress, type Address, type Hex } from "viem";
import { env } from "../env.js";
import { signVoucher, voucherToJson, type JobPayoutVoucher } from "../pay/voucher.js";

// POST /api/pay/job-claim — completes a job shift, returns signed EIP-712
// JobPayoutVoucher for WorldPaymentGateway.claimJobPayout().
// Client sends ONLY { shiftId, player } — amount is derived from the server
// shift record, never trusted from the client.
export const payRouter = Router();

// TODO: replace in-memory stores with Postgres (shifts, claimed_shifts, nonces).
// Shift records are created by the jobs system when a shift completes;
// payoutAmount is computed server-side from job rules (e.g. lumbermill $145/log).
export interface ShiftRecord { shiftId: string; playerId: string; jobId: string; payoutAmount: bigint; completed: boolean }
export const shiftStore = new Map<string, ShiftRecord>();
const claimedShifts = new Set<string>();          // replay: one voucher per shift
const playerNonces = new Map<string, bigint>();   // replay: monotonic per player

const hits = new Map<string, { n: number; reset: number }>();
function rateLimited(key: string) {
  const now = Date.now(); const h = hits.get(key);
  if (!h || now > h.reset) { hits.set(key, { n: 1, reset: now + 60_000 }); return false; }
  return ++h.n > 10; // 10 claims/min/IP
}

payRouter.post("/job-claim", async (req, res) => {
  if (rateLimited(req.ip ?? "?")) return res.status(429).json({ error: "rate limited" });
  // TODO auth: session cookie (see routes/auth.ts) -> playerId; stub until wired.
  const playerId = (req as any).playerId as string | undefined;
  const { shiftId, player } = req.body ?? {};
  if (typeof shiftId !== "string" || !isAddress(player ?? ""))
    return res.status(400).json({ error: "shiftId + player address required" });
  if (!env.signerPrivateKey || !env.gatewayAddress || !env.payoutTokenAddress)
    return res.status(503).json({ error: "payout signer/gateway/token not configured (server/.env)" });

  const shift = shiftStore.get(shiftId);
  if (!shift || !shift.completed) return res.status(404).json({ error: "completed shift not found" });
  if (playerId && shift.playerId !== playerId) return res.status(403).json({ error: "shift belongs to another player" });
  if (claimedShifts.has(shiftId)) return res.status(409).json({ error: "shift already claimed" });

  const nonce = (playerNonces.get(player) ?? 0n) + 1n;
  const voucher: JobPayoutVoucher = {
    player: player as Address,
    jobId: shift.jobId,
    shiftId,
    amount: shift.payoutAmount, // server-derived, client amount ignored
    token: env.payoutTokenAddress as Address,
    nonce,
    deadline: BigInt(Math.floor(Date.now() / 1000) + 3600), // ~1h expiry
  };
  const signature = await signVoucher(voucher, env.signerPrivateKey as Hex, env.chainId, env.gatewayAddress as Address);
  claimedShifts.add(shiftId);          // mark only after successful signing
  playerNonces.set(player, nonce);
  res.json({ voucher: voucherToJson(voucher), signature });
});
