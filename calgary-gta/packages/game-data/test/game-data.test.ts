// Parity + integrity tests for the shared-data port.
// Cross-checks against the older packages/shared mirror (the JS the API
// and web app already use) so Lua, mirror, and this port can't drift
// silently. Run: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CORE, JOBS, CITIES, COUNTRY_NAME, getZoneAt, getZoneNameAt,
  round, formatMoney, findIdentifier,
  ITEMS, ITEM_BY_ID, INVENTORY,
  VEHICLE_CATALOG, VEHICLE_BY_MODEL, VEHICLE_CLASSES, VEHICLE_CLASS_LABELS,
  JOB_POINTS, GARAGE, MARKET, PHONE,
} from '../src/index.ts';
// @ts-expect-error plain-JS mirror, no types
import * as mirror from '../../shared/index.js';

test('core economy matches Lua + mirror', () => {
  assert.equal(CORE.startingCash, 500);
  assert.equal(CORE.startingBank, 2500);
  assert.equal(CORE.paycheckIntervalMs, 30 * 60 * 1000);
  assert.equal(CORE.startingCash, mirror.ECONOMY.startingCash);
  assert.equal(CORE.startingBank, mirror.ECONOMY.startingBank);
  assert.equal(CORE.paycheckIntervalMs / 60000, mirror.ECONOMY.paycheckIntervalMin);
});

test('jobs: salaries identical everywhere, mirror agrees', () => {
  assert.deepEqual(
    Object.fromEntries(Object.entries(JOBS).map(([id, j]) => [id, j.salary])),
    { unemployed: 50, mechanic: 220, taxi: 180, ems: 300, police: 320 },
  );
  for (const mj of mirror.JOBS) {
    assert.equal(JOBS[mj.id].salary, mj.salary, mj.id);
    assert.equal(JOBS[mj.id].label, mj.label, mj.id);
  }
});

test('zone lookup: centers, boundary, GeePee between', () => {
  assert.equal(getZoneNameAt(200, -900), 'Atlanta');
  assert.equal(getZoneNameAt(-320, 6150), 'Chicago');
  assert.equal(getZoneNameAt(0, 2600), 'GeePee'); // between the cities
  assert.equal(getZoneAt(200 + 2600, -900)?.id, 'atlanta'); // on the radius = inside (Lua <=)
  assert.equal(getZoneAt(200 + 2601, -900), null);
  assert.equal(COUNTRY_NAME, mirror.COUNTRY_NAME);
  for (const mc of mirror.CITIES) {
    assert.equal(CITIES[mc.id].name, mc.name);
    assert.equal(CITIES[mc.id].style, mc.style);
  }
  // Atlanta spawn is the core LSIA spawn (Lua: spawn = Config.Spawn)
  assert.deepEqual(CITIES.atlanta.spawn, CORE.spawn);
});

test('items: 21 defs, mirror parity, starter items exist and fit', () => {
  assert.equal(ITEMS.length, 21);
  assert.equal(new Set(ITEMS.map((i) => i.id)).size, 21);
  for (const mi of mirror.ITEMS) {
    const item = ITEM_BY_ID[mi.id];
    assert.ok(item, mi.id);
    assert.equal(item.label, mi.label, mi.id);
    assert.equal(item.weight, mi.weight, mi.id);
    assert.equal(item.usable, mi.usable, mi.id);
    assert.equal(item.effect, mi.effect, mi.id);
    assert.equal(item.amount, mi.amount, mi.id);
    assert.ok(item.description.length > 0, mi.id); // port kept descriptions
  }
  assert.equal(INVENTORY.maxWeightKg, mirror.INVENTORY.maxWeightKg);
  let starterWeight = 0;
  for (const s of INVENTORY.starterItems) {
    assert.ok(ITEM_BY_ID[s.item], s.item);
    starterWeight += ITEM_BY_ID[s.item].weight * s.count;
  }
  assert.ok(starterWeight <= INVENTORY.maxWeightKg);
  // usable <=> has effect+amount
  for (const item of ITEMS) assert.equal(item.usable, item.effect !== undefined, item.id);
});

test('vehicles: 43 entries, 12 classes, emergency locked, price anchors', () => {
  assert.equal(VEHICLE_CATALOG.length, 43);
  assert.equal(VEHICLE_CLASSES.length, 12);
  assert.equal(new Set(VEHICLE_CATALOG.map((v) => v.model)).size, 43);
  for (const v of VEHICLE_CATALOG) {
    assert.ok(VEHICLE_CLASSES.includes(v.class), v.model);
    assert.ok(VEHICLE_CLASS_LABELS[v.class], v.model);
    assert.equal(VEHICLE_BY_MODEL[v.model], v);
  }
  const emergency = VEHICLE_CATALOG.filter((v) => v.class === 'emergency');
  assert.equal(emergency.length, 5);
  for (const v of emergency) {
    assert.equal(v.jobLocked, true, v.model);
    assert.equal(v.price, 0, v.model);
  }
  for (const v of VEHICLE_CATALOG.filter((v) => v.class !== 'emergency')) {
    assert.ok(!v.jobLocked && v.price > 0, v.model);
  }
  assert.equal(VEHICLE_BY_MODEL.faggio.price, 8000); // cheapest
  assert.equal(VEHICLE_BY_MODEL.frgt777.price, 1500000); // priciest
  assert.equal(VEHICLE_BY_MODEL.gtr.price, 77000);
  assert.equal(Math.min(...VEHICLE_CATALOG.filter((v) => v.price > 0).map((v) => v.price)), 8000);
  assert.equal(Math.max(...VEHICLE_CATALOG.map((v) => v.price)), 1500000);
});

test('points: 8 hire points (4 per city), jobs + cities resolve', () => {
  assert.equal(JOB_POINTS.length, 8);
  for (const p of JOB_POINTS) assert.ok(JOBS[p.job], p.label);
  // each hireable job appears exactly twice: once per city
  for (const job of ['mechanic', 'taxi', 'police', 'ems']) {
    assert.equal(JOB_POINTS.filter((p) => p.job === job).length, 2, job);
  }
  assert.equal(GARAGE.points.length, 2);
  for (const g of GARAGE.points) assert.ok(CITIES[g.city], g.label);
  assert.equal(GARAGE.previewEnabled, true);
});

test('tuning values match Lua configs', () => {
  assert.deepEqual({ ...MARKET }, { feePercent: 0, maxListingsPerPlayer: 10, maxPrice: 1000000 });
  assert.deepEqual({ ...PHONE }, {
    requirePhoneItem: true, ringSeconds: 30, maxTextLength: 160, inboxCap: 50, inboxShow: 10,
  });
});

test('utils: Lua parity incl. edge cases', () => {
  assert.equal(round(2.5), 3);
  assert.equal(round(2.4), 2);
  assert.equal(round(-1.5), -1); // Lua floor(n+0.5), not Math.round
  assert.equal(formatMoney(0), '$0');
  assert.equal(formatMoney(500), '$500');
  assert.equal(formatMoney(1500000), '$1,500,000');
  assert.equal(formatMoney(-1234), '$-1,234');
  assert.equal(findIdentifier(['license:abc', 'steam:110'], 'license'), 'license:abc');
  assert.equal(findIdentifier(['steam:110'], 'license'), null);
});
