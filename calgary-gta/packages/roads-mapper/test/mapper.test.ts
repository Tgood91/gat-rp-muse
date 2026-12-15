// Parity tests: the TS port must behave exactly like the Lua draft.
// Run: node --test test/   (Node 22+ strips TS types natively)

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MapperSession, mergeSession, sampleToCsv } from '../src/mapper.ts';
import { startSampling, type GameAdapter } from '../src/adapter.ts';
import type { RoadsMap, Sample } from '../src/types.ts';

const sample = (over: Partial<Sample>): Sample => ({
  reason: 'tick',
  x: 200, y: -900, vehicleZ: 30.12, groundZ: 30.0,
  street: 'Power St', crossing: '', zone: 'Downtown', city: 'Atlanta',
  speedKmh: 62,
  ...over,
});

test('aggregate: bbox, elevation range, crossings, count', () => {
  const s = new MapperSession();
  s.record(sample({ x: 200, y: -900, groundZ: 30, crossing: 'Peachtree St' }));
  s.record(sample({ x: 260, y: -870, groundZ: 34.5, crossing: 'Auburn Ave' }));
  s.record(sample({ x: 180, y: -920, groundZ: 28, crossing: 'Peachtree St' })); // dup crossing
  const [agg] = s.payload();
  assert.equal(s.samples, 3);
  assert.equal(agg.samples, 3);
  assert.deepEqual([agg.minX, agg.maxX, agg.minY, agg.maxY], [180, 260, -920, -870]);
  assert.deepEqual([agg.minGroundZ, agg.maxGroundZ], [28, 34.5]);
  assert.deepEqual(agg.crossings, ['Auburn Ave', 'Peachtree St']); // sorted, unique
});

test('unnamed street counts as sample but makes no entry (Lua parity)', () => {
  const s = new MapperSession();
  s.record(sample({ street: '' }));
  assert.equal(s.samples, 1);
  assert.equal(s.payload().length, 0);
});

test('null groundZ does not poison elevation range', () => {
  const s = new MapperSession();
  s.record(sample({ groundZ: null }));
  s.record(sample({ groundZ: 31 }));
  const [agg] = s.payload();
  assert.deepEqual([agg.minGroundZ, agg.maxGroundZ], [31, 31]);
});

test('same street in two zones = two entries', () => {
  const s = new MapperSession();
  s.record(sample({ zone: 'Downtown' }));
  s.record(sample({ zone: 'Midtown' }));
  assert.equal(s.payload().length, 2);
});

test('merge: second drive widens bbox/elevation, adds counts, unions crossings', () => {
  const map: RoadsMap = {};
  const drive1 = new MapperSession();
  drive1.record(sample({ x: 200, groundZ: 30, crossing: 'Peachtree St' }));
  mergeSession(map, drive1.payload());

  const drive2 = new MapperSession();
  drive2.record(sample({ x: 400, y: -800, groundZ: 41, crossing: 'Baker St' }));
  drive2.record(sample({ x: 420, y: -790, groundZ: 39 }));
  mergeSession(map, drive2.payload());

  const agg = map['Power St|Downtown|Atlanta'];
  assert.equal(agg.samples, 3);
  assert.deepEqual([agg.minX, agg.maxX, agg.minY, agg.maxY], [200, 420, -900, -790]);
  assert.deepEqual([agg.minGroundZ, agg.maxGroundZ], [30, 41]);
  assert.deepEqual(agg.crossings, ['Baker St', 'Peachtree St']);
});

test('CSV line matches Lua print format byte-for-byte', () => {
  assert.equal(
    sampleToCsv(sample({ crossing: 'Peachtree St' })),
    '[roads] tick,200.0,-900.0,30.12,30.00,Power St,Peachtree St,Downtown,Atlanta,62',
  );
  assert.equal(
    sampleToCsv(sample({ reason: 'street-change', groundZ: null })),
    '[roads] street-change,200.0,-900.0,30.12,?,Power St,,Downtown,Atlanta,62',
  );
});

test('sampling loop: street-change reason, skips when not in vehicle', () => {
  let street = 'Power St';
  let inVehicle = true;
  const lines: string[] = [];
  const adapter: GameAdapter = {
    vehiclePos: () => (inVehicle ? { x: 1, y: 2, z: 3 } : null),
    streetNameAt: () => ({ street, crossing: '' }),
    groundZAt: () => 3,
    zoneAt: () => 'Downtown',
    cityAt: () => 'Atlanta',
    speedKmh: () => 50,
    log: (l) => lines.push(l),
  };
  let tickFn: (() => void) | null = null;
  const session = new MapperSession();
  const stop = startSampling(adapter, session, {
    setTimer: ((fn: () => void) => { tickFn = fn; return 1; }) as typeof setInterval,
    clearTimer: (() => {}) as typeof clearInterval,
  });
  tickFn!(); // first sighting = street-change (Lua: lastStreet starts nil)
  tickFn!(); // same street = tick
  street = 'Baker St';
  tickFn!(); // changed
  inVehicle = false;
  tickFn!(); // skipped
  stop();
  assert.equal(session.samples, 3);
  assert.match(lines[0], /street-change/);
  assert.match(lines[1], /\[roads\] tick,/);
  assert.match(lines[2], /street-change.*Baker St/);
});
