// The adapter seam: everything the mapper needs from "the game".
// On a platform these wrap its natives; in the in-app simulator they read the
// simulated world; in tests they're stubs. The core logic in mapper.ts
// never knows which one it's talking to — that's the whole porting trick
// for the Lua frameworks: natives quarantined here, logic universal.

import { MapperSession, sampleToCsv } from './mapper.ts';
import type { Sample } from './types.ts';

export interface GameAdapter {
  /** Vehicle position, or null when the player isn't in a vehicle. */
  vehiclePos(): { x: number; y: number; z: number } | null;
  /** Street + crossing names at a position; '' when unnamed. */
  streetNameAt(x: number, y: number, z: number): { street: string; crossing: string };
  /** Collision ground height under a position; null when not found. */
  groundZAt(x: number, y: number, z: number): number | null;
  zoneAt(x: number, y: number, z: number): string;
  cityAt(x: number, y: number): string;
  speedKmh(): number;
  log(line: string): void;
}

/**
 * The sampling loop from the Lua client: every 2 seconds, sample with
 * reason 'street-change' when the street changed since last tick, else
 * 'tick'. Returns a stop function. Timer is injectable for tests/sim.
 */
export function startSampling(
  adapter: GameAdapter,
  session: MapperSession,
  opts: { intervalMs?: number; setTimer?: typeof setInterval; clearTimer?: typeof clearInterval } = {},
): () => void {
  const setTimer = opts.setTimer ?? setInterval;
  const clearTimer = opts.clearTimer ?? clearInterval;
  let lastStreet: string | null = null;

  const tick = () => {
    const pos = adapter.vehiclePos();
    if (!pos) return;
    const { street, crossing } = adapter.streetNameAt(pos.x, pos.y, pos.z);
    const reason = street !== lastStreet ? 'street-change' : 'tick';
    lastStreet = street;
    const sample: Sample = {
      reason,
      x: pos.x,
      y: pos.y,
      vehicleZ: pos.z,
      groundZ: adapter.groundZAt(pos.x, pos.y, pos.z),
      street,
      crossing,
      zone: adapter.zoneAt(pos.x, pos.y, pos.z),
      city: adapter.cityAt(pos.x, pos.y),
      speedKmh: adapter.speedKmh(),
    };
    session.record(sample);
    adapter.log(sampleToCsv(sample));
  };

  const handle = setTimer(tick, opts.intervalMs ?? 2000);
  return () => clearTimer(handle);
}
