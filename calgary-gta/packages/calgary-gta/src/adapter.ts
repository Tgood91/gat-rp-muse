// Adapter seam: ALL FiveM surface lives here — exports, net events, natives.
// Core (core.ts) never imports this file. In a real FiveM JS resource the
// host object wraps globalThis.exports / RegisterNetEvent / TriggerClientEvent
// and GTA natives; in tests/sim it's a stub. NOT wired into server resources.
import { buyFromVendor, completeOp, playerDropped, reloadWeapon, reportShot, setJob, useAmmoBox } from './core.ts';
import type { Account, Ports, Registries, ServerState } from './types.ts';

/** Host surface a FiveM JS resource provides. */
export interface FiveMHost {
  exports: Record<string, Record<string, (...args: never[]) => unknown>>;
  registerNetEvent(name: string, handler: (...args: never[]) => void): void;
  triggerClientEvent(name: string, src: number, ...args: unknown[]): void;
  triggerServerEvent(name: string, ...args: unknown[]): void;
  addEventHandler(name: string, handler: (...args: never[]) => void): void;
  /** Current event source (FiveM global `source`). */
  source(): number;
  exportFunction(name: string, fn: (...args: never[]) => unknown): void;
}

/** Build core Ports over FiveM exports (inventory / economy / player resources). */
export function portsFromHost(host: FiveMHost): Ports {
  const inv = host.exports.inventory as Record<string, (...a: never[]) => unknown>;
  const eco = host.exports.economy as Record<string, (...a: never[]) => unknown>;
  const ply = host.exports.player as Record<string, (...a: never[]) => unknown>;
  return {
    inventory: {
      getItemCount: (src, item) => Number(inv.GetItemCount(src as never, item as never)) || 0,
      removeItem: (src, item, n) => Boolean(inv.RemoveItem(src as never, item as never, n as never)),
      addItem: (src, item, n) => Boolean(inv.AddItem(src as never, item as never, n as never)),
      canCarry: (src, item, n) => Boolean(inv.CanCarry(src as never, item as never, n as never)),
    },
    economy: {
      removeMoney: (src, account: Account, amt) => Boolean(eco.RemoveMoney(src as never, account as never, amt as never)),
      addMoney: (src, account: Account, amt) => { eco.AddMoney(src as never, account as never, amt as never); },
    },
    player: {
      getPlayer: (src) => (ply.GetPlayer(src as never) as Ports['player']['getPlayer'] extends (...a: never[]) => infer R ? R : never) ?? null,
      setPlayer: (src, patch) => { ply.SetPlayer(src as never, patch as never); },
    },
    notify: (src, title, msg) => host.triggerClientEvent('chat:addMessage', src, { args: [title, msg] }),
    setClientAmmo: (src, hash, total) => host.triggerClientEvent('gta:weapons:setAmmo', src, hash, total),
  };
}

/** Server wiring: exports + net events, exactly the Lua event names. */
export function registerServer(host: FiveMHost, state: ServerState, reg: Registries): void {
  const ports = portsFromHost(host);
  host.exportFunction('ReloadWeaponFromInventory',
    ((src: number, weaponKey: string, ammoItem: string) =>
      reloadWeapon(state, reg, ports, src, weaponKey, ammoItem).ok) as never);
  host.exportFunction('UseAmmoBoxFromInventory',
    ((src: number, ammoItem: string) => useAmmoBox(state, reg, ports, src, ammoItem).ok) as never);

  host.registerNetEvent('gta:weapons:requestReload', ((weaponKey: string, ammoItem: string) => {
    reloadWeapon(state, reg, ports, host.source(), weaponKey, ammoItem);
  }) as never);
  host.registerNetEvent('gta:weapons:reportShot', ((weaponKey: string, spent: unknown) => {
    reportShot(state, reg, host.source(), weaponKey, spent);
  }) as never);
  host.registerNetEvent('gta:commerce:buy', ((vendorId: string, itemName: string, count: unknown) => {
    buyFromVendor(reg, ports, host.source(), vendorId, itemName, count);
  }) as never);
  host.registerNetEvent('gta:jobs:setJob', ((jobId: string) => {
    setJob(ports, host.source(), jobId);
  }) as never);
  host.registerNetEvent('gta:ops:complete', ((opId: string) => {
    completeOp(state, ports, host.source(), opId);
  }) as never);
  host.addEventHandler('playerDropped', (() => playerDropped(state, host.source())) as never);
}

/** Client WeaponMap from the Lua (duplicates registry data — kept as pasted). */
export const CLIENT_WEAPON_MAP: Record<string, { hash: string; group: string; capacity: number }> = {
  glock19: { hash: 'WEAPON_COMBATPISTOL', group: 'pistol', capacity: 18 },
  machete: { hash: 'WEAPON_MACHETE', group: 'melee', capacity: 0 },
  blackdraco: { hash: 'WEAPON_COMPACTRIFLE', group: 'rifle', capacity: 32 },
  mini223: { hash: 'WEAPON_CARBINERIFLE', group: 'rifle', capacity: 16 },
};

/** Client natives surface (stubs; real impl wraps PlayerPedId etc.). */
export interface ClientNatives {
  playerPedId(): number;
  hasPedGotWeapon(ped: number, hash: string): boolean;
  giveWeaponToPed(ped: number, hash: string, ammo: number): void;
  setPedAmmo(ped: number, hash: string, ammo: number): void;
  selectedPedWeapon(ped: number): string;
  isControlJustPressed(group: number, control: number): boolean;
}

/** Lua client gta:weapons:setAmmo handler. */
export function clientSetAmmo(natives: ClientNatives, weaponHash: string, totalAmmo: number): void {
  const ped = natives.playerPedId();
  if (!natives.hasPedGotWeapon(ped, weaponHash)) natives.giveWeaponToPed(ped, weaponHash, 0);
  natives.setPedAmmo(ped, weaponHash, Math.max(0, Math.floor(Number(totalAmmo) || 0)));
}

/** One tick of the Lua R-key thread (control 45). Returns weaponKey requested, if any.
 *  QUIRK: Lua client reads CalgaryGTA.Registries.Firearms[weaponKey].ammoType,
 *  i.e. assumes the registry table is a shared script on the client too. */
export function clientReloadTick(
  natives: ClientNatives, reg: Registries,
  triggerServerEvent: (name: string, ...args: unknown[]) => void,
): string | null {
  if (!natives.isControlJustPressed(0, 45)) return null; // R
  const currentHash = natives.selectedPedWeapon(natives.playerPedId());
  for (const [weaponKey, cfg] of Object.entries(CLIENT_WEAPON_MAP)) {
    if (cfg.hash === currentHash && cfg.capacity > 0) {
      const ammoType = reg.firearms[weaponKey]?.ammoType;
      if (ammoType) triggerServerEvent('gta:weapons:requestReload', weaponKey, ammoType);
      return weaponKey;
    }
  }
  return null;
}

/** Inventory usable-item hook. The Lua paste ends with a dangling snippet:
 *    if CalgaryGTA.Registries.Ammo[itemName] then
 *        return exports.core:UseAmmoBoxFromInventory(source, itemName) end
 *  `itemName`/`source` are undefined there — it only works pasted inside the
 *  inventory resource's use-item handler. This is that hook, made explicit. */
export function inventoryUseItemHook(
  state: ServerState, reg: Registries, ports: Ports, src: number, itemName: string,
): boolean | null {
  if (reg.ammo[itemName]) return useAmmoBox(state, reg, ports, src, itemName).ok;
  return null; // not an ammo box; caller handles other usable items
}

// --- Client blips & [E] interaction zones (16:47 paste) ---
import { nearestZoneWithin, type InteractionZone } from './zones.ts';
import type { Vec3 } from './types.ts';

/** Client natives for blips/markers/text (stubs; real impl wraps GTA natives). */
export interface ZoneNatives {
  playerCoords(): Vec3;
  addBlipForCoord(coords: Vec3): number;
  setBlipSprite(blip: number, sprite: number): void;
  setBlipColour(blip: number, color: number): void;
  setBlipScale(blip: number, scale: number): void;
  setBlipAsShortRange(blip: number, shortRange: boolean): void;
  beginTextCommandSetBlipName(blip: number, label: string): void;
  removeBlip(blip: number): void;
  drawMarker(coords: Vec3): void;
  draw3DText(coords: Vec3, text: string): void;
  isControlJustReleased(group: number, control: number): boolean;
}

/** Create map blips for zones that have one (hiddenBlip zones skipped).
 *  Returns blip handles for onResourceStop cleanup. */
export function createZoneBlips(natives: ZoneNatives, zones: InteractionZone[]): number[] {
  const blips: number[] = [];
  for (const zone of zones) {
    if (!zone.blip) continue;
    const blip = natives.addBlipForCoord(zone.coords);
    natives.setBlipSprite(blip, zone.blip.sprite);
    natives.setBlipColour(blip, zone.blip.color);
    natives.setBlipScale(blip, zone.blip.scale);
    natives.setBlipAsShortRange(blip, true);
    natives.beginTextCommandSetBlipName(blip, zone.blipLabel);
    blips.push(blip);
  }
  return blips;
}

/** onResourceStop cleanup. */
export function removeZoneBlips(natives: ZoneNatives, blips: number[]): void {
  for (const blip of blips) natives.removeBlip(blip);
  blips.length = 0;
}

export const E_KEY = 38;          // INPUT_PICKUP
export const ZONE_DRAW_DIST = 15; // marker/text range (m)

/** One tick of the Lua interaction thread. Returns the sleep for the next
 *  Wait(): 500ms idle when nothing is near, 0 (every frame) near a zone —
 *  Lua parity. [E] (38) inside radius fires the zone action's server event:
 *  jobs -> gta:jobs:setJob, vendors -> gta:commerce:buy (first item only,
 *  quirk), ops hubs -> gta:ops:complete instantly (quirk). */
export function interactionTick(
  natives: ZoneNatives, zones: InteractionZone[],
  triggerServerEvent: (name: string, ...args: unknown[]) => void,
  onInteract?: (zone: InteractionZone) => void,
): { sleepMs: number; zone: InteractionZone | null } {
  const pos = natives.playerCoords();
  const near = nearestZoneWithin(zones, pos, ZONE_DRAW_DIST);
  if (!near) return { sleepMs: 500, zone: null };

  const { zone, dist } = near;
  natives.drawMarker(zone.coords);
  if (dist <= zone.radius) {
    natives.draw3DText(zone.coords, zone.prompt);
    if (natives.isControlJustReleased(0, E_KEY)) {
      // FIX (16:48 menu): E-press opens the selection menu via onInteract
      // ('calgary:zone:interact' in Lua, which the zones file never fired).
      // Without onInteract, falls back to the direct zone action (legacy).
      if (onInteract) { onInteract(zone); return { sleepMs: 0, zone }; }
      switch (zone.action.kind) {
        case 'setJob': triggerServerEvent('gta:jobs:setJob', zone.action.jobId); break;
        case 'buy': triggerServerEvent('gta:commerce:buy', zone.action.vendorId, zone.action.itemName, 1); break;
        case 'completeOp': triggerServerEvent('gta:ops:complete', zone.action.opId); break;
      }
    }
  }
  return { sleepMs: 0, zone };
}

// --- Zone selection menu client wiring (16:48 paste, integration fixed) ---
import { handleMenuCommand, newMenuState, openSelectionMenu, type MenuState } from './menu.ts';

/** Client host surface for commands/chat/events. */
export interface MenuClientHost {
  registerCommand(name: string, handler: (args: unknown[]) => void): void;
  addEventHandler(name: string, handler: (...args: never[]) => void): void;
  triggerEvent(name: string, ...args: unknown[]): void;
  triggerServerEvent(name: string, ...args: unknown[]): void;
  chat(lines: string[]): void;
}

/** Wire E-press -> menu: interactionTick's onInteract fires the local
 *  'calgary:zone:interact' event the menu listens for (the missing link in
 *  the Lua), /choose + /cancelmenu drive it, choices TriggerServerEvent. */
export function registerZoneMenuClient(
  host: MenuClientHost, reg: Registries,
): { state: MenuState; onInteract: (zone: InteractionZone) => void } {
  const state = newMenuState();
  host.addEventHandler('calgary:zone:interact', ((zone: InteractionZone) => {
    host.chat(openSelectionMenu(state, zone, reg));
  }) as never);
  for (const command of ['choose', 'cancelmenu']) {
    host.registerCommand(command, (args) => {
      const { lines, event } = handleMenuCommand(state, command, args);
      host.chat(lines);
      if (event) host.triggerServerEvent(event.name, ...event.args);
    });
  }
  return { state, onInteract: (zone) => host.triggerEvent('calgary:zone:interact', zone) };
}
