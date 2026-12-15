// Parity tests: TS port must behave like the Lua paste, quirks included.
// Run: node --test 'test/*.test.ts'  (Node 22+ strips TS types natively)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CITIES, JOBS, OPERATIONS, STOCK_VEHICLES } from '../src/data.ts';
import { Gatekeeper, createDefaultGatekeeper } from '../src/registry.ts';
import { buyFromVendor, completeOp, getMaxAmmo, playerDropped, reloadWeapon, reportShot, setJob, useAmmoBox, vendorSells } from '../src/core.ts';
import { CLIENT_WEAPON_MAP, clientReloadTick, clientSetAmmo, inventoryUseItemHook } from '../src/adapter.ts';
import { newServerState, type PlayerState, type Ports } from '../src/types.ts';

function stubPorts(over: Partial<{
  items: Record<string, number>; cash: number; bank: number;
  player: PlayerState | null; canCarry: boolean; addFails: boolean;
}> = {}) {
  const items = { ...(over.items ?? {}) };
  const money = { cash: over.cash ?? 0, bank: over.bank ?? 0 };
  let player = over.player === undefined ? { job: 'unemployed', jobGrade: 0, license: 'lic1' } : over.player;
  const notes: string[] = [];
  const clientAmmo: Array<[string, number]> = [];
  const ports: Ports = {
    inventory: {
      getItemCount: (_s, item) => items[item] ?? 0,
      removeItem: (_s, item, n) => { if ((items[item] ?? 0) < n) return false; items[item] -= n; return true; },
      addItem: (_s, item, n) => { if (over.addFails) return false; items[item] = (items[item] ?? 0) + n; return true; },
      canCarry: () => over.canCarry ?? true,
    },
    economy: {
      removeMoney: (_s, acct, amt) => { if (money[acct] < amt) return false; money[acct] -= amt; return true; },
      addMoney: (_s, acct, amt) => { money[acct] += amt; },
    },
    player: {
      getPlayer: () => player,
      setPlayer: (_s, patch) => { if (player) player = { ...player, ...patch }; },
    },
    notify: (_s, title, msg) => notes.push(`${title}: ${msg}`),
    setClientAmmo: (_s, hash, total) => clientAmmo.push([hash, total]),
  };
  return { ports, items, money, notes, clientAmmo, getPlayer: () => player };
}

test('data: 3 cities, 9 jobs, 6 ops, 38 vehicles; MOUNT code 770', () => {
  assert.deepEqual(Object.keys(CITIES).sort(), ['1017', '312', 'MOUNT']); // JS orders int-like keys first
  assert.equal(CITIES.MOUNT.code, '770');
  assert.equal(CITIES['1017'].districts.length, 17);
  assert.equal(Object.keys(JOBS).length, 9);
  assert.equal(Object.keys(OPERATIONS).length, 6);
  assert.equal(STOCK_VEHICLES.length, 38);
});

test('gatekeeper: defaults register fully (4 ammo, 2 armour, 4 firearms, 6 vendors, 38 vehicles)', () => {
  const r = createDefaultGatekeeper().registries;
  assert.deepEqual([Object.keys(r.ammo).length, Object.keys(r.armour).length,
    Object.keys(r.firearms).length, Object.keys(r.vendors).length,
    Object.keys(r.vehicles).length], [4, 2, 4, 6, 38]);
});

test('gatekeeper: duplicate, missing label, missing required field rejected; price 0 accepted', () => {
  const g = new Gatekeeper();
  const v = { model: 'x', label: 'X', class: 'Compact', price: 0 };
  assert.equal(g.addVehicle('x', v), true);          // 0 is present (Lua nil check)
  assert.equal(g.addVehicle('x', v), false);         // duplicate
  assert.equal(g.addVehicle('y', { ...v, label: '' }), false);
  assert.equal(g.addArmour('a', { label: 'A', price: 1, protection: undefined as never, weight: 1 }), false);
});

test('gatekeeper: firearm needs registered/base ammoType (ammo before firearms)', () => {
  const g = new Gatekeeper();
  const gun = { label: 'G', hash: 'WEAPON_X', group: 'pistol', ammoType: 'ammo_50ae', capacity: 7, maxReserveMags: 2, price: 1, weight: 1 };
  assert.equal(g.addFirearm('g', gun), false);       // unknown ammo
  g.addAmmo('ammo_50ae', { label: 'AE', weight: 1, usable: true, weaponGroup: 'pistol', roundsPerBox: 7, pricePerBox: 10 });
  assert.equal(g.addFirearm('g', gun), true);
  // base ammo types pass even unregistered (machete placeholder relies on this)
  assert.equal(g.addFirearm('m', { ...gun, ammoType: 'ammo_9mm', capacity: 0 }), true);
});

test('getMaxAmmo: capacity x reserve mags, melee/unknown = 0', () => {
  const r = createDefaultGatekeeper().registries;
  assert.equal(getMaxAmmo(r.firearms.glock19), 54);  // 18x3, total cap (quirk)
  assert.equal(getMaxAmmo(r.firearms.mini223), 64);  // 16x4
  assert.equal(getMaxAmmo(r.firearms.machete), 0);
  assert.equal(getMaxAmmo(undefined), 0);
});

test('reload: loads a box, caps at max, partial box at cap edge', () => {
  const reg = createDefaultGatekeeper().registries;
  const state = newServerState();
  const { ports, items, clientAmmo, notes } = stubPorts({ items: { glock19: 1, ammo_9mm: 3 } });
  let res = reloadWeapon(state, reg, ports, 1, 'glock19', 'ammo_9mm');
  assert.deepEqual([res.ok, res.loaded, res.current, res.max], [true, 30, 30, 54]);
  res = reloadWeapon(state, reg, ports, 1, 'glock19', 'ammo_9mm');
  assert.deepEqual([res.ok, res.loaded, res.current], [true, 24, 54]); // roomLeft wins
  assert.equal(items.ammo_9mm, 1); // whole box consumed even for 24 rounds (Lua parity)
  res = reloadWeapon(state, reg, ports, 1, 'glock19', 'ammo_9mm');
  assert.deepEqual([res.ok, res.reason], [false, 'at-max']);
  assert.deepEqual(clientAmmo, [['WEAPON_COMBATPISTOL', 30], ['WEAPON_COMBATPISTOL', 54]]);
  assert.match(notes.at(-1)!, /already at max capacity \(54 rounds\)/);
});

test('reload: wrong ammo / not carrying / no box notify; melee + unknown silent', () => {
  const reg = createDefaultGatekeeper().registries;
  const state = newServerState();
  const a = stubPorts({ items: { glock19: 1, ammo_762: 1 } });
  assert.equal(reloadWeapon(state, reg, a.ports, 1, 'glock19', 'ammo_762').reason, 'wrong-ammo');
  const b = stubPorts({ items: { ammo_9mm: 1 } });
  assert.equal(reloadWeapon(state, reg, b.ports, 1, 'glock19', 'ammo_9mm').reason, 'not-carrying-weapon');
  const c = stubPorts({ items: { glock19: 1 } });
  assert.equal(reloadWeapon(state, reg, c.ports, 1, 'glock19', 'ammo_9mm').reason, 'no-ammo-box');
  const d = stubPorts({ items: { machete: 1, ammo_9mm: 1 } });
  assert.equal(reloadWeapon(state, reg, d.ports, 1, 'machete', 'ammo_9mm').ok, false);
  assert.equal(d.notes.length, 0); // silent
});

test('useAmmoBox: finds carried compatible firearm; none = notify', () => {
  const reg = createDefaultGatekeeper().registries;
  const state = newServerState();
  const { ports } = stubPorts({ items: { blackdraco: 1, ammo_762: 1 } });
  const res = useAmmoBox(state, reg, ports, 1, 'ammo_762');
  assert.deepEqual([res.ok, res.loaded, res.max], [true, 30, 96]);
  const e = stubPorts({ items: { ammo_12g: 1 } });
  assert.equal(useAmmoBox(state, reg, e.ports, 1, 'ammo_12g').reason, 'no-compatible-firearm');
  assert.match(e.notes[0], /not carrying a compatible firearm/);
});

test('reportShot: decrements, floors at 0, rejects >50 / melee', () => {
  const reg = createDefaultGatekeeper().registries;
  const state = newServerState();
  state.ammoState[1] = { glock19: 20 };
  assert.equal(reportShot(state, reg, 1, 'glock19', 7.9).ok, true); // floor
  assert.equal(state.ammoState[1].glock19, 13);
  assert.equal(reportShot(state, reg, 1, 'glock19', 51).ok, false);
  assert.equal(reportShot(state, reg, 1, 'machete', 1).ok, false);
  reportShot(state, reg, 1, 'glock19', 50);
  assert.equal(state.ammoState[1].glock19, 0);
  playerDropped(state, 1);
  assert.equal(state.ammoState[1], undefined);
});

test('vendorSells: direct + ammo category key', () => {
  const reg = createDefaultGatekeeper().registries;
  assert.equal(vendorSells(reg, reg.vendors.ammunition_dealer, 'ammo_762'), true);
  assert.equal(vendorSells(reg, reg.vendors.ammunition_dealer, 'glock19'), false);
  assert.equal(vendorSells(reg, reg.vendors.general_247, 'water'), true);
});

test('buy: happy path, funds, weight, refund on add-fail, silent invalids', () => {
  const reg = createDefaultGatekeeper().registries;
  const a = stubPorts({ cash: 100 });
  const res = buyFromVendor(reg, a.ports, 1, 'general_247', 'water', 3);
  assert.deepEqual([res.ok, res.totalCost, a.money.cash, a.items.water], [true, 15, 85, 3]);

  const b = stubPorts({ cash: 4 });
  assert.equal(buyFromVendor(reg, b.ports, 1, 'general_247', 'water', 1).reason, 'insufficient-funds');

  const c = stubPorts({ cash: 100, canCarry: false });
  assert.equal(buyFromVendor(reg, c.ports, 1, 'general_247', 'water', 1).reason, 'too-heavy');

  const d = stubPorts({ bank: 5000, addFails: true });
  assert.equal(buyFromVendor(reg, d.ports, 1, 'firearm_dealer_retail', 'glock19', 1).reason, 'add-failed-refunded');
  assert.equal(d.money.bank, 5000); // refunded

  const e = stubPorts({ cash: 100 });
  assert.equal(buyFromVendor(reg, e.ports, 1, 'nope', 'water', 1).ok, false);
  assert.equal(buyFromVendor(reg, e.ports, 1, 'general_247', 'water', 51).ok, false);
  assert.equal(buyFromVendor(reg, e.ports, 1, 'general_247', 'glock19', 1).ok, false);
  assert.equal(e.notes.length, 0); // all silent, Lua parity
});

test('setJob: hire, whitelist block, unknown silent', () => {
  const a = stubPorts();
  assert.equal(setJob(a.ports, 1, 'taxi').ok, true);
  assert.deepEqual([a.getPlayer()?.job, a.getPlayer()?.jobGrade], ['taxi', 0]);
  assert.match(a.notes[0], /Hired as Calgary Metro Cab Co\. \(\$180\/paycheck\)/);
  const b = stubPorts();
  assert.equal(setJob(b.ports, 1, 'police').reason, 'whitelisted');
  assert.equal(b.getPlayer()?.job, 'unemployed');
  const c = stubPorts();
  assert.equal(setJob(c.ports, 1, 'astronaut').ok, false);
  assert.equal(c.notes.length, 0);
});

test('ops: payout with seeded RNG, cooldown, wrong/blocked job, missing+consumed items', () => {
  const state = newServerState();
  const trucker = stubPorts({ player: { job: 'trucker', jobGrade: 0, license: 'lic1' } });
  let res = completeOp(state, trucker.ports, 1, 'freight_corridor', { nowSec: 1000, rng: () => 0 });
  assert.deepEqual([res.ok, res.payout, trucker.money.bank], [true, 900, 900]); // min at rng 0
  res = completeOp(state, trucker.ports, 1, 'freight_corridor', { nowSec: 1100, rng: () => 0 });
  assert.deepEqual([res.ok, res.reason, res.cooldownLeftSec], [false, 'cooldown', 800]);
  res = completeOp(state, trucker.ports, 1, 'freight_corridor', { nowSec: 1900, rng: () => 0.999 });
  assert.equal(res.payout, 1450); // inclusive max

  const civ = stubPorts();
  assert.equal(completeOp(newServerState(), civ.ports, 1, 'freight_corridor').reason, 'wrong-job');
  const cop = stubPorts({ player: { job: 'police', jobGrade: 1, license: 'lic2' }, items: { lockpick: 1 } });
  assert.equal(completeOp(newServerState(), cop.ports, 1, 'corner_store_heist').reason, 'blocked-job');

  const thief = stubPorts({ items: {} });
  assert.equal(completeOp(newServerState(), thief.ports, 1, 'corner_store_heist').reason, 'missing-item');
  const thief2 = stubPorts({ items: { lockpick: 1 } });
  // rng sequence: payout roll, then reward roll 0.1 <= 0.35 -> grapeblunt drops
  const rolls = [0.5, 0.1];
  res = completeOp(newServerState(), thief2.ports, 1, 'corner_store_heist',
    { nowSec: 5000, rng: () => rolls.shift() ?? 1 });
  assert.equal(res.ok, true);
  assert.equal(thief2.items.lockpick, 0);      // consumed
  assert.deepEqual(res.drops, ['grapeblunt']);
  assert.equal(thief2.items.grapeblunt, 1);
});

test('adapter: client setAmmo gives weapon if missing; R-key tick requests reload', () => {
  const calls: string[] = [];
  const natives = {
    playerPedId: () => 42,
    hasPedGotWeapon: () => false,
    giveWeaponToPed: (_p: number, h: string) => calls.push(`give ${h}`),
    setPedAmmo: (_p: number, h: string, n: number) => calls.push(`ammo ${h} ${n}`),
    selectedPedWeapon: () => CLIENT_WEAPON_MAP.glock19.hash,
    isControlJustPressed: (_g: number, c: number) => c === 45,
  };
  clientSetAmmo(natives, 'WEAPON_COMBATPISTOL', 30.7);
  assert.deepEqual(calls, ['give WEAPON_COMBATPISTOL', 'ammo WEAPON_COMBATPISTOL 30']);

  const reg = createDefaultGatekeeper().registries;
  const sent: unknown[][] = [];
  const key = clientReloadTick(natives, reg, (name, ...args) => sent.push([name, ...args]));
  assert.equal(key, 'glock19');
  assert.deepEqual(sent, [['gta:weapons:requestReload', 'glock19', 'ammo_9mm']]);
});

test('adapter: inventory hook routes ammo boxes, ignores other items', () => {
  const reg = createDefaultGatekeeper().registries;
  const state = newServerState();
  const { ports } = stubPorts({ items: { glock19: 1, ammo_9mm: 1, water: 1 } });
  assert.equal(inventoryUseItemHook(state, reg, ports, 1, 'ammo_9mm'), true);
  assert.equal(inventoryUseItemHook(state, reg, ports, 1, 'water'), null);
});

import { buildInteractionZones, nearestZone, vendorStyleKey, vendorZoneItem, BLIP_STYLES, OPS_HUBS } from '../src/zones.ts';
import { createZoneBlips, interactionTick, removeZoneBlips, type ZoneNatives } from '../src/adapter.ts';

test('zones: job hire zones from hirePoints, vendor zones, ops hubs (no armored_reserve)', () => {
  const reg = createDefaultGatekeeper().registries;
  const zones = buildInteractionZones(reg);
  const jobs = zones.filter(z => z.kind === 'job');
  const vendors = zones.filter(z => z.kind === 'vendor');
  const ops = zones.filter(z => z.kind === 'ops');
  // hire points: unemployed2 taxi2 mechanic2 ems2 police2 trucker3 lumberjack1 hunter1 security2
  assert.equal(jobs.length, 17);
  // vendor locations: 247:3 hardware:3 plug:2 retail:3 blackmarket:2 ammo:3
  assert.equal(vendors.length, 16);
  assert.equal(ops.length, 5);
  assert.equal(OPS_HUBS.some(h => h.opId === 'armored_reserve'), false); // quirk
  // exact Lua BlipStyle / opsHubs / radii / labels
  assert.deepEqual(BLIP_STYLES, {
    job: { sprite: 407, color: 3, scale: 0.75 },
    ops: { sprite: 586, color: 1, scale: 0.80 },
    vendor: { sprite: 52, color: 2, scale: 0.70 },
    armoury: { sprite: 110, color: 6, scale: 0.80 },
    ammo: { sprite: 150, color: 5, scale: 0.75 },
  });
  assert.deepEqual(OPS_HUBS.map(h => [h.opId, h.label, h.coords]), [
    ['freight_corridor', 'Freight Dispatch (1017 ↔ 312)', { x: -4696, y: -6500, z: 32 }],
    ['timber_haul', 'Lumber Dispatch (MOUNT)', { x: -6940, y: -6500, z: 36 }],
    ['west_woods_hunt', 'Hunting Contract (MOUNT)', { x: -7510, y: -6284, z: 38.1 }],
    ['corner_store_heist', '24/7 Safe Job (Street)', { x: -480, y: -7331.2, z: 31 }],
    ['mount_contraband', 'Mount Contraband Drop', { x: -7560, y: -7420, z: 37 }],
  ]);
  assert.ok(jobs.every(z => z.radius === 2.0 && z.label.startsWith('Hire: ')));
  assert.ok(vendors.every(z => z.radius === 2.0 && z.label.startsWith('Shop: ')));
  assert.ok(ops.every(z => z.radius === 2.5 && z.label.startsWith('Start Op: ')));
  assert.equal(zones.find(z => z.id === 'job:taxi:1017')!.label, 'Hire: Calgary Metro Cab Co. ($180)');
  assert.equal(zones.find(z => z.id === 'ops:freight_corridor')!.label, 'Start Op: Freight Dispatch (1017 ↔ 312)');
  // job zones built last (second loop, Lua parity)
  assert.equal(zones[zones.length - 1].kind, 'job');
});

test('zones: vendor styleKey by id, hiddenBlip respected, first-item buy quirk', () => {
  const reg = createDefaultGatekeeper().registries;
  assert.equal(vendorStyleKey('firearm_dealer_retail'), 'armoury');
  assert.equal(vendorStyleKey('ammunition_dealer'), 'ammo');
  assert.equal(vendorStyleKey('general_247'), 'vendor');
  assert.equal(vendorZoneItem('general_247', reg.vendors.general_247), 'water'); // first sells only
  assert.equal(vendorZoneItem('ammunition_dealer', reg.vendors.ammunition_dealer), 'ammo_9mm'); // hardcoded
  const zones = buildInteractionZones(reg);
  const plug = zones.filter(z => z.id.startsWith('vendor:shady_plug'));
  assert.equal(plug.length, 2);
  assert.ok(plug.every(z => z.blip === null)); // hidden, zone still exists
  const retail = zones.find(z => z.id.startsWith('vendor:firearm_dealer_retail'))!;
  assert.equal(retail.styleKey, 'armoury');
  assert.deepEqual(retail.action, { kind: 'buy', vendorId: 'firearm_dealer_retail', itemName: 'machete' });
});

test('zones: nearestZone picks closest in radius, null outside', () => {
  const reg = createDefaultGatekeeper().registries;
  const zones = buildInteractionZones(reg);
  const taxi = zones.find(z => z.id === 'job:taxi:1017')!;
  assert.equal(nearestZone(zones, taxi.coords)?.id, 'job:taxi:1017');
  assert.equal(nearestZone(zones, { x: 0, y: 0, z: 0 }), null);
});

test('adapter: blips skip hidden, cleanup removes; tick sleep 500/0 and E fires events', () => {
  const reg = createDefaultGatekeeper().registries;
  const zones = buildInteractionZones(reg);
  const removed: number[] = [];
  let nextBlip = 1;
  const taxi = zones.find(z => z.id === 'job:taxi:1017')!;
  const natives: ZoneNatives = {
    playerCoords: () => taxi.coords,
    addBlipForCoord: () => nextBlip++,
    setBlipSprite: () => {}, setBlipColour: () => {}, setBlipScale: () => {},
    setBlipAsShortRange: () => {}, beginTextCommandSetBlipName: () => {},
    removeBlip: (b) => removed.push(b),
    drawMarker: () => {}, draw3DText: () => {},
    isControlJustReleased: (_g, c) => c === 38,
  };
  const blips = createZoneBlips(natives, zones);
  assert.equal(blips.length, zones.filter(z => z.blip).length);
  assert.equal(blips.length, zones.length - 4); // shady_plug x2 + blackmarket x2 hidden
  removeZoneBlips(natives, blips);
  assert.equal(removed.length, zones.length - 4);
  assert.equal(blips.length, 0);

  const sent: unknown[][] = [];
  const tick = interactionTick(natives, zones, (n, ...a) => sent.push([n, ...a]));
  assert.equal(tick.sleepMs, 0);
  assert.deepEqual(sent, [['gta:jobs:setJob', 'taxi']]);

  const far: ZoneNatives = { ...natives, playerCoords: () => ({ x: 0, y: 0, z: 0 }) };
  assert.equal(interactionTick(far, zones, () => {}).sleepMs, 500);

  // ops hub E -> instant complete (quirk), vendor E -> buy first item
  const hub = zones.find(z => z.id === 'ops:freight_corridor')!;
  const atHub: ZoneNatives = { ...natives, playerCoords: () => hub.coords };
  const sent2: unknown[][] = [];
  interactionTick(atHub, zones, (n, ...a) => sent2.push([n, ...a]));
  assert.deepEqual(sent2, [['gta:ops:complete', 'freight_corridor']]);
});

import { buildZoneMenu, handleMenuCommand, newMenuState, openSelectionMenu, resolveVendorOptions } from '../src/menu.ts';
import { registerZoneMenuClient, type MenuClientHost } from '../src/adapter.ts';

test('menu: vendor options expand ammo category, price/label fallbacks', () => {
  const reg = createDefaultGatekeeper().registries;
  const ammoOpts = resolveVendorOptions('ammunition_dealer', reg.vendors.ammunition_dealer, reg);
  assert.equal(ammoOpts.length, 4); // all registered ammo, not just ammo_9mm
  assert.deepEqual(ammoOpts.map(o => (o.action as { itemName: string }).itemName),
    ['ammo_9mm', 'ammo_223', 'ammo_762', 'ammo_12g']);
  assert.equal(ammoOpts[0].label, '9mm Ammo Box (30rds) — $120');

  const storeOpts = resolveVendorOptions('general_247', reg.vendors.general_247, reg);
  assert.equal(storeOpts.length, 7); // full menu supersedes first-item-only
  assert.equal(storeOpts[0].label, 'water — $5'); // no item def: key + vendor price

  // price fallback: vendor price missing -> itemDef.price / pricePerBox
  const bare = { ...reg.vendors.firearm_dealer_retail, prices: {} };
  const bareOpts = resolveVendorOptions('firearm_dealer_retail', bare, reg);
  assert.equal(bareOpts.find(o => o.id.endsWith('glock19'))?.price, 3200);
  assert.equal(bareOpts.find(o => o.id.endsWith('kevlarvest'))?.price, 1800); // registry, not retail 2000
});

test('menu: job take/clock-out, ops execute, choose/cancelmenu logic', () => {
  const reg = createDefaultGatekeeper().registries;
  const zones = buildInteractionZones(reg);
  const taxi = zones.find(z => z.id === 'job:taxi:1017')!;
  const menu = buildZoneMenu(taxi, reg);
  assert.equal(menu.options.length, 2);
  assert.match(menu.options[0].label, /Take job: Calgary Metro Cab Co\./);
  assert.match(menu.options[1].label, /Clock out/);

  const state = newMenuState();
  const lines = openSelectionMenu(state, taxi, reg);
  assert.match(lines[0], /Calgary Metro Cab/);
  assert.match(lines.at(-1)!, /\/choose/);
  let res = handleMenuCommand(state, 'choose', ['9']);
  assert.match(res.lines[0], /Invalid choice/);
  assert.equal(state.open, true); // stays open on bad choice
  res = handleMenuCommand(state, 'choose', ['2']);
  assert.deepEqual(res.event, { name: 'gta:jobs:setJob', args: ['unemployed'] }); // clock out
  assert.equal(state.open, false);
  assert.match(handleMenuCommand(state, 'choose', ['1']).lines[0], /No menu open/);

  openSelectionMenu(state, taxi, reg);
  assert.match(handleMenuCommand(state, 'cancelmenu').lines[0], /Menu closed/);
  assert.equal(state.open, false);

  const hub = zones.find(z => z.id === 'ops:freight_corridor')!;
  const opsMenu = buildZoneMenu(hub, reg);
  assert.equal(opsMenu.options.length, 1);
  assert.match(opsMenu.options[0].label, /Execute: 1017/);
});

test('menu wiring fix: E-press -> calgary:zone:interact -> menu -> /choose fires server event', () => {
  const reg = createDefaultGatekeeper().registries;
  const zones = buildInteractionZones(reg);
  const store = zones.find(z => z.id === 'vendor:general_247:1017')!;
  const handlers: Record<string, (...a: never[]) => void> = {};
  const commands: Record<string, (args: unknown[]) => void> = {};
  const chatLog: string[] = [];
  const serverEvents: unknown[][] = [];
  const host: MenuClientHost = {
    registerCommand: (name, fn) => { commands[name] = fn; },
    addEventHandler: (name, fn) => { handlers[name] = fn; },
    triggerEvent: (name, ...args) => handlers[name]?.(...(args as never[])),
    triggerServerEvent: (name, ...args) => serverEvents.push([name, ...args]),
    chat: (lines) => chatLog.push(...lines),
  };
  const { state, onInteract } = registerZoneMenuClient(host, reg);

  const natives: ZoneNatives = {
    playerCoords: () => store.coords,
    addBlipForCoord: () => 1, setBlipSprite: () => {}, setBlipColour: () => {},
    setBlipScale: () => {}, setBlipAsShortRange: () => {},
    beginTextCommandSetBlipName: () => {}, removeBlip: () => {},
    drawMarker: () => {}, draw3DText: () => {},
    isControlJustReleased: (_g, c) => c === 38,
  };
  const tick = interactionTick(natives, zones, () => {}, onInteract);
  assert.equal(tick.sleepMs, 0);
  assert.equal(state.open, true); // menu opened — the Lua never got here
  assert.ok(chatLog.some(l => l.includes('24/7 Convenience Store')));
  assert.equal(serverEvents.length, 0); // nothing bought yet

  commands.choose(['3']); // coffee, not just first-item water
  assert.deepEqual(serverEvents, [['gta:commerce:buy', 'general_247', 'coffee', 1]]);
  assert.equal(state.open, false);
});
