// Core config + two-city world + zone lookup + utils.
// Ported 2026-12-10 from:
//   server/resources/[core]/core/shared/config.lua
//   server/resources/[core]/core/shared/utils.lua
//   server/resources/[core]/world/shared/zone.lua
// ApiUrl/ApiSecret were GetConvar() reads in Lua — platform config, not
// game data — so they stay with the adapter/env layer, not here.

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface SpawnPoint extends Vec3 {
  heading: number;
}

export const CORE = {
  serverName: 'Los Santos RP',
  startingCash: 500,
  startingBank: 2500,
  paycheckIntervalMs: 1000 * 60 * 30, // 30 minutes
  spawn: { x: -1037.8, y: -2738.6, z: 20.1, heading: 330.0 } as SpawnPoint, // LSIA
} as const;

export interface JobDef {
  label: string;
  salary: number;
}

/** Job ids and salaries are identical in both cities — only hire points differ. */
export const JOBS: Record<string, JobDef> = {
  unemployed: { label: 'Unemployed', salary: 50 },
  mechanic: { label: 'Mechanic', salary: 220 },
  taxi: { label: 'Taxi Driver', salary: 180 },
  ems: { label: 'Paramedic', salary: 300 },
  police: { label: 'LSPD Officer', salary: 320 },
};

export interface City {
  id: string;
  name: string;
  style: string;
  center: Vec3;
  radius: number;
  spawn: SpawnPoint;
}

/** Everything outside both city radii is GeePee (Mt. Fuugee included). */
export const COUNTRY_NAME = 'GeePee';

// Two-city world: ONE map, two city zones, GeePee countryside and
// Mt. Fuugee between them. Both cities share the one inventory, economy
// and jobs config; only locations and flavour differ per city.
export const CITIES: Record<string, City> = {
  atlanta: {
    id: 'atlanta',
    name: 'Atlanta',
    style: 'Los Santos metro (south) - sprawling southern metro, freeways, heat',
    center: { x: 200.0, y: -900.0, z: 30.0 },
    radius: 2600.0,
    spawn: CORE.spawn, // LSIA
  },
  chicago: {
    id: 'chicago',
    name: 'Chicago',
    style: 'Paleto Bay / north coast - lakeside, northern, industrial',
    center: { x: -320.0, y: 6150.0, z: 33.0 }, // approx, tune in-game
    radius: 1100.0,
    spawn: { x: -450.0, y: 6015.0, z: 33.0, heading: 90.0 }, // approx: Paleto Bay town center
  },
};

/**
 * Pure zone lookup (Lua: GetZoneAt). Returns the city whose radius
 * contains (x, y), or null outside both cities — the country between.
 * Note: Lua iterated pairs() (unordered); radii don't overlap, so order
 * cannot change the result.
 */
export function getZoneAt(x: number, y: number): City | null {
  for (const city of Object.values(CITIES)) {
    const dx = x - city.center.x;
    const dy = y - city.center.y;
    if (dx * dx + dy * dy <= city.radius * city.radius) return city;
  }
  return null;
}

/** Display name for a point: city name, or country fallback (Lua: GetZoneNameAt). */
export function getZoneNameAt(x: number, y: number): string {
  return getZoneAt(x, y)?.name ?? COUNTRY_NAME;
}

// --- Utils (Lua: core/shared/utils.lua) ---

/** Lua: math.floor(n + 0.5). Note: rounds -1.5 to -1, unlike Math.round. */
export function round(n: number): number {
  return Math.floor(n + 0.5);
}

/**
 * Lua FormatMoney: '$' + thousands grouping. Ported algorithm-for-
 * algorithm, including its negative behaviour ("$-1,234").
 */
export function formatMoney(n: number): string {
  const s = String(n);
  const reversed = [...s].reverse().join('');
  const grouped = reversed.replace(/(\d\d\d)/g, '$1,');
  const unreversed = [...grouped].reverse().join('');
  return '$' + unreversed.replace(/^,/, '');
}

/**
 * Lua Utils.Identifier(source, kind) read GetPlayerIdentifiers — a native,
 * so the pure half is ported: find `kind:...` in an identifier list.
 * The adapter supplies the list.
 */
export function findIdentifier(identifiers: string[], kind: string): string | null {
  const prefix = kind + ':';
  for (const id of identifiers) {
    if (id.startsWith(prefix)) return id;
  }
  return null;
}
