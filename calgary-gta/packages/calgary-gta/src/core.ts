// CalgaryGTA — pure core logic. No natives, no exports, no globals:
// state + registries + ports in, result out. Mirrors the Lua handlers,
// including their silent-return vs notify behaviour (noted per function).
import { JOBS, OPERATIONS } from './data.ts';
import type { Firearm, Ports, Registries, ServerState, Vendor } from './types.ts';

export interface Result { ok: boolean; reason?: string }

/** Lua getMaxAmmo: capacity * maxReserveMags (default 3).
 *  QUIRK: comments call this "max reserve" (18x3=54) but the cap is applied
 *  to TOTAL rounds held, so loaded mag is inside the 54, not on top. */
export function getMaxAmmo(cfg: Firearm | null | undefined): number {
  if (!cfg || cfg.capacity <= 0) return 0;
  return cfg.capacity * (cfg.maxReserveMags || 3);
}

export function vendorSells(reg: Registries, vendor: Vendor, itemName: string): boolean {
  for (const entry of vendor.sells ?? []) {
    if (entry === itemName) return true;
    if (entry === 'ammo' && reg.ammo[itemName]) return true; // category key
  }
  return false;
}

export interface ReloadResult extends Result { loaded?: number; current?: number; max?: number }

/** Lua ReloadWeaponFromInventory. Notifies on every failure path except
 *  unknown weapon/ammo/melee, which return silently. */
export function reloadWeapon(
  state: ServerState, reg: Registries, ports: Ports,
  src: number, weaponKey: string, ammoItem: string,
): ReloadResult {
  const cfg = reg.firearms[weaponKey];
  const box = reg.ammo[ammoItem];
  if (!cfg || !box || cfg.capacity <= 0) return { ok: false, reason: 'unknown-or-melee' };

  if (ports.inventory.getItemCount(src, weaponKey) <= 0) {
    ports.notify(src, 'Weapons', `You are not carrying ${cfg.label}.`);
    return { ok: false, reason: 'not-carrying-weapon' };
  }
  if (cfg.ammoType !== ammoItem) {
    ports.notify(src, 'Weapons', `${box.label} does not fit ${cfg.label}.`);
    return { ok: false, reason: 'wrong-ammo' };
  }
  if (ports.inventory.getItemCount(src, ammoItem) <= 0) {
    ports.notify(src, 'Weapons', `You do not have any ${box.label}.`);
    return { ok: false, reason: 'no-ammo-box' };
  }

  state.ammoState[src] ??= {};
  const current = state.ammoState[src][weaponKey] ?? 0;
  const maxAllowed = getMaxAmmo(cfg);
  const roomLeft = maxAllowed - current;
  if (roomLeft <= 0) {
    ports.notify(src, 'Weapons', `${cfg.label} is already at max capacity (${maxAllowed} rounds).`);
    return { ok: false, reason: 'at-max', current, max: maxAllowed };
  }

  const roundsToLoad = Math.min(box.roundsPerBox, roomLeft);
  if (!ports.inventory.removeItem(src, ammoItem, 1)) return { ok: false, reason: 'remove-failed' };

  state.ammoState[src][weaponKey] = current + roundsToLoad;
  ports.setClientAmmo(src, cfg.hash, state.ammoState[src][weaponKey]);
  ports.notify(src, 'Weapons',
    `Loaded +${roundsToLoad} rounds into ${cfg.label} (${state.ammoState[src][weaponKey]}/${maxAllowed}).`);
  return { ok: true, loaded: roundsToLoad, current: state.ammoState[src][weaponKey], max: maxAllowed };
}

/** Lua UseAmmoBoxFromInventory: first carried firearm accepting this box.
 *  NOTE: Lua pairs() order is unspecified; TS insertion order is deterministic
 *  (glock19, machete, blackdraco, mini223) — a deliberate tightening. */
export function useAmmoBox(
  state: ServerState, reg: Registries, ports: Ports, src: number, ammoItem: string,
): ReloadResult {
  for (const [weaponKey, cfg] of Object.entries(reg.firearms)) {
    if (cfg.ammoType === ammoItem && cfg.capacity > 0
        && ports.inventory.getItemCount(src, weaponKey) > 0) {
      return reloadWeapon(state, reg, ports, src, weaponKey, ammoItem);
    }
  }
  ports.notify(src, 'Weapons', 'You are not carrying a compatible firearm for this ammo.');
  return { ok: false, reason: 'no-compatible-firearm' };
}

/** Lua gta:weapons:reportShot. QUIRK: trusts client-reported spent (capped
 *  1..50), no weapon-ownership check — kept for parity, flag for hardening. */
export function reportShot(
  state: ServerState, reg: Registries, src: number, weaponKey: string, spentRaw: unknown,
): Result {
  const cfg = reg.firearms[weaponKey];
  const spent = Math.floor(Number(spentRaw) || 0);
  if (!cfg || cfg.capacity <= 0 || spent <= 0 || spent > 50) return { ok: false, reason: 'invalid' };
  state.ammoState[src] ??= {};
  state.ammoState[src][weaponKey] = Math.max(0, (state.ammoState[src][weaponKey] ?? 0) - spent);
  return { ok: true };
}

/** Lua gta:commerce:buy. Invalid vendor/item/count/price return SILENTLY
 *  (Lua parity). Refunds if AddItem fails after payment. No vendor-distance
 *  check in Lua — kept, flagged in README. */
export function buyFromVendor(
  reg: Registries, ports: Ports, src: number, vendorId: string, itemName: string, countRaw: unknown,
): Result & { totalCost?: number } {
  const vendor = reg.vendors[vendorId];
  if (!vendor || !vendorSells(reg, vendor, itemName)) return { ok: false, reason: 'not-sold' };

  const count = Math.floor(Number(countRaw) || 1);
  if (count <= 0 || count > 50) return { ok: false, reason: 'bad-count' };

  const unitPrice = vendor.prices?.[itemName];
  if (unitPrice == null) return { ok: false, reason: 'no-price' };

  const totalCost = unitPrice * count;
  if (!ports.inventory.canCarry(src, itemName, count)) {
    ports.notify(src, vendor.label, 'Inventory weight limit (30.0 kg) exceeded.');
    return { ok: false, reason: 'too-heavy' };
  }
  if (!ports.economy.removeMoney(src, vendor.account || 'cash', totalCost)) {
    ports.notify(src, vendor.label, `Insufficient ${vendor.account || 'cash'} ($${totalCost} required).`);
    return { ok: false, reason: 'insufficient-funds' };
  }
  if (!ports.inventory.addItem(src, itemName, count)) {
    ports.economy.addMoney(src, vendor.account || 'cash', totalCost); // refund
    return { ok: false, reason: 'add-failed-refunded' };
  }
  ports.notify(src, vendor.label, `Purchased ${count}x ${itemName} for $${totalCost}.`);
  return { ok: true, totalCost };
}

/** Lua gta:jobs:setJob. Unknown job / no player = silent. Whitelisted blocked. */
export function setJob(ports: Ports, src: number, jobId: string): Result {
  const job = JOBS[jobId];
  const player = ports.player.getPlayer(src);
  if (!player || !job) return { ok: false, reason: 'unknown' };
  if (job.whitelisted) {
    ports.notify(src, 'Jobs', `${job.label} requires whitelist approval.`);
    return { ok: false, reason: 'whitelisted' };
  }
  ports.player.setPlayer(src, { job: jobId, jobGrade: 0 });
  ports.notify(src, 'Jobs', `Hired as ${job.label} ($${job.salary}/paycheck).`);
  return { ok: true };
}

export interface OpResult extends Result { payout?: number; cooldownLeftSec?: number; drops?: string[] }

/** Lua gta:ops:complete. RNG + clock injectable for tests.
 *  QUIRKS kept: minPolice is NEVER checked in the Lua; cooldown is stamped
 *  before payout; consumed items are not rolled back on later failure
 *  (there is no later failure path); reward rolls are independent. */
export function completeOp(
  state: ServerState, ports: Ports, src: number, opId: string,
  opts: { nowSec?: number; rng?: () => number } = {},
): OpResult {
  const op = OPERATIONS[opId];
  const player = ports.player.getPlayer(src);
  if (!player || !op) return { ok: false, reason: 'unknown' };

  if (op.requiredJob && player.job !== op.requiredJob) {
    ports.notify(src, 'Ops', 'Wrong job for this operation.');
    return { ok: false, reason: 'wrong-job' };
  }
  if (op.blockedJobs?.[player.job]) {
    ports.notify(src, 'Ops', 'Your job cannot run this operation.');
    return { ok: false, reason: 'blocked-job' };
  }

  const now = opts.nowSec ?? Math.floor(Date.now() / 1000);
  const key = `${opId}:${player.license}`;
  const last = state.opCooldowns[key];
  if (last != null && now - last < op.cooldownSec) {
    const left = op.cooldownSec - (now - last);
    ports.notify(src, 'Ops', `Cooldown active (${left}s left).`);
    return { ok: false, reason: 'cooldown', cooldownLeftSec: left };
  }

  for (const req of op.requiredItems ?? []) {
    if (ports.inventory.getItemCount(src, req.item) < req.count) {
      ports.notify(src, 'Ops', `Missing required item: ${req.item}`);
      return { ok: false, reason: 'missing-item' };
    }
  }
  for (const req of op.requiredItems ?? []) {
    if (req.consume) ports.inventory.removeItem(src, req.item, req.count);
  }

  const rng = opts.rng ?? Math.random;
  state.opCooldowns[key] = now;
  // Lua math.random(min,max) is inclusive integer; rng() in [0,1).
  const reward = op.payout.min + Math.floor(rng() * (op.payout.max - op.payout.min + 1));
  ports.economy.addMoney(src, op.payout.account, reward);
  ports.notify(src, op.label, `Completed! Earned $${reward} (${op.payout.account}).`);

  const drops: string[] = [];
  for (const drop of op.rewardItems ?? []) {
    if (rng() <= drop.chance && ports.inventory.canCarry(src, drop.item, drop.count)) {
      ports.inventory.addItem(src, drop.item, drop.count);
      drops.push(drop.item);
      ports.notify(src, op.label, `Bonus loot: ${drop.count}x ${drop.item}`);
    }
  }
  return { ok: true, payout: reward, drops };
}

/** Lua playerDropped handler. */
export function playerDropped(state: ServerState, src: number): void {
  delete state.ammoState[src];
}
