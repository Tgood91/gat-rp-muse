// EIP-712 JobPayoutVoucher signing for WorldPaymentGateway.claimJobPayout().
// NO canonical voucher/contract existed in the workspace (searched 2026-12-14):
// EVERY field below is INVENTED for Tanaz's veto — see contracts/WorldPaymentGateway.sol.
import { privateKeyToAccount } from "viem/accounts";
import { verifyTypedData, type Address, type Hex } from "viem";

export interface JobPayoutVoucher {
  player: Address;      // INVENTED: payout recipient wallet
  jobId: string;        // INVENTED: e.g. "lumbermill" (string, hashed by EIP-712)
  shiftId: string;      // INVENTED: server shift record id, single-claim key
  amount: bigint;       // INVENTED: token smallest unit, derived server-side
  token: Address;       // INVENTED: payout ERC-20
  nonce: bigint;        // INVENTED: per-player replay nonce
  deadline: bigint;     // INVENTED: unix seconds expiry (~1h)
}

export const VOUCHER_TYPES = {
  JobPayoutVoucher: [
    { name: "player", type: "address" },
    { name: "jobId", type: "string" },
    { name: "shiftId", type: "string" },
    { name: "amount", type: "uint256" },
    { name: "token", type: "address" },
    { name: "nonce", type: "uint256" },
    { name: "deadline", type: "uint256" },
  ],
} as const;

export function voucherDomain(chainId: number, verifyingContract: Address) {
  // INVENTED domain name/version — must match the deployed gateway exactly.
  return { name: "WorldPaymentGateway", version: "1", chainId, verifyingContract } as const;
}

export async function signVoucher(
  voucher: JobPayoutVoucher,
  signerPrivateKey: Hex, // dedicated signer from server/.env ONLY — never main wallet, never client
  chainId: number,
  verifyingContract: Address,
): Promise<Hex> {
  const account = privateKeyToAccount(signerPrivateKey);
  return account.signTypedData({
    domain: voucherDomain(chainId, verifyingContract),
    types: VOUCHER_TYPES,
    primaryType: "JobPayoutVoucher",
    message: voucher,
  });
}

export async function verifyVoucher(
  voucher: JobPayoutVoucher,
  signature: Hex,
  signerAddress: Address,
  chainId: number,
  verifyingContract: Address,
): Promise<boolean> {
  if (voucher.deadline < BigInt(Math.floor(Date.now() / 1000))) return false; // expired
  return verifyTypedData({
    address: signerAddress,
    domain: voucherDomain(chainId, verifyingContract),
    types: VOUCHER_TYPES,
    primaryType: "JobPayoutVoucher",
    message: voucher,
    signature,
  });
}

// JSON-safe voucher (bigints as strings) for the HTTP response / claim calldata.
export function voucherToJson(v: JobPayoutVoucher) {
  return { ...v, amount: v.amount.toString(), nonce: v.nonce.toString(), deadline: v.deadline.toString() };
}
