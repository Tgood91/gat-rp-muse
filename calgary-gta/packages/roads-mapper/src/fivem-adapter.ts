// FiveM adapter: wraps GTA natives for a JS client resource.
// This is the ONLY file that knows FiveM exists. Swap it for the
// simulator adapter and the same mapper core runs in the Muse app.
//
// Native signatures follow the FiveM JS runtime (multi-return natives
// come back as arrays). Declared locally so this package needs no
// @citizenfx/client dependency to type-check; add that package later
// if you want full native typings.

import type { GameAdapter } from './adapter.ts';

declare function PlayerPedId(): number;
declare function GetVehiclePedIsIn(ped: number, lastVehicle: boolean): number;
declare function GetEntityCoords(entity: number): { x: number; y: number; z: number };
declare function GetStreetNameAtCoord(x: number, y: number, z: number): [number, number];
declare function GetStreetNameFromHashKey(hash: number): string;
declare function GetGroundZFor_3dCoord(x: number, y: number, z: number, ignoreWater: boolean): [boolean, number];
declare function GetNameOfZone(x: number, y: number, z: number): string;
declare function GetEntitySpeed(entity: number): number;
declare const exports: Record<string, Record<string, (...args: unknown[]) => unknown>>;

export function createFiveMAdapter(): GameAdapter {
  const vehicle = () => GetVehiclePedIsIn(PlayerPedId(), false);
  return {
    vehiclePos() {
      const veh = vehicle();
      return veh === 0 ? null : GetEntityCoords(veh);
    },
    streetNameAt(x, y, z) {
      const [streetHash, crossingHash] = GetStreetNameAtCoord(x, y, z);
      return {
        street: streetHash !== 0 ? GetStreetNameFromHashKey(streetHash) : '',
        crossing: crossingHash !== 0 ? GetStreetNameFromHashKey(crossingHash) : '',
      };
    },
    groundZAt(x, y, z) {
      const [found, groundZ] = GetGroundZFor_3dCoord(x, y, z, false);
      return found ? groundZ : null;
    },
    zoneAt: (x, y, z) => GetNameOfZone(x, y, z),
    cityAt(x, y) {
      // world resource export when running (returns [cityId, displayName]);
      // fall back to the zone name — same behaviour as the Lua pcall.
      try {
        const result = exports.world.GetCurrentCity() as [unknown, unknown];
        if (result && typeof result[1] === 'string') return result[1];
      } catch {
        /* world resource not running */
      }
      return GetNameOfZone(x, y, 0.0);
    },
    speedKmh() {
      const veh = vehicle();
      return veh === 0 ? 0 : GetEntitySpeed(veh) * 3.6;
    },
    log: (line) => console.log(line),
  };
}
