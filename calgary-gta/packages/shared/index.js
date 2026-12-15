// Single source of truth shared by the Next.js app, the Node API and (mirrored) the Lua config.
export const JOBS = [
  { id: 'unemployed', label: 'Unemployed', grade: 0, salary: 50 },
  { id: 'mechanic', label: 'Mechanic', grade: 1, salary: 220 },
  { id: 'taxi', label: 'Taxi Driver', grade: 1, salary: 180 },
  { id: 'ems', label: 'Paramedic', grade: 1, salary: 300 },
  { id: 'police', label: 'LSPD Officer', grade: 1, salary: 320 },
];
export const ECONOMY = { startingCash: 500, startingBank: 2500, paycheckIntervalMin: 30 };
// Mirrored in server/resources/[gameplay]/inventory/shared/items.lua - change both together.
// weight is per single item, in kg. `effect`/`amount` only exist on usable items.
export const ITEMS = [
  { id: 'water', label: 'Water Bottle', weight: 0.5, usable: true, effect: 'drink', amount: 25 },
  { id: 'sandwich', label: 'Sandwich', weight: 0.3, usable: true, effect: 'eat', amount: 35 },
  { id: 'coffee', label: 'Coffee', weight: 0.3, usable: true, effect: 'drink', amount: 15 },
  { id: 'donut', label: 'Donut', weight: 0.2, usable: true, effect: 'eat', amount: 15 },
  { id: 'bandage', label: 'Bandage', weight: 0.1, usable: true, effect: 'heal', amount: 25 },
  { id: 'medkit', label: 'First Aid Kit', weight: 1.5, usable: true, effect: 'heal', amount: 100 },
  { id: 'phone', label: 'Phone', weight: 0.2, usable: false },
  { id: 'radio', label: 'Radio', weight: 0.4, usable: false },
  { id: 'repairkit', label: 'Repair Kit', weight: 2.5, usable: false },
  { id: 'toolbox', label: 'Toolbox', weight: 3.0, usable: false },
  { id: 'lockpick', label: 'Lockpick', weight: 0.1, usable: false },
  { id: 'fuelcan', label: 'Fuel Can', weight: 5.0, usable: false },
  { id: 'glock19', label: 'Glock 19', weight: 1.2, usable: false },
  { id: 'machete', label: 'Machete', weight: 1.5, usable: false },
  { id: 'bearspray', label: 'Bear Spray', weight: 0.4, usable: true, effect: 'spray', amount: 1 },
  { id: 'blackdraco', label: 'Mythical Black Draco', weight: 3.5, usable: false },
  { id: 'mini223', label: 'GeePee 223', weight: 3.0, usable: false },
  { id: 'rightturbo', label: 'Right Turbo', weight: 4.0, usable: false },
  { id: 'grapeblunt', label: 'High Times', weight: 0.1, usable: true, effect: 'smoke', amount: 1 },
  { id: 'kevlarvest', label: 'Kevlar Vest', weight: 3.0, usable: false },
  { id: 'halfhalf', label: 'Guccilucci', weight: 0.2, usable: true, effect: 'drink', amount: 25 },
];
export const INVENTORY = {
  maxWeightKg: 30.0,
  // Starter items for brand-new characters (no saved inventory yet).
  starterItems: [{ item: 'water', count: 2 }, { item: 'sandwich', count: 1 }, { item: 'phone', count: 1 }],
};
// Two-city world summary. Mirrored in server/resources/[core]/core/shared/config.lua
// (Config.Cities) - change both together. Zone centers/radii live in the Lua config;
// see docs/TWO-CITIES.md.
export const CITIES = [
  { id: 'atlanta', name: 'Atlanta', style: 'Los Santos metro (south) - sprawling southern metro, freeways, heat' },
  { id: 'chicago', name: 'Chicago', style: 'Paleto Bay / north coast - lakeside, northern, industrial' },
];
export const COUNTRY_NAME = 'GeePee'; // everything outside both cities, Mt. Fuugee included
export const EVENTS = {
  playerLoaded: 'gta:player:loaded',
  moneyChanged: 'gta:economy:moneyChanged',
  jobChanged: 'gta:jobs:changed',
  inventoryChanged: 'gta:inventory:changed',
  cityChanged: 'gta:world:cityChanged',
};
export function formatMoney(n) { return '$' + Number(n || 0).toLocaleString('en-US'); }
