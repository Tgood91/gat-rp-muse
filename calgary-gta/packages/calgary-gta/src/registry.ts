// Gatekeeper registries (Lesson 13/14 pattern) — same validation as Lua:
// label required, required field present (0 counts, nil/undefined doesn't),
// duplicate key rejected. Firearms additionally need a registered/base ammoType,
// so ammo MUST register before firearms.
import { BASE_AMMO_TYPES, STOCK_VEHICLES } from './data.ts';
import { vec3, type Ammo, type Armour, type Firearm, type Registries, type Vehicle, type Vendor } from './types.ts';

export const emptyRegistries = (): Registries => ({ vendors: {}, vehicles: {}, armour: {}, ammo: {}, firearms: {} });

function addToRegistry<T extends { label: string }>(
  registry: Record<string, T>, key: string, data: T | null | undefined, requiredField: keyof T,
): boolean {
  if (!data || !data.label || data[requiredField] == null || registry[key] != null) return false;
  registry[key] = data;
  return true;
}

export class Gatekeeper {
  readonly registries: Registries = emptyRegistries();
  addVendor(key: string, data: Vendor): boolean { return addToRegistry(this.registries.vendors, key, data, 'sells'); }
  addVehicle(key: string, data: Vehicle): boolean { return addToRegistry(this.registries.vehicles, key, data, 'price'); }
  addArmour(key: string, data: Armour): boolean { return addToRegistry(this.registries.armour, key, data, 'protection'); }
  addAmmo(key: string, data: Ammo): boolean { return addToRegistry(this.registries.ammo, key, data, 'pricePerBox'); }
  addFirearm(key: string, data: Firearm): boolean {
    if (!data || !data.ammoType) return false;
    if (!this.registries.ammo[data.ammoType] && !BASE_AMMO_TYPES[data.ammoType]) return false;
    return addToRegistry(this.registries.firearms, key, data, 'capacity');
  }
}

/** Section 5 of the Lua: ammo -> armour -> firearms -> vendors -> vehicles. */
export function createDefaultGatekeeper(): Gatekeeper {
  const g = new Gatekeeper();

  // A. Ammo first, so the firearm gatekeeper can validate ammoType.
  g.addAmmo('ammo_9mm', { label: '9mm Ammo Box (30rds)', weight: 0.4, usable: true, weaponGroup: 'pistol', roundsPerBox: 30, pricePerBox: 120 });
  g.addAmmo('ammo_223', { label: '.223 Rifle Box (30rds)', weight: 0.6, usable: true, weaponGroup: 'rifle', roundsPerBox: 30, pricePerBox: 260 });
  g.addAmmo('ammo_762', { label: '7.62x39 Draco Box (30rds)', weight: 0.7, usable: true, weaponGroup: 'rifle', roundsPerBox: 30, pricePerBox: 290 });
  g.addAmmo('ammo_12g', { label: '12-Gauge Shells (12rds)', weight: 0.5, usable: true, weaponGroup: 'shotgun', roundsPerBox: 12, pricePerBox: 150 });

  // B. Armour
  g.addArmour('kevlarvest', { label: 'Ballistic Kevlar Vest', price: 1800, protection: 50, weight: 3.0 });
  g.addArmour('ceramicCarrier', { label: 'Ceramic Plate Carrier', price: 3200, protection: 80, weight: 5.5 });

  // C. Firearms (hash = FiveM backtick name as string; adapter hashes)
  g.addFirearm('glock19', { label: 'Glock 19', hash: 'WEAPON_COMBATPISTOL', group: 'pistol', ammoType: 'ammo_9mm', capacity: 18, maxReserveMags: 3, price: 3200, weight: 1.2 });
  // QUIRK (kept): machete carries ammo_9mm placeholder; capacity 0 skips ammo logic.
  g.addFirearm('machete', { label: 'Machete', hash: 'WEAPON_MACHETE', group: 'melee', ammoType: 'ammo_9mm', capacity: 0, maxReserveMags: 0, price: 650, weight: 1.5 });
  g.addFirearm('blackdraco', { label: 'Mythical Black Draco', hash: 'WEAPON_COMPACTRIFLE', group: 'rifle', ammoType: 'ammo_762', capacity: 32, maxReserveMags: 3, price: 14500, weight: 3.5 });
  g.addFirearm('mini223', { label: 'Mini .223 Rifle', hash: 'WEAPON_CARBINERIFLE', group: 'rifle', ammoType: 'ammo_223', capacity: 16, maxReserveMags: 4, price: 18500, weight: 3.0 });

  // D. Vendors
  g.addVendor('general_247', { label: '24/7 Convenience Store', account: 'cash',
    sells: ['water', 'sandwich', 'coffee', 'donut', 'phone', 'radio', 'bandage'],
    prices: { water: 5, sandwich: 8, coffee: 6, donut: 5, phone: 250, radio: 350, bandage: 45 },
    locations: { '1017': vec3(-480.0, -7331.2, 31.0), '312': vec3(-2980.0, -6410.0, 33.0), MOUNT: vec3(-6500.0, -6510.0, 35.0) } });
  g.addVendor('hardware_depot', { label: 'YouTool Hardware & Auto', account: 'cash',
    sells: ['repairkit', 'toolbox', 'fuelcan', 'lockpick', 'rightturbo'],
    prices: { repairkit: 450, toolbox: 750, fuelcan: 120, lockpick: 180, rightturbo: 4500 },
    locations: { '1017': vec3(-5134.0, -7132.0, 31.0), '312': vec3(-3570.0, -6132.0, 32.0), MOUNT: vec3(-7420.0, -6720.0, 36.0) } });
  g.addVendor('shady_plug', { label: 'Back-Alley Street Plug', account: 'cash', hiddenBlip: true,
    sells: ['lockpick', 'grapeblunt', 'halfhalf', 'bearspray', 'kevlarvest'],
    prices: { lockpick: 150, grapeblunt: 75, halfhalf: 120, bearspray: 250, kevlarvest: 1800 },
    locations: { '1017': vec3(-5816.6, -6935.8, 31.0), '312': vec3(-1620.0, -6396.0, 32.0) } });
  g.addVendor('firearm_dealer_retail', { label: 'Calgary Arms & Outfitters', account: 'bank',
    sells: ['machete', 'glock19', 'kevlarvest', 'ceramicCarrier'],
    prices: { machete: 650, glock19: 3200, kevlarvest: 2000, ceramicCarrier: 3200 },
    locations: { '1017': vec3(-220.0, -7280.0, 31.0), '312': vec3(-2500.0, -6908.0, 33.0), MOUNT: vec3(-7510.0, -6284.0, 38.1) } });
  g.addVendor('firearm_dealer_blackmarket', { label: 'Underground Arms Broker', account: 'cash', hiddenBlip: true,
    sells: ['glock19', 'blackdraco', 'mini223', 'ceramicCarrier'],
    prices: { glock19: 2800, blackdraco: 14500, mini223: 18500, ceramicCarrier: 2900 },
    locations: { '1017': vec3(-4865.8, -7165.2, 31.0), '312': vec3(-3400.0, -7240.0, 32.0) } });
  g.addVendor('ammunition_dealer', { label: 'Munitions & Reloading Supply', account: 'cash',
    sells: ['ammo'], // category key: all registered ammo types
    prices: { ammo_9mm: 120, ammo_223: 260, ammo_762: 290, ammo_12g: 150 },
    locations: { '1017': vec3(-203.8, -7280.0, 31.0), '312': vec3(-2485.0, -6908.0, 33.0), MOUNT: vec3(-7560.0, -7420.0, 37.0) } });

  // E. Vehicles
  for (const v of STOCK_VEHICLES) g.addVehicle(v.model, v);
  return g;
}
