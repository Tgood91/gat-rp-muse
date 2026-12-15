// Hire points + garage points.
// Ported 2026-12-10 from:
//   server/resources/[gameplay]/jobs/shared/config.lua
//   server/resources/[gameplay]/vehicles/shared/config.lua
// Hire points exist in BOTH cities; job ids/salaries identical everywhere.
// One garage per city, same garage in both places — the vehicle list is
// per character, so anything stored is available in Atlanta and Chicago.

import type { Vec3 } from './core.ts';

export interface JobPoint extends Vec3 {
  job: string;
  label: string;
}

export const JOB_POINTS: JobPoint[] = [
  // Atlanta
  { job: 'mechanic', label: 'Mechanic - LS Customs', x: -337.0, y: -136.0, z: 39.0 },
  { job: 'taxi', label: 'Taxi Driver - Downtown Cab', x: 894.0, y: -179.0, z: 74.7 },
  { job: 'police', label: 'LSPD Officer - Mission Row', x: 441.0, y: -982.0, z: 30.7 },
  { job: 'ems', label: 'Paramedic - Pillbox Hill', x: 298.0, y: -584.0, z: 43.3 },
  // Chicago (Paleto Bay) - all coords approx, tune in-game
  { job: 'mechanic', label: "Mechanic - Beeker's Garage (Chicago)", x: -70.0, y: 6406.0, z: 31.0 },
  { job: 'taxi', label: 'Taxi Driver - Paleto Main Street (Chicago)', x: -400.0, y: 6030.0, z: 33.0 },
  { job: 'police', label: 'Police Officer - Paleto Bay Sheriff (Chicago)', x: -448.0, y: 6011.0, z: 31.7 },
  { job: 'ems', label: 'Paramedic - Paleto Bay Medical (Chicago)', x: -245.0, y: 6325.0, z: 33.0 },
];

export interface GaragePoint extends Vec3 {
  city: string;
  label: string;
}

export const GARAGE = {
  points: [
    { city: 'atlanta', label: 'Garage - LSIA (Atlanta)', x: -1030.0, y: -2740.0, z: 20.1 },
    { city: 'chicago', label: 'Garage - Paleto Bay (Chicago)', x: -435.0, y: 6020.0, z: 33.0 }, // approx, tune in-game
  ] as GaragePoint[],
  // Dev tool: /veh <model> spawns any model as a throwaway preview.
  // Previews are never saved and never owned. Disable before public launch.
  previewEnabled: true,
} as const;
