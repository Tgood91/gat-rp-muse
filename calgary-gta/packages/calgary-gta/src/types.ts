// CalgaryGTA — shared types. Ported 2026-12-13 from the Lua paste.
// Shapes match the Lua tables field-for-field where practical.
// vector3(x,y,z) -> {x,y,z}; FiveM backtick hash `WEAPON_X` -> string 'WEAPON_X'
// (adapter hashes it; core never touches natives).

export interface Vec3 { x: number; y: number; z: number }
export const vec3 = (x: number, y: number, z: number): Vec3 => ({ x, y, z });

/** City keys as in Lua: '1017' Atlanta, '312' Chicago, 'MOUNT' Mt. Fuugee/GeePee (code '770'). */
export type CityKey = '1017' | '312' | 'MOUNT';
export type Account = 'cash' | 'bank';

export interface Poi { label: string; coords: Vec3; radius?: number }
export interface City {
  code: string; name: string; region: string; enabled?: boolean;
  districts: string[]; pois?: Record<string, Poi>; spawn: Vec3;
}

export interface JobGrade { name: string; salary: number }
export interface Job {
  label: string; salary: number; whitelisted: boolean;
  grades: Record<number, JobGrade>;
  hirePoints: Partial<Record<CityKey, Vec3>>;
}

export interface OpItemReq { item: string; count: number; consume: boolean }
export interface OpReward { item: string; count: number; chance: number }
export interface Operation {
  id: string; label: string; type: 'legal' | 'illegal';
  requiredJob?: string; blockedJobs?: Record<string, boolean>;
  minPolice: number; cooldownSec: number;
  requiredItems: OpItemReq[];
  payout: { account: Account; min: number; max: number };
  rewardItems?: OpReward[];
}

export interface Vendor {
  label: string; account: Account; hiddenBlip?: boolean;
  sells: string[]; // may contain category key 'ammo' = all registered ammo
  prices: Record<string, number>;
  locations: Partial<Record<CityKey, Vec3>>;
}
export interface Vehicle {
  model: string; label: string; class: string; price: number;
  jobLocked?: boolean; allowedJobs?: string[];
}
export interface Armour { label: string; price: number; protection: number; weight: number }
export interface Ammo {
  label: string; weight: number; usable: boolean; weaponGroup: string;
  roundsPerBox: number; pricePerBox: number;
}
export interface Firearm {
  label: string; hash: string; group: string; ammoType: string;
  capacity: number; maxReserveMags: number; price: number; weight: number;
}

export interface Registries {
  vendors: Record<string, Vendor>;
  vehicles: Record<string, Vehicle>;
  armour: Record<string, Armour>;
  ammo: Record<string, Ammo>;
  firearms: Record<string, Firearm>;
}

export interface PlayerState { job: string; jobGrade: number; license: string }

/** Ports: everything core needs from the game. Adapter implements these
 *  over FiveM exports/events; tests use in-memory stubs. */
export interface Ports {
  inventory: {
    getItemCount(src: number, item: string): number;
    removeItem(src: number, item: string, count: number): boolean;
    addItem(src: number, item: string, count: number): boolean;
    canCarry(src: number, item: string, count: number): boolean;
  };
  economy: {
    removeMoney(src: number, account: Account, amount: number): boolean;
    addMoney(src: number, account: Account, amount: number): void;
  };
  player: {
    getPlayer(src: number): PlayerState | null;
    setPlayer(src: number, patch: Partial<PlayerState>): void;
  };
  notify(src: number, title: string, msg: string): void;
  /** TriggerClientEvent('gta:weapons:setAmmo', src, hash, total) in FiveM. */
  setClientAmmo(src: number, weaponHash: string, totalAmmo: number): void;
}

/** Mutable server state, as Lua locals ammoState / opCooldowns. */
export interface ServerState {
  ammoState: Record<number, Record<string, number>>; // [source][weaponKey] = rounds
  opCooldowns: Record<string, number>;               // [`${opId}:${license}`] = unix sec
}
export const newServerState = (): ServerState => ({ ammoState: {}, opCooldowns: {} });
