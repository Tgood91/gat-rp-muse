// Roads mapper — shared types.
// Ported 2026-12-10 from the Lua draft
// (your_files/gta-rp-server/roads-logger-draft) as the proof-of-concept
// for moving the Lua frameworks to TypeScript. The shapes match the Lua
// aggregate table field-for-field, so roads-map.json written by either
// implementation is readable by the other.

export interface Sample {
  reason: 'tick' | 'street-change';
  x: number;
  y: number;
  vehicleZ: number;
  groundZ: number | null; // null when the ground probe found nothing
  street: string; // '' when off-road / unnamed
  crossing: string; // '' when no crossing street
  zone: string;
  city: string;
  speedKmh: number;
}

export interface StreetAggregate {
  street: string;
  zone: string;
  city: string;
  samples: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minGroundZ: number | null;
  maxGroundZ: number | null;
  crossings: string[]; // sorted, unique
}

/** Cumulative map, keyed by `street|zone|city` — same key as the Lua. */
export type RoadsMap = Record<string, StreetAggregate>;

export function aggregateKey(street: string, zone: string, city: string): string {
  return `${street}|${zone}|${city}`;
}
