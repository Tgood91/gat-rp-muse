// Interactive Zone Selection Menu — pure logic.
// Ported from Tanaz's 2026-12-13 16:48 CST Lua paste (described to this port).
// INTEGRATION QUIRK (fixed here): the menu Lua listens for
// 'calgary:zone:interact', but the zones file calls zone.onInteract()
// directly and never triggers that event — as pasted, the menu never opens.
// This port wires E-press -> openSelectionMenu (adapter.ts), preserving the
// option actions. The menu supersedes the vendor first-item-only quirk:
// vendor zones now list every sells item, 'ammo' expanded.
import { JOBS, OPERATIONS } from './data.ts';
import type { InteractionZone, ZoneAction } from './zones.ts';
import type { Registries, Vendor } from './types.ts';

export type MenuAction = ZoneAction | { kind: 'clockOut' };

export interface MenuOption {
  id: string;
  label: string;
  price?: number;
  action: MenuAction;
}

export interface ZoneMenu {
  zoneId: string;
  title: string;
  options: MenuOption[];
}

export interface MenuState {
  open: boolean;
  menu: ZoneMenu | null;
}
export const newMenuState = (): MenuState => ({ open: false, menu: null });

interface ItemDef { label?: string; price?: number; pricePerBox?: number }

/** Item definition lookup across registries (firearm/armour/ammo/vehicle). */
export function itemDef(reg: Registries, itemName: string): ItemDef | undefined {
  return reg.firearms[itemName] ?? reg.armour[itemName] ?? reg.ammo[itemName] ?? reg.vehicles[itemName];
}

/** Vendor menu options: expands the 'ammo' category key to all registered
 *  ammo; label from item def (fallback item key); price fallback chain
 *  vendor.prices[item] -> itemDef.price -> itemDef.pricePerBox. */
export function resolveVendorOptions(vendorId: string, vendor: Vendor, reg: Registries): MenuOption[] {
  const options: MenuOption[] = [];
  for (const entry of vendor.sells ?? []) {
    const items = entry === 'ammo' ? Object.keys(reg.ammo) : [entry];
    for (const itemName of items) {
      const def = itemDef(reg, itemName);
      const price = vendor.prices?.[itemName] ?? def?.price ?? def?.pricePerBox;
      options.push({
        id: `buy:${vendorId}:${itemName}`,
        label: price != null ? `${def?.label ?? itemName} — $${price}` : (def?.label ?? itemName),
        price,
        action: { kind: 'buy', vendorId, itemName },
      });
    }
  }
  return options;
}

/** Menu for a zone: job = take job / clock out; vendor = full options list;
 *  ops = execute operation. */
export function buildZoneMenu(zone: InteractionZone, reg: Registries): ZoneMenu {
  switch (zone.action.kind) {
    case 'setJob': {
      const job = JOBS[zone.action.jobId];
      return {
        zoneId: zone.id, title: zone.label,
        options: [
          { id: `job:${zone.action.jobId}`, label: `Take job: ${job?.label ?? zone.action.jobId} ($${job?.salary ?? 0}/paycheck)`, action: zone.action },
          { id: 'job:clock-out', label: 'Clock out (Unemployed)', action: { kind: 'clockOut' } },
        ],
      };
    }
    case 'buy': {
      const vendor = reg.vendors[zone.action.vendorId];
      return {
        zoneId: zone.id, title: zone.label,
        options: vendor ? resolveVendorOptions(zone.action.vendorId, vendor, reg) : [],
      };
    }
    case 'completeOp': {
      const op = OPERATIONS[zone.action.opId];
      return {
        zoneId: zone.id, title: zone.label,
        options: [{ id: `ops:${zone.action.opId}`, label: `Execute: ${op?.label ?? zone.action.opId}`, action: zone.action }],
      };
    }
  }
}

/** Lua openSelectionMenu: build + open. Returns lines for chat rendering. */
export function openSelectionMenu(state: MenuState, zone: InteractionZone, reg: Registries): string[] {
  state.menu = buildZoneMenu(zone, reg);
  state.open = true;
  return renderMenu(state);
}

export function renderMenu(state: MenuState): string[] {
  if (!state.open || !state.menu) return [];
  const lines = [`== ${state.menu.title} ==`];
  state.menu.options.forEach((opt, i) => lines.push(`${i + 1}. ${opt.label}`));
  lines.push('Type /choose <number> or /cancelmenu');
  return lines;
}

export function closeMenu(state: MenuState): void {
  state.open = false;
  state.menu = null;
}

export interface ChooseResult {
  ok: boolean;
  reason?: 'no-menu' | 'bad-choice';
  option?: MenuOption;
  /** Server event the adapter should TriggerServerEvent, if any. */
  event?: { name: string; args: unknown[] };
}

/** Map a chosen option to its server event (same names as direct zones). */
export function optionEvent(option: MenuOption): { name: string; args: unknown[] } {
  switch (option.action.kind) {
    case 'setJob': return { name: 'gta:jobs:setJob', args: [option.action.jobId] };
    case 'clockOut': return { name: 'gta:jobs:setJob', args: ['unemployed'] };
    case 'buy': return { name: 'gta:commerce:buy', args: [option.action.vendorId, option.action.itemName, 1] };
    case 'completeOp': return { name: 'gta:ops:complete', args: [option.action.opId] };
  }
}

/** /choose <n> logic (1-based, as rendered). Closes menu on success. */
export function chooseOption(state: MenuState, arg: unknown): ChooseResult {
  if (!state.open || !state.menu) return { ok: false, reason: 'no-menu' };
  const n = Math.floor(Number(arg));
  if (!Number.isFinite(n) || n < 1 || n > state.menu.options.length) {
    return { ok: false, reason: 'bad-choice' }; // menu stays open
  }
  const option = state.menu.options[n - 1];
  const event = optionEvent(option);
  closeMenu(state);
  return { ok: true, option, event };
}

/** /choose + /cancelmenu command logic, pure. Adapter registers commands
 *  and renders `lines` to chat / fires `event`. */
export function handleMenuCommand(
  state: MenuState, command: string, args: unknown[] = [],
): { lines: string[]; event?: { name: string; args: unknown[] } } {
  if (command === 'cancelmenu') {
    if (!state.open) return { lines: ['No menu open.'] };
    closeMenu(state);
    return { lines: ['Menu closed.'] };
  }
  if (command === 'choose') {
    const res = chooseOption(state, args[0]);
    if (!res.ok) {
      return { lines: [res.reason === 'no-menu' ? 'No menu open.' : 'Invalid choice.', ...renderMenu(state)] };
    }
    return { lines: [`Selected: ${res.option!.label}`], event: res.event };
  }
  return { lines: [] };
}
