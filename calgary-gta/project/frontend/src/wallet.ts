// Calgary GTA wallet stub — Base Sepolia (84532) testnet first.
// Rule: every wallet option sits behind ONE Connect button/dialog.
// EIP-6963 discovery lists installed wallets inside that single dialog;
// this stub covers the injected-provider path + chain switch + claim call.
// No keys/secrets ever in the client. Signer key is server-only.

export const BASE_SEPOLIA = {
  chainId: "0x14a34", // 84532
  chainName: "Base Sepolia",
  nativeCurrency: { name: "Sepolia Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: ["https://sepolia.base.org"],
  blockExplorerUrls: ["https://sepolia.basescan.org"],
} as const;

type Eip1193 = { request: (a: { method: string; params?: unknown }) => Promise<unknown> };
const provider = (): Eip1193 => {
  const p = (globalThis as { ethereum?: Eip1193 }).ethereum;
  if (!p) throw new Error("No wallet found — install one, then tap Connect.");
  return p;
};

/** Single entry point behind the one Connect button. */
export async function connectWallet(): Promise<string> {
  const p = provider();
  const accounts = (await p.request({ method: "eth_requestAccounts" })) as string[];
  await ensureBaseSepolia(p);
  return accounts[0];
}

export async function ensureBaseSepolia(p: Eip1193 = provider()): Promise<void> {
  const current = (await p.request({ method: "eth_chainId" })) as string;
  if (current.toLowerCase() === BASE_SEPOLIA.chainId) return;
  try {
    await p.request({ method: "wallet_switchEthereumChain", params: [{ chainId: BASE_SEPOLIA.chainId }] });
  } catch (e) {
    if ((e as { code?: number }).code === 4902) {
      await p.request({ method: "wallet_addEthereumChain", params: [BASE_SEPOLIA] });
    } else throw e;
  }
}

export interface JobPayoutVoucher {
  player: string; jobId: string; shiftId: string;
  amount: string; token: string; nonce: string; deadline: string;
}

/** Fetch a server-signed voucher, then claim on WorldPaymentGateway. */
export async function claimJobPayout(shiftId: string, player: string, gateway: string): Promise<string> {
  const r = await fetch("/api/pay/job-claim", {
    method: "POST", credentials: "include",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ shiftId, player }), // amount is derived server-side, never sent
  });
  if (!r.ok) throw new Error(`job-claim ${r.status}`);
  const { voucher, signature } = (await r.json()) as { voucher: JobPayoutVoucher; signature: string };
  // TODO(Phase 1): encode claimJobPayout(voucher, signature) with viem/wagmi
  // and send via provider; show gas/fee plainly in UI before confirming.
  void gateway; void voucher; void signature;
  throw new Error("claim encoding TODO — voucher fetched OK, wire viem in Phase 1");
}
