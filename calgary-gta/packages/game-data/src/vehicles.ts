// Vehicle catalog — generated from server/resources/[gameplay]/vehicles/shared/catalog.lua
// on 2026-12-10 by regex extraction (no hand transcription). The Lua file remains
// the in-game source until the vehicles resource itself ports; regenerate or
// hand-edit both together. Emergency entries are jobLocked: shown, never buyable.

export const VEHICLE_CLASSES = ['compacts', 'sedans', 'suvs', 'sports', 'super', 'muscle', 'motorcycles', 'work', 'vans', 'emergency', 'planes', 'boats'] as const;
export type VehicleClass = (typeof VEHICLE_CLASSES)[number];

export const VEHICLE_CLASS_LABELS: Record<VehicleClass, string> = {
  compacts: 'Compacts',
  sedans: 'Sedans',
  suvs: 'SUVs',
  sports: 'Sports',
  super: 'Super',
  muscle: 'Muscle',
  motorcycles: 'Motorcycles',
  work: 'Work',
  vans: 'Vans',
  emergency: 'Emergency',
  planes: 'Planes',
  boats: 'Boats',
};

export interface VehicleEntry {
  model: string;
  name: string;
  class: VehicleClass;
  price: number; // bank dollars
  jobLocked?: boolean;
}

export const VEHICLE_CATALOG: VehicleEntry[] = [
  { model: 'blista', name: 'Dinka Blista', class: 'compacts', price: 12000 },
  { model: 'panto', name: 'Benefactor Panto', class: 'compacts', price: 9000 },
  { model: 'issi2', name: 'Weeny Issi', class: 'compacts', price: 14000 },
  { model: 'asea', name: 'Declasse Asea', class: 'sedans', price: 15000 },
  { model: 'primo', name: 'Albany Primo', class: 'sedans', price: 16000 },
  { model: 'washington', name: 'Albany Washington', class: 'sedans', price: 18000 },
  { model: 'tailgater', name: 'Obey Tailgater', class: 'sedans', price: 22000 },
  { model: 'baller', name: 'Gallivanter Baller', class: 'suvs', price: 55000 },
  { model: 'cavalcade', name: 'Albany Cavalcade', class: 'suvs', price: 45000 },
  { model: 'dubsta', name: 'Benefactor Dubsta', class: 'suvs', price: 48000 },
  { model: 'granger', name: 'Declasse Granger', class: 'suvs', price: 35000 },
  { model: 'sultan', name: 'Karin Sultan', class: 'sports', price: 120000 },
  { model: 'elegy2', name: 'Annis Elegy RH8', class: 'sports', price: 110000 },
  { model: 'kuruma', name: 'Karin Kuruma', class: 'sports', price: 95000 },
  { model: 'jester', name: 'Dinka Jester', class: 'sports', price: 180000 },
  { model: 'gtr', name: 'GRT-777', class: 'sports', price: 77000 },
  { model: 'banshee', name: 'Bravado Banshee', class: 'sports', price: 160000 },
  { model: 'carbonizzare', name: 'Grotti Carbonizzare', class: 'sports', price: 195000 },
  { model: 'adder', name: 'Truffade Adder', class: 'super', price: 750000 },
  { model: 'zentorno', name: 'Pegassi Zentorno', class: 'super', price: 725000 },
  { model: 'turismo', name: 'Grotti Turismo R', class: 'super', price: 450000 },
  { model: 'dominator', name: 'Vapid Dominator', class: 'muscle', price: 65000 },
  { model: 'gauntlet', name: 'Bravado Gauntlet', class: 'muscle', price: 85000 },
  { model: 'sabreturbo', name: 'Declasse Sabre Turbo', class: 'muscle', price: 45000 },
  { model: 'vigero', name: 'Declasse Vigero', class: 'muscle', price: 38000 },
  { model: 'bati801', name: 'Pegassi Bati 801', class: 'motorcycles', price: 25000 },
  { model: 'akuma', name: 'Dinka Akuma', class: 'motorcycles', price: 18000 },
  { model: 'faggio', name: 'Pegassi Faggio', class: 'motorcycles', price: 8000 },
  { model: 'bison', name: 'Bravado Bison', class: 'work', price: 25000 },
  { model: 'bobcatxl', name: 'Vapid Bobcat XL', class: 'work', price: 28000 },
  { model: 'rebel', name: 'Karin Rebel', class: 'work', price: 30000 },
  { model: 'sandking', name: 'Vapid Sandking XL', class: 'work', price: 55000 },
  { model: 'burrito', name: 'Declasse Burrito', class: 'vans', price: 20000 },
  { model: 'rumpo', name: 'Bravado Rumpo', class: 'vans', price: 22000 },
  { model: 'police', name: 'Police Cruiser', class: 'emergency', price: 0, jobLocked: true },
  { model: 'police2', name: 'Police Cruiser (Buffalo)', class: 'emergency', price: 0, jobLocked: true },
  { model: 'sheriff', name: 'Sheriff Cruiser', class: 'emergency', price: 0, jobLocked: true },
  { model: 'ambulance', name: 'Ambulance', class: 'emergency', price: 0, jobLocked: true },
  { model: 'firetruk', name: 'Fire Truck', class: 'emergency', price: 0, jobLocked: true },
  { model: 'bush777', name: 'BUSH-777', class: 'planes', price: 95000 },
  { model: 'haul777', name: 'HAUL-777', class: 'planes', price: 850000 },
  { model: 'frgt777', name: 'FRGT-777', class: 'boats', price: 1500000 },
  { model: 'tug777', name: 'TUG-777', class: 'boats', price: 220000 },
];

/** Lookup by spawn name, built once from the list above (Lua: VehicleCatalog.ByModel). */
export const VEHICLE_BY_MODEL: Record<string, VehicleEntry> = Object.fromEntries(
  VEHICLE_CATALOG.map((entry) => [entry.model, entry]),
);
