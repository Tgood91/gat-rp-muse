-- shared/vehicles_weapons.lua
-- Complete copy-paste export generated 2026-12-14 from the built Calgary GTA / GTA RP data.
-- Vehicles: packages/game-data/src/vehicles.ts (43 entries).
-- Firearms/ammo/armour: packages/calgary-gta/src/registry.ts.
-- Bear Spray: packages/game-data/src/items.ts (usable item, not a firearm-registry entry).

VehicleClasses = {
  { id = 'compacts', label = 'Compacts' },
  { id = 'sedans', label = 'Sedans' },
  { id = 'suvs', label = 'SUVs' },
  { id = 'sports', label = 'Sports' },
  { id = 'super', label = 'Super' },
  { id = 'muscle', label = 'Muscle' },
  { id = 'motorcycles', label = 'Motorcycles' },
  { id = 'work', label = 'Work' },
  { id = 'vans', label = 'Vans' },
  { id = 'emergency', label = 'Emergency' },
  { id = 'planes', label = 'Planes' },
  { id = 'boats', label = 'Boats' },
}

VehicleCatalog = {
  -- compacts
  { model = 'blista', name = 'Dinka Blista', class = 'compacts', price = 12000 },
  { model = 'panto', name = 'Benefactor Panto', class = 'compacts', price = 9000 },
  { model = 'issi2', name = 'Weeny Issi', class = 'compacts', price = 14000 },
  -- sedans
  { model = 'asea', name = 'Declasse Asea', class = 'sedans', price = 15000 },
  { model = 'primo', name = 'Albany Primo', class = 'sedans', price = 16000 },
  { model = 'washington', name = 'Albany Washington', class = 'sedans', price = 18000 },
  { model = 'tailgater', name = 'Obey Tailgater', class = 'sedans', price = 22000 },
  -- suvs
  { model = 'baller', name = 'Gallivanter Baller', class = 'suvs', price = 55000 },
  { model = 'cavalcade', name = 'Albany Cavalcade', class = 'suvs', price = 45000 },
  { model = 'dubsta', name = 'Benefactor Dubsta', class = 'suvs', price = 48000 },
  { model = 'granger', name = 'Declasse Granger', class = 'suvs', price = 35000 },
  -- sports
  { model = 'sultan', name = 'Karin Sultan', class = 'sports', price = 120000 },
  { model = 'elegy2', name = 'Annis Elegy RH8', class = 'sports', price = 110000 },
  { model = 'kuruma', name = 'Karin Kuruma', class = 'sports', price = 95000 },
  { model = 'jester', name = 'Dinka Jester', class = 'sports', price = 180000 },
  { model = 'gtr', name = 'GRT-777', class = 'sports', price = 77000 },
  { model = 'banshee', name = 'Bravado Banshee', class = 'sports', price = 160000 },
  { model = 'carbonizzare', name = 'Grotti Carbonizzare', class = 'sports', price = 195000 },
  -- super
  { model = 'adder', name = 'Truffade Adder', class = 'super', price = 750000 },
  { model = 'zentorno', name = 'Pegassi Zentorno', class = 'super', price = 725000 },
  { model = 'turismo', name = 'Grotti Turismo R', class = 'super', price = 450000 },
  -- muscle
  { model = 'dominator', name = 'Vapid Dominator', class = 'muscle', price = 65000 },
  { model = 'gauntlet', name = 'Bravado Gauntlet', class = 'muscle', price = 85000 },
  { model = 'sabreturbo', name = 'Declasse Sabre Turbo', class = 'muscle', price = 45000 },
  { model = 'vigero', name = 'Declasse Vigero', class = 'muscle', price = 38000 },
  -- motorcycles
  { model = 'bati801', name = 'Pegassi Bati 801', class = 'motorcycles', price = 25000 },
  { model = 'akuma', name = 'Dinka Akuma', class = 'motorcycles', price = 18000 },
  { model = 'faggio', name = 'Pegassi Faggio', class = 'motorcycles', price = 8000 },
  -- work
  { model = 'bison', name = 'Bravado Bison', class = 'work', price = 25000 },
  { model = 'bobcatxl', name = 'Vapid Bobcat XL', class = 'work', price = 28000 },
  { model = 'rebel', name = 'Karin Rebel', class = 'work', price = 30000 },
  { model = 'sandking', name = 'Vapid Sandking XL', class = 'work', price = 55000 },
  -- vans
  { model = 'burrito', name = 'Declasse Burrito', class = 'vans', price = 20000 },
  { model = 'rumpo', name = 'Bravado Rumpo', class = 'vans', price = 22000 },
  -- emergency
  { model = 'police', name = 'Police Cruiser', class = 'emergency', price = 0, jobLocked = true },
  { model = 'police2', name = 'Police Cruiser (Buffalo)', class = 'emergency', price = 0, jobLocked = true },
  { model = 'sheriff', name = 'Sheriff Cruiser', class = 'emergency', price = 0, jobLocked = true },
  { model = 'ambulance', name = 'Ambulance', class = 'emergency', price = 0, jobLocked = true },
  { model = 'firetruk', name = 'Fire Truck', class = 'emergency', price = 0, jobLocked = true },
  -- planes
  { model = 'bush777', name = 'BUSH-777', class = 'planes', price = 95000 },
  { model = 'haul777', name = 'HAUL-777', class = 'planes', price = 850000 },
  -- boats
  { model = 'frgt777', name = 'FRGT-777', class = 'boats', price = 1500000 },
  { model = 'tug777', name = 'TUG-777', class = 'boats', price = 220000 },
}

-- Four registered firearms/melee weapons. Bear Spray is included after them
-- because it is a usable weapon-like inventory item, but it has no firearm hash,
-- ammo type, magazine, or registry price in the current build.
Weapons = {
  { id = 'glock19', label = 'Glock 19', hash = 'WEAPON_COMBATPISTOL', group = 'pistol', ammoType = 'ammo_9mm', capacity = 18, maxReserveMags = 3, price = 3200, weight = 1.2, description = 'A compact 9mm pistol.' },
  { id = 'machete', label = 'Machete', hash = 'WEAPON_MACHETE', group = 'melee', ammoType = 'ammo_9mm', capacity = 0, maxReserveMags = 0, price = 650, weight = 1.5, description = 'A long bush blade.' }, -- ammoType is the existing placeholder; capacity 0 skips ammo logic
  { id = 'blackdraco', label = 'Mythical Black Draco', hash = 'WEAPON_COMPACTRIFLE', group = 'rifle', ammoType = 'ammo_762', capacity = 32, maxReserveMags = 3, price = 14500, weight = 3.5, description = 'A short rifle wrapped in myth and matte black.' },
  { id = 'mini223', label = 'Mini .223 Rifle', itemLabel = 'GeePee 223', hash = 'WEAPON_CARBINERIFLE', group = 'rifle', ammoType = 'ammo_223', capacity = 16, maxReserveMags = 4, price = 18500, weight = 3.0, description = 'A compact rifle chambered in .223.' },
  { id = 'bearspray', label = 'Bear Spray', group = 'usable', usable = true, effect = 'spray', amount = 1, weight = 0.4, description = 'Pepper spray, bear strength. One good blast per can.' },
}

Ammo = {
  { id = 'ammo_9mm', label = '9mm Ammo Box (30rds)', weight = 0.4, usable = true, weaponGroup = 'pistol', roundsPerBox = 30, pricePerBox = 120 },
  { id = 'ammo_223', label = '.223 Rifle Box (30rds)', weight = 0.6, usable = true, weaponGroup = 'rifle', roundsPerBox = 30, pricePerBox = 260 },
  { id = 'ammo_762', label = '7.62x39 Draco Box (30rds)', weight = 0.7, usable = true, weaponGroup = 'rifle', roundsPerBox = 30, pricePerBox = 290 },
  { id = 'ammo_12g', label = '12-Gauge Shells (12rds)', weight = 0.5, usable = true, weaponGroup = 'shotgun', roundsPerBox = 12, pricePerBox = 150 },
}

Armour = {
  { id = 'kevlarvest', label = 'Ballistic Kevlar Vest', itemLabel = 'Kevlar Vest', price = 1800, protection = 50, weight = 3.0 },
  { id = 'ceramicCarrier', label = 'Ceramic Plate Carrier', price = 3200, protection = 80, weight = 5.5 },
}

-- Vendor prices can differ from registry/base prices.
WeaponVendorPrices = {
  firearm_dealer_retail = { machete = 650, glock19 = 3200, kevlarvest = 2000, ceramicCarrier = 3200 },
  firearm_dealer_blackmarket = { glock19 = 2800, blackdraco = 14500, mini223 = 18500, ceramicCarrier = 2900 },
  shady_plug = { bearspray = 250, kevlarvest = 1800 },
  ammunition_dealer = { ammo_9mm = 120, ammo_223 = 260, ammo_762 = 290, ammo_12g = 150 },
}
