import { describe, it, expect } from "vitest";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { signVoucher, verifyVoucher, type JobPayoutVoucher } from "../src/pay/voucher.js";

// Throwaway key generated in-test — never a real key.
const signerKey = generatePrivateKey();
const signer = privateKeyToAccount(signerKey).address;
const GATEWAY = "0x000000000000000000000000000000000000dEaD" as const;
const CHAIN = 84532;
const base: JobPayoutVoucher = {
  player: "0x1111111111111111111111111111111111111111",
  jobId: "lumbermill", shiftId: "shift-test-1",
  amount: 145_000_000n, token: "0x2222222222222222222222222222222222222222",
  nonce: 1n, deadline: BigInt(Math.floor(Date.now() / 1000) + 3600),
};

describe("JobPayoutVoucher EIP-712", () => {
  it("sign + verify round-trip", async () => {
    const sig = await signVoucher(base, signerKey, CHAIN, GATEWAY);
    expect(await verifyVoucher(base, sig, signer, CHAIN, GATEWAY)).toBe(true);
  });
  it("tampered amount fails", async () => {
    const sig = await signVoucher(base, signerKey, CHAIN, GATEWAY);
    expect(await verifyVoucher({ ...base, amount: base.amount * 2n }, sig, signer, CHAIN, GATEWAY)).toBe(false);
  });
  it("expired voucher fails", async () => {
    const expired = { ...base, deadline: BigInt(Math.floor(Date.now() / 1000) - 10) };
    const sig = await signVoucher(expired, signerKey, CHAIN, GATEWAY);
    expect(await verifyVoucher(expired, sig, signer, CHAIN, GATEWAY)).toBe(false);
  });
  it("wrong chain / gateway fails (domain binding)", async () => {
    const sig = await signVoucher(base, signerKey, CHAIN, GATEWAY);
    expect(await verifyVoucher(base, sig, signer, 8453, GATEWAY)).toBe(false);
  });
});
