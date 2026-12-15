// CalgaryGTA — plain data, ported verbatim from the Lua tables.
import { vec3, type City, type CityKey, type Job, type Operation, type Vehicle } from './types.ts';

export const CITIES: Record<CityKey, City> = {
  '1017': {
    code: '1017', name: 'Atlanta', region: 'south',
    districts: ['Stovall', 'Hollis', 'Fairline', 'Cotton Row', 'Bellwood', 'Terrace', 'Quarry', 'Primrose', 'Crystal Lake', 'Dunwood', 'Aspen', 'Birch', 'Larch', 'Dogwood', 'Jasper', 'Peachtree East', 'Birdsong'],
    spawn: vec3(-480.0, -7280.0, 31.0), // Jasper Ave / South Metro
  },
  '312': {
    code: '312', name: 'Chicago', region: 'north_coast',
    districts: ['Foundry Flats', 'Harrow Heights', 'Bayfront', 'Kestrel Park', 'Grande P', 'Eastgate', 'Saltwater Strand', 'Lighthouse Point'],
    spawn: vec3(-3000.0, -6000.0, 33.0), // Bayfront / North Harbor
  },
  MOUNT: {
    code: '770', name: 'Mount (Mt. Fuugee & GeePee)', region: 'geepee', enabled: true,
    districts: ['Pine Hollow', 'The West Woods', 'Copper Hills', 'Hunting Grounds', 'Hollow Creek Lumber Yard', 'Sundown Beach'],
    pois: {
      huntingGrounds: { label: 'West Woods Hunting Grounds', coords: vec3(-7580.0, -6350.0, 48.0), radius: 300.0 },
      antlerLodge: { label: 'Antler Lodge (Hunting)', coords: vec3(-7510.0, -6284.0, 38.1) },
      freightYard: { label: 'Freight Way & Container Rd', coords: vec3(-4696.0, -6500.0, 32.0) },
    },
    spawn: vec3(-6428.0, -6510.0, 35.0), // HODL St / Central Flats
  },
};

export const BASE_AMMO_TYPES: Record<string, boolean> = {
  ammo_9mm: true, ammo_223: true, ammo_762: true, ammo_12g: true,
};

export const JOBS: Record<string, Job> = {
  unemployed: { label: 'Unemployed / Welfare', salary: 50, whitelisted: false,
    grades: { 0: { name: 'Citizen', salary: 50 } },
    hirePoints: { '1017': vec3(-480.0, -7280.0, 31.0), '312': vec3(-2980.0, -6410.0, 33.0) } },
  taxi: { label: 'Calgary Metro Cab Co.', salary: 180, whitelisted: false,
    grades: { 0: { name: 'Rookie Driver', salary: 180 }, 1: { name: 'Senior Chauffeur', salary: 225 }, 2: { name: 'Dispatch Lead', salary: 265 } },
    hirePoints: { '1017': vec3(-415.0, -7331.2, 31.0), '312': vec3(-2740.0, -7670.0, 32.0) } },
  mechanic: { label: 'Foundry & Jasper Customs', salary: 220, whitelisted: false,
    grades: { 0: { name: 'Apprentice', salary: 220 }, 1: { name: 'Certified Tech', salary: 280 }, 2: { name: 'Shop Foreman', salary: 340 } },
    hirePoints: { '1017': vec3(-5235.2, -6900.2, 31.0), '312': vec3(-3570.0, -6132.0, 32.0) } },
  ems: { label: 'Emergency Medical Services', salary: 300, whitelisted: true,
    grades: { 0: { name: 'EMT Basic', salary: 300 }, 1: { name: 'Paramedic', salary: 360 }, 2: { name: 'Trauma Surgeon', salary: 420 }, 3: { name: 'Chief of EMS', salary: 480 } },
    hirePoints: { '1017': vec3(-980.0, -6720.0, 32.0), '312': vec3(-2100.0, -6440.0, 34.0) } },
  police: { label: 'Calgary GTA Police & Sheriff', salary: 320, whitelisted: true,
    grades: { 0: { name: 'Cadet', salary: 320 }, 1: { name: 'Officer / Deputy', salary: 385 }, 2: { name: 'Detective', salary: 450 }, 3: { name: 'Chief / Sheriff', salary: 525 } },
    hirePoints: { '1017': vec3(-3640.0, -6980.0, 31.5), '312': vec3(-3000.0, -6000.0, 33.0) } },
  trucker: { label: 'Freight Way Interstate Hauling', salary: 240, whitelisted: false,
    grades: { 0: { name: 'Local Hauler', salary: 240 }, 1: { name: 'Long-Haul Driver', salary: 310 }, 2: { name: 'Fleet Dispatcher', salary: 365 } },
    hirePoints: { '1017': vec3(-4344.0, -6440.0, 31.0), '312': vec3(-3400.0, -7240.0, 32.0), MOUNT: vec3(-4696.0, -6500.0, 32.0) } },
  lumberjack: { label: 'Hollow Creek & Copper Hills Logging', salary: 215, whitelisted: false,
    grades: { 0: { name: 'Timber Cutter', salary: 215 }, 1: { name: 'Mill Operator', salary: 270 } },
    hirePoints: { MOUNT: vec3(-6940.0, -6500.0, 36.0) } },
  hunter: { label: 'Antler Lodge Outfitters', salary: 200, whitelisted: false,
    grades: { 0: { name: 'Tracker', salary: 200 }, 1: { name: 'Master Guide', salary: 255 } },
    hirePoints: { MOUNT: vec3(-7510.0, -6284.0, 38.1) } },
  security: { label: 'Gruppe Sechs Armored', salary: 260, whitelisted: false,
    grades: { 0: { name: 'Armored Guard', salary: 260 }, 1: { name: 'Vault Escort', salary: 320 } },
    hirePoints: { '1017': vec3(-350.0, -7433.4, 31.0), '312': vec3(-2500.0, -6908.0, 33.0) } },
};

export const OPERATIONS: Record<string, Operation> = {
  freight_corridor: { id: 'freight_corridor', label: '1017 ↔ 312 Interstate Freight Run', type: 'legal', requiredJob: 'trucker', minPolice: 0, cooldownSec: 900, requiredItems: [], payout: { account: 'bank', min: 900, max: 1450 } },
  timber_haul: { id: 'timber_haul', label: 'Hollow Creek to Foundry Flats Timber Haul', type: 'legal', requiredJob: 'lumberjack', minPolice: 0, cooldownSec: 720, requiredItems: [{ item: 'toolbox', count: 1, consume: false }], payout: { account: 'bank', min: 750, max: 1200 } },
  west_woods_hunt: { id: 'west_woods_hunt', label: 'West Woods Big Game Contract', type: 'legal', requiredJob: 'hunter', minPolice: 0, cooldownSec: 600, requiredItems: [{ item: 'machete', count: 1, consume: false }], payout: { account: 'cash', min: 650, max: 1100 } },
  armored_reserve: { id: 'armored_reserve', label: 'Armored Reserve Transit (1017 ↔ 312)', type: 'legal', requiredJob: 'security', minPolice: 0, cooldownSec: 1200, requiredItems: [{ item: 'radio', count: 1, consume: false }], payout: { account: 'bank', min: 1150, max: 1700 } },
  corner_store_heist: { id: 'corner_store_heist', label: '24/7 Safe & Register Crack', type: 'illegal', blockedJobs: { police: true, ems: true }, minPolice: 2, cooldownSec: 1800, requiredItems: [{ item: 'lockpick', count: 1, consume: true }], payout: { account: 'cash', min: 1250, max: 2850 }, rewardItems: [{ item: 'grapeblunt', count: 1, chance: 0.35 }] },
  mount_contraband: { id: 'mount_contraband', label: 'Mt. Fuugee & Copper Hills Contraband Drop', type: 'illegal', blockedJobs: { police: true, ems: true }, minPolice: 3, cooldownSec: 2700, requiredItems: [{ item: 'phone', count: 1, consume: false }, { item: 'fuelcan', count: 1, consume: true }], payout: { account: 'cash', min: 3600, max: 6600 }, rewardItems: [{ item: 'ammo_9mm', count: 2, chance: 0.50 }, { item: 'kevlarvest', count: 1, chance: 0.20 }] },
};

/** All 38 stock models from VEHICLES.md + custom fleet, as pasted. */
export const STOCK_VEHICLES: Vehicle[] = [
  { model: 'panto', label: 'Benefactor Panto', class: 'Compact', price: 9000 },
  { model: 'blista', label: 'Dinka Blista', class: 'Compact', price: 12000 },
  { model: 'issi2', label: 'Weeny Issi', class: 'Compact', price: 14000 },
  { model: 'asea', label: 'Declasse Asea', class: 'Sedan', price: 15000 },
  { model: 'primo', label: 'Albany Primo', class: 'Sedan', price: 16000 },
  { model: 'washington', label: 'Albany Washington', class: 'Sedan', price: 18000 },
  { model: 'tailgater', label: 'Obey Tailgater', class: 'Sedan', price: 22000 },
  { model: 'granger', label: 'Declasse Granger', class: 'SUV', price: 35000 },
  { model: 'cavalcade', label: 'Albany Cavalcade', class: 'SUV', price: 45000 },
  { model: 'dubsta', label: 'Benefactor Dubsta', class: 'SUV', price: 48000 },
  { model: 'baller', label: 'Gallivanter Baller', class: 'SUV', price: 55000 },
  { model: 'bison', label: 'Bravado Bison', class: 'Work', price: 25000 },
  { model: 'bobcatxl', label: 'Vapid Bobcat XL', class: 'Work', price: 28000 },
  { model: 'rebel', label: 'Karin Rebel', class: 'Work', price: 30000 },
  { model: 'sandking', label: 'Vapid Sandking XL', class: 'Work', price: 55000 },
  { model: 'burrito', label: 'Declasse Burrito', class: 'Van', price: 20000 },
  { model: 'rumpo', label: 'Bravado Rumpo', class: 'Van', price: 22000 },
  { model: 'vigero', label: 'Declasse Vigero', class: 'Muscle', price: 38000 },
  { model: 'sabreturbo', label: 'Declasse Sabre Turbo', class: 'Muscle', price: 45000 },
  { model: 'dominator', label: 'Vapid Dominator', class: 'Muscle', price: 65000 },
  { model: 'gauntlet', label: 'Bravado Gauntlet', class: 'Muscle', price: 85000 },
  { model: 'kuruma', label: 'Karin Kuruma', class: 'Sports', price: 95000 },
  { model: 'elegy2', label: 'Annis Elegy RH8', class: 'Sports', price: 110000 },
  { model: 'sultan', label: 'Karin Sultan', class: 'Sports', price: 120000 },
  { model: 'banshee', label: 'Bravado Banshee', class: 'Sports', price: 160000 },
  { model: 'jester', label: 'Dinka Jester', class: 'Sports', price: 180000 },
  { model: 'carbonizzare', label: 'Grotti Carbonizzare', class: 'Sports', price: 195000 },
  { model: 'turismo', label: 'Grotti Turismo R', class: 'Super', price: 450000 },
  { model: 'zentorno', label: 'Pegassi Zentorno', class: 'Super', price: 725000 },
  { model: 'adder', label: 'Truffade Adder', class: 'Super', price: 750000 },
  { model: 'faggio', label: 'Pegassi Faggio', class: 'Motorcycle', price: 8000 },
  { model: 'akuma', label: 'Dinka Akuma', class: 'Motorcycle', price: 18000 },
  { model: 'bati801', label: 'Pegassi Bati 801', class: 'Motorcycle', price: 25000 },
  { model: 'police', label: 'Police Cruiser', class: 'Emergency', price: 0, jobLocked: true, allowedJobs: ['police'] },
  { model: 'police2', label: 'Police Cruiser (Buffalo)', class: 'Emergency', price: 0, jobLocked: true, allowedJobs: ['police'] },
  { model: 'sheriff', label: 'Sheriff Cruiser', class: 'Emergency', price: 0, jobLocked: true, allowedJobs: ['police'] },
  { model: 'ambulance', label: 'Ambulance', class: 'Emergency', price: 0, jobLocked: true, allowedJobs: ['ems'] },
  { model: 'firetruk', label: 'Fire Truck', class: 'Emergency', price: 0, jobLocked: true, allowedJobs: ['ems', 'police'] },
];
