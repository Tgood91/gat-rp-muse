// Roads mapper — pure core logic, no game natives.
// This is the Lua client aggregate + server merge, ported 1:1:
//   record()       <- client/main.lua record()
//   sessionPayload <- client/main.lua sessionPayload()
//   mergeInto()    <- server/main.lua mergeInto()
//   mergeSession() <- server/main.lua save handler (minus file I/O)
// Anything platform-specific (FiveM natives, the in-app simulator, file
// saving) lives behind the adapter in adapter.ts. This file runs
// anywhere TypeScript runs: Node, browser, FiveM JS resource.

import { aggregateKey, type RoadsMap, type Sample, type StreetAggregate } from './types.ts';

export class MapperSession {
  samples = 0;
  private streets = new Map<string, StreetAggregate>();

  /** Feed one sample. Mirrors Lua record(): unnamed streets are skipped. */
  record(sample: Sample): void {
    this.samples += 1;
    if (sample.street === '') return;
    const key = aggregateKey(sample.street, sample.zone, sample.city);
    let agg = this.streets.get(key);
    if (!agg) {
      agg = {
        street: sample.street,
        zone: sample.zone,
        city: sample.city,
        samples: 0,
        minX: sample.x,
        maxX: sample.x,
        minY: sample.y,
        maxY: sample.y,
        minGroundZ: sample.groundZ,
        maxGroundZ: sample.groundZ,
        crossings: [],
      };
      this.streets.set(key, agg);
    }
    agg.samples += 1;
    if (sample.x < agg.minX) agg.minX = sample.x;
    if (sample.x > agg.maxX) agg.maxX = sample.x;
    if (sample.y < agg.minY) agg.minY = sample.y;
    if (sample.y > agg.maxY) agg.maxY = sample.y;
    if (sample.groundZ !== null) {
      if (agg.minGroundZ === null || sample.groundZ < agg.minGroundZ) agg.minGroundZ = sample.groundZ;
      if (agg.maxGroundZ === null || sample.groundZ > agg.maxGroundZ) agg.maxGroundZ = sample.groundZ;
    }
    if (sample.crossing !== '' && !agg.crossings.includes(sample.crossing)) {
      agg.crossings.push(sample.crossing);
      agg.crossings.sort();
    }
  }

  /** Session aggregate list, sorted by street — what Lua sent to the server. */
  payload(): StreetAggregate[] {
    return [...this.streets.values()].sort((a, b) => a.street.localeCompare(b.street));
  }

  /** /roadsdump lines: " - Power St (Downtown, Atlanta) x12 elev 28.0..34.5" */
  dumpLines(): string[] {
    return this.payload().map((agg) => {
      const elev =
        agg.minGroundZ !== null && agg.maxGroundZ !== null
          ? ` elev ${agg.minGroundZ.toFixed(1)}..${agg.maxGroundZ.toFixed(1)}`
          : '';
      return ` - ${agg.street} (${agg.zone}, ${agg.city}) x${agg.samples}${elev}`;
    });
  }
}

/** Merge one aggregate into the cumulative map. Mirrors Lua mergeInto(). */
export function mergeInto(map: RoadsMap, entry: StreetAggregate): void {
  const key = aggregateKey(entry.street, entry.zone, entry.city);
  const cur = map[key];
  if (!cur) {
    map[key] = structuredClone(entry);
    return;
  }
  cur.samples += entry.samples;
  if (entry.minX < cur.minX) cur.minX = entry.minX;
  if (entry.maxX > cur.maxX) cur.maxX = entry.maxX;
  if (entry.minY < cur.minY) cur.minY = entry.minY;
  if (entry.maxY > cur.maxY) cur.maxY = entry.maxY;
  if (entry.minGroundZ !== null && (cur.minGroundZ === null || entry.minGroundZ < cur.minGroundZ)) {
    cur.minGroundZ = entry.minGroundZ;
  }
  if (entry.maxGroundZ !== null && (cur.maxGroundZ === null || entry.maxGroundZ > cur.maxGroundZ)) {
    cur.maxGroundZ = entry.maxGroundZ;
  }
  for (const name of entry.crossings) {
    if (!cur.crossings.includes(name)) cur.crossings.push(name);
  }
  cur.crossings.sort();
}

/** Merge a whole session payload into the cumulative map (in place). */
export function mergeSession(map: RoadsMap, payload: StreetAggregate[]): RoadsMap {
  for (const entry of payload) mergeInto(map, entry);
  return map;
}

/** F8-console CSV line, byte-compatible with the Lua print format. */
export function sampleToCsv(s: Sample): string {
  const ground = s.groundZ === null ? '?' : s.groundZ.toFixed(2);
  return `[roads] ${s.reason},${s.x.toFixed(1)},${s.y.toFixed(1)},${s.vehicleZ.toFixed(2)},${ground},${s.street},${s.crossing},${s.zone},${s.city},${s.speedKmh.toFixed(0)}`;
}
