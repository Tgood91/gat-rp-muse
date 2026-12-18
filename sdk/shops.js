// shops.js — standalone shops SDK. No server, no framework.
// The vendor system from Lessons 13-28, freed from any game server:
// catalogs, shelves, wallets, demand, and the 80% restock rule.
// Works in a browser (<script type="module">) or Node (import).
// State is plain JSON — save it wherever you like (localStorage, a file, a DB).

export const CATALOG = {
  ammo:        { label: "AR Rounds",        price: 2,   kind: "ammo" },
  pistolAmmo:  { label: "Pistol Rounds",    price: 1,   kind: "ammo" },
  rounds556:   { label: "5.56 Rounds",      price: 3,   kind: "ammo" },
  shells12:    { label: "12 Gauge Shells",  price: 5,   kind: "ammo" },
  lowArmor:    { label: "Low Armour Vest",  price: 200, kind: "armour", protection: 25 },
  mediumArmor: { label: "Medium Armour Vest", price: 450, kind: "armour", protection: 50 },
  maxArmor:    { label: "Max Armour Vest",  price: 800, kind: "armour", protection: 100 },
  glizzyDog:   { label: "Glizzy Dog",       price: 50,  kind: "food", hunger: 40 },
  water:       { label: "Water Bottle",     price: 10,  kind: "food", thirst: 50 },
  beans:       { label: "Canned Beans",     price: 15,  kind: "food", hunger: 25 },
  energyDrink: { label: "Energy Drink",     price: 20,  kind: "food", thirst: 30 },
  fuel:        { label: "Fuel (per unit)",  price: 2,   kind: "fuel" },
};

export const VENDORS = {
  tanazAmmo:     { label: "Tanaz Ammo",        capacity: { ammo: 1000, pistolAmmo: 500, rounds556: 250, shells12: 100 },
                   demand: { ammo: 60, pistolAmmo: 35, rounds556: 15, shells12: 6 } },
  bushidoSupply: { label: "Bushido Supply",    capacity: { lowArmor: 5, mediumArmor: 3, maxArmor: 2 },
                   demand: { lowArmor: 1, mediumArmor: 0, maxArmor: 0 } },
  glizzysDepot:  { label: "Glizzys Depot",     capacity: { fuel: 200, glizzyDog: 20, water: 50 },
                   demand: { fuel: 15, glizzyDog: 3, water: 5 } },
  tummyExpress:  { label: "Tanaz-tummy Express", capacity: { beans: 40, energyDrink: 30 },
                   demand: { beans: 4, energyDrink: 3 } },
};

export const JOBS = {
  mechanic: { label: "Mechanic", place: "LS Customs", pay: 80 },
  taxi: { label: "Taxi Driver", place: "Downtown Cab Co.", pay: 40 },
  delivery: { label: "Delivery Driver", place: "Post OP Depot", pay: 100 },
  policeOfficer: { label: "Police Officer", place: "Mission Row Police Station", pay: 25 },
  signSpinner: { label: "Sign Spinner", place: "Legion Square", pay: 10 },
  techMogul: { label: "Tech Mogul", place: "Maze Bank Tower", pay: 50 },
};

export function newState(startGold = 6000) {
  const state = { gold: startGold, owned: {}, stock: {}, hunger: 100, thirst: 100, hour: 0 };
  restock(state, 80);
  return state;
}

// Tanner's rule: shelves top UP TO the percent of capacity. Fills only, never drains.
export function restock(state, percent = 80) {
  for (const [vendorKey, vendor] of Object.entries(VENDORS)) {
    state.stock[vendorKey] ??= {};
    for (const [itemKey, cap] of Object.entries(vendor.capacity)) {
      const target = Math.floor((cap * percent) / 100);
      if ((state.stock[vendorKey][itemKey] ?? 0) < target) state.stock[vendorKey][itemKey] = target;
    }
  }
  return state;
}

// The city buys too: one city hour of demand drains every shelf.
export function cityHour(state) {
  state.hour += 1;
  for (const [vendorKey, vendor] of Object.entries(VENDORS)) {
    for (const [itemKey, rate] of Object.entries(vendor.demand)) {
      const shelf = state.stock[vendorKey]?.[itemKey] ?? 0;
      state.stock[vendorKey][itemKey] = shelf - Math.min(rate, shelf);
    }
  }
  state.hunger = Math.max(0, state.hunger - 10);
  state.thirst = Math.max(0, state.thirst - 15);
  if (state.hour % 4 === 0) restock(state, 80); // auto-restock every 4 city hours
  return state;
}

// The transaction recipe, same as always: check -> move -> report.
export function buy(state, vendorKey, itemKey, amount = 1) {
  const vendor = VENDORS[vendorKey], item = CATALOG[itemKey];
  if (!vendor || !item) return { ok: false, message: "Unknown vendor or item." };
  if (!(itemKey in vendor.capacity)) return { ok: false, message: `${vendor.label} doesn't sell ${item.label}.` };
  amount = Math.floor(amount);
  if (!Number.isFinite(amount) || amount <= 0) return { ok: false, message: "Amount must be a positive number." };
  const onShelf = state.stock[vendorKey]?.[itemKey] ?? 0;
  if (onShelf < amount) return { ok: false, message: `Only ${onShelf} x ${item.label} on the shelf.` };
  const cost = item.price * amount;
  if (state.gold < cost) return { ok: false, message: `Not enough gold: ${amount} x ${item.label} costs ${cost}, you have ${state.gold}.` };
  state.gold -= cost;
  state.stock[vendorKey][itemKey] = onShelf - amount;
  state.owned[itemKey] = (state.owned[itemKey] ?? 0) + amount;
  return { ok: true, message: `Bought ${amount} x ${item.label} for ${cost} gold. Gold: ${state.gold}.` };
}

export function eat(state, itemKey) {
  const item = CATALOG[itemKey];
  if (!item || item.kind !== "food") return { ok: false, message: "That's not food." };
  if ((state.owned[itemKey] ?? 0) <= 0) return { ok: false, message: `You have no ${item.label}.` };
  state.owned[itemKey] -= 1;
  if (item.hunger) state.hunger = Math.min(100, state.hunger + item.hunger);
  if (item.thirst) state.thirst = Math.min(100, state.thirst + item.thirst);
  return { ok: true, message: `Consumed ${item.label}. Hunger ${state.hunger}, thirst ${state.thirst}.` };
}

export function workShift(state, jobKey) {
  const job = JOBS[jobKey];
  if (!job) return { ok: false, message: "Unknown job." };
  state.gold += job.pay;
  cityHour(state);
  return { ok: true, message: `Shift done: ${job.label} at ${job.place} paid ${job.pay} gold. Gold: ${state.gold}.` };
}
