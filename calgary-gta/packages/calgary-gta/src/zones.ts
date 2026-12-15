// Client blips & [E] interaction zones — pure logic.
// Ported from Tanaz's 2026-12-13 16:47 CST Lua paste; blip styles, ops hub
// labels/coords, zone radii and zone labels are the paste's exact values.
// Natives live in adapter.ts.
import { JOBS, OPERATIONS } from './data.ts';
import { vec3, type Job, type Registries, type Vec3, type Vendor } from './types.ts';

export interface BlipStyle { sprite: number; color: number; scale: number }

/** Blip styles by kind — exact Lua BlipStyle table. */
export const BLIP_STYLES: Record<string, BlipStyle> = {
  job:     { sprite: 407, color: 3, scale: 0.75 }, // Briefcase / Job center
  ops:     { sprite: 586, color: 1, scale: 0.80 }, // Target / Field Ops
  vendor:  { sprite: 52,  color: 2, scale: 0.70 }, // Dollar / Store
  armoury: { sprite: 110, color: 6, scale: 0.80 }, // Firearm / Dealer
  ammo:    { sprite: 150, color: 5, scale: 0.75 }, // Ammo / Munitions
};

export type ZoneAction =
  | { kind: 'setJob'; jobId: string }
  | { kind: 'buy'; vendorId: string; itemName: string }
  | { kind: 'completeOp'; opId: string };

export interface InteractionZone {
  id: string;
  kind: 'job' | 'vendor' | 'ops';
  label: string;
  coords: Vec3;
  radius: number;
  styleKey: string;
  /** null when hiddenBlip — zone still works, no map blip (Lua parity). */
  blip: BlipStyle | null;
  /** Map blip name (Lua: vendor.label / hub.label / job zone label). */
  blipLabel: string;
  prompt: string; // [E] prompt text
  action: ZoneAction;
}

/** Ops hubs: one [E] point per op. QUIRKS (Lua parity): triggering a hub
 *  fires gta:ops:complete instantly — no travel/objective step — and
 *  armored_reserve has NO hub, so it can't be started from the map at all. */
export const OPS_HUBS: Array<{ opId: string; label: string; coords: Vec3 }> = [
  { opId: 'freight_corridor', label: 'Freight Dispatch (1017 ↔ 312)', coords: vec3(-4696.0, -6500.0, 32.0) },
  { opId: 'timber_haul', label: 'Lumber Dispatch (MOUNT)', coords: vec3(-6940.0, -6500.0, 36.0) },
  { opId: 'west_woods_hunt', label: 'Hunting Contract (MOUNT)', coords: vec3(-7510.0, -6284.0, 38.1) },
  { opId: 'corner_store_heist', label: '24/7 Safe Job (Street)', coords: vec3(-480.0, -7331.2, 31.0) },
  { opId: 'mount_contraband', label: 'Mount Contraband Drop', coords: vec3(-7560.0, -7420.0, 37.0) },
  // armored_reserve: intentionally absent (quirk)
];

export function vendorStyleKey(vendorId: string): string {
  if (vendorId.includes('firearm')) return 'armoury';
  if (vendorId.includes('ammo') || vendorId.includes('ammu')) return 'ammo'; // ammunition_dealer: NOTE 'ammunition' does NOT contain 'ammo' — a plain includes('ammo') check misses it
  return 'vendor';
}

/** What [E] at a vendor actually buys. QUIRK (Lua parity): only the FIRST
 *  sells item — no shop menu — and the ammo dealer's sells list is the
 *  'ammo' category key, so the Lua hardcodes ammo_9mm. */
export function vendorZoneItem(vendorId: string, vendor: Vendor): string {
  if (vendorId.includes('ammo') || vendorId.includes('ammu')) return 'ammo_9mm';
  return vendor.sells[0];
}

export function buildInteractionZones(
  reg: Registries,
  jobs: Record<string, Job> = JOBS,
  opsHubs: typeof OPS_HUBS = OPS_HUBS,
): InteractionZone[] {
  const zones: InteractionZone[] = [];

  // Vendor + ops zones first; job blips/zones are built in a second loop
  // (Lua parity — job blips created after vendor/ops blips).
  for (const [vendorId, vendor] of Object.entries(reg.vendors)) {
    const styleKey = vendorStyleKey(vendorId);
    const itemName = vendorZoneItem(vendorId, vendor);
    for (const [city, coords] of Object.entries(vendor.locations)) {
      if (!coords) continue;
      const label = `Shop: ${vendor.label}`;
      zones.push({
        id: `vendor:${vendorId}:${city}`, kind: 'vendor', label,
        coords, radius: 2.0, styleKey,
        blip: vendor.hiddenBlip ? null : BLIP_STYLES[styleKey],
        blipLabel: vendor.label,
        prompt: `[E] ${label}`,
        action: { kind: 'buy', vendorId, itemName },
      });
    }
  }

  for (const hub of opsHubs) {
    if (!OPERATIONS[hub.opId]) continue;
    const label = `Start Op: ${hub.label}`;
    zones.push({
      id: `ops:${hub.opId}`, kind: 'ops', label, coords: hub.coords,
      radius: 2.5, styleKey: 'ops', blip: BLIP_STYLES.ops,
      blipLabel: hub.label,
      prompt: `[E] ${label}`,
      action: { kind: 'completeOp', opId: hub.opId },
    });
  }

  // Second loop: job hire zones from Jobs.hirePoints (one per city point).
  for (const [jobId, job] of Object.entries(jobs)) {
    for (const [city, coords] of Object.entries(job.hirePoints)) {
      if (!coords) continue;
      const label = `Hire: ${job.label} ($${job.salary})`;
      zones.push({
        id: `job:${jobId}:${city}`, kind: 'job', label, coords,
        radius: 2.0, styleKey: 'job', blip: BLIP_STYLES.job,
        blipLabel: label,
        prompt: `[E] ${label}`,
        action: { kind: 'setJob', jobId },
      });
    }
  }
  return zones;
}

export const distance = (a: Vec3, b: Vec3): number =>
  Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

/** Nearest zone whose radius contains pos (prompt range), or null.
 *  Pure: adapter feeds player coords each tick. */
export function nearestZone(zones: InteractionZone[], pos: Vec3): InteractionZone | null {
  let best: InteractionZone | null = null;
  let bestDist = Infinity;
  for (const zone of zones) {
    const d = distance(pos, zone.coords);
    if (d <= zone.radius && d < bestDist) { best = zone; bestDist = d; }
  }
  return best;
}

/** Nearest zone within draw distance (marker/text range), or null. */
export function nearestZoneWithin(
  zones: InteractionZone[], pos: Vec3, maxDist: number,
): { zone: InteractionZone; dist: number } | null {
  let best: { zone: InteractionZone; dist: number } | null = null;
  for (const zone of zones) {
    const d = distance(pos, zone.coords);
    if (d <= maxDist && (!best || d < best.dist)) best = { zone, dist: d };
  }
  return best;
}
