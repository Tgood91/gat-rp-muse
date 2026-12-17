# gta-rp

Tanner's GTA RP project, built lesson by lesson in plain Lua.

## Structure

```
resources/
  inventory/   player inventory + shop prices (Lesson 1)
  cars/        car system — key, fuel, engine, driving (Lesson 2)
  jobs/        jobs that pay gold (Lesson 3)
  weapons/     equip + shoot, per-weapon ammo (Lesson 4)
  vendors/     vendors + buying ammo (Lesson 5)
  repairs/     the mechanic shop + car health (Lesson 6)
  maps/        locations, coordinates, travel (Lesson 7)
  needs/       health, hunger + thirst (Lesson 8)
  custom/      custom content registries + wiring (Lessons 13–14)
```

Coming later: maps. Rule of the repo: a folder is only created when its
lesson has real code — no empty lessons.

## Lessons so far

- **Lesson 1 — Inventory** (`resources/inventory/`)
  - `inventory.lua` — the main inventory: 18 items in 4 sections (what you own / buy prices / sell prices / `showInventory()`), plus the transaction recipe: **check → move → report**.
  - `transactions.lua` — 8 worked transaction snippets on one shared inventory: buy, sell, use (with the health cap), bulk ammo, a combined all-or-nothing cart, and a player-to-player trade.
- **Lesson 2 — Cars** (`resources/cars/`)
  - `cars.lua` — a car as slots (model, speed, fuel) with a boolean `engineOn`. `startCar()` checks key first, then fuel; `drive()` costs fuel; `refuel()` spends a fuel can from the inventory and caps the tank at 100. Borrows `carKey` and `fuelCan` from Lesson 1.
- **Lesson 3 — Jobs** (`resources/jobs/`)
  - `jobs.lua` — earning instead of spending: three jobs (mechanic 80, taxi 40, delivery 100) picked with an `elseif` chain, `workShift()` pays gold into the same wallet the shop spends from. Taxi and delivery need the car key from Lesson 1.
- **Lesson 4 — Weapons** (`resources/weapons/`)
  - `weapons.lua` — equip what you own (`equipWeapon`), `shoot()` spends from the equipped weapon's own ammo pool: pistol 1 round per shot, AR-15 a 3-round burst with a 3-round check.
- **Lesson 5 — Vendors** (`resources/vendors/`)
  - `vendors.lua` — a vendor is a place: you can only buy while you're there. `buyAmmo()` runs the full counter: cost = price × amount, checks vendor stock *and* your gold, then moves all three — gold down, your ammo up, shelf stock down. Buys at Lesson 1 prices (AR 2/round, pistol 1/round).
- **Lesson 6 — Vehicle repairs** (`resources/repairs/`)
  - `repairs.lua` — the car gets a `carHealth` slot (0–100). The mechanic shop is the second vendor: `buyPart()` sells repair kits (200) and fuel cans (25), `useRepairKit()` spends a kit to heal the car +30, capped at 100. Buy → hold → use, across three systems.
- **Lesson 7 — Maps** (`resources/maps/`)
  - `maps.lua` — places as name + (x, y) coordinates. `travelTo()` computes distance with `math.sqrt`, charges 1 fuel per unit, and moves you; vendors only open when you're standing at their location, so the map locks Lessons 5–6 together. Includes Glizzys Gas, a fuel vendor at (6, 0) selling fuel at 2 gold/unit with a tank-cap check.
- **Lesson 8 — Needs** (`resources/needs/`)
  - `needs.lua` — player vitals: health, hunger, thirst. `eat()`/`drink()` spend pack items to refill a stat (capped at 100), `play(hours)` drains hunger −10/hr and thirst −15/hr (floored at 0), and an empty stat taxes health −5. Uses Lesson 1's health 85 and food counts.
- **Lesson 9 — Tables + vendor chains** (`resources/maps/`)
  - `chains.lua` — the map becomes one `locations` table (16 places), and lookup replaces the elseif chain (`nil` = no such place). Adds Tanner's two chains: **Glizzys-2-Go** ×8 (dogs + water, no pumps) and **Tanaz-tummy** ×4 (beans + energy drinks), each with a vendor tag, a menu, and a shared chain stock pool. Distances rounded to 1 decimal.
- **Lesson 10 — The inventory, tabled** (`resources/inventory/`)
  - `inventory_tables.lua` — Lesson 1 rebuilt on tables (original untouched): 48 loose variables become 3 tables (`player`, `items`, nested `prices{item={buy,sell}}`). One generic `buy()`/`sell()` handles every item via lookup; nil covers both unknown items and unsellable ones (ammo, car key); a `pairs` loop prints the whole inventory.
- **Lesson 11 — Importing specialized cars** (`resources/cars/`)
  - `imports.lua` — an import catalog table (Taxi Cab, Delivery Van, supercharged Armored SUV, ZipZap, a 1991 Nissan Silvia S13, Nissan Skyline GT-R R34, 2009 Subaru WRX STI Edition, 1989 Honda CR-X SiR, Toyota Supra Mk IV, Celica GT-Four, Lancer Evolution VI, Hyundai Tiburon GT, Kia Stinger GT, Nissan 240SX, Datsun 280ZX Turbo, and 1989 Honda Prelude Si 4WS) with price, performance, and build data. Each vehicle has estimated curb weight, engine displacement, tank or battery capacity, and consumption in metric units. `showVehicleSpecs()` displays specs; `showVehicleGauges()` reports fuel/battery, engine/motor temperature, and boost pressure for turbo, twin-turbo, and supercharger builds. `driveCurrentCar(distanceKm, throttlePercent)` consumes fuel or battery and updates temperature and boost readings; `coolCurrentCar(minutes)` cools it while parked. `showVehicleBuild()` lists installed parts and the Prelude's mechanical four-wheel steering. The garage retains vehicle condition and remaining energy when you switch cars; `imports_test.lua` checks these systems without FiveM.
- **Lesson 12 — Wired jobs** (`resources/jobs/`)
  - `shifts.lua` — jobs become a table too (pay, key requirement, specialized car, bonus), and `workShift()` reads `currentCarKey`: the Lesson 11 bonuses go live as pairings (Taxi Cab +20 on taxi only, Delivery Van +30 on delivery only), with `job.bonus or 0` defaulting unpaired jobs to no bonus.
- **Lesson 13 — Custom content** (`resources/custom/`)
  - `custom_content.lua` — one registry table per category (vendors, vehicles, armour, ammo, firearms) and one gatekeeper add function per category: label + required field + unused key, or the entry is refused. Firearms are cross-checked against real ammo types (base or custom) before they can register; labeled registries are counted with a `pairs` loop. Includes Tanaz Ammo, whose sells list is the whole `ammo` category — ALL ammo.
- **Lesson 14 — Wired custom content** (`resources/custom/`)
  - `wired_systems.lua` — the older systems read the registries: a category map (`Registries`) lets one `buyFromVendor()` sell armour, firearms, and ammo; `VendorStock` tracks what each vendor actually has (separate from what it *can* sell); `stockCustomAmmo()` restocks vendor shelves; and Lesson 11's importer reads `CustomVehicles` via `importCustomVehicle()`. Adds Bushido Supply (a gear vendor at the gun store) and Tanaz Ammo (all ammo: base types merged with the custom ones in one `AmmoCatalog`), plus `restockAllVendors(80)` — every vendor's shelves topped UP TO 80% of capacity (fills only, never drains).
- **Lesson 15 — Restock timer** (`resources/custom/`)
  - `restock_timer.lua` — the 80% rule on a clock: a tick loop (`runCity`) where each pass is one game hour, a `Demand` rate table drains every shelf (the city buys too; `math.min` keeps a shelf from selling below zero), and a counter fires `restockAllVendors(80)` by itself every 4 hours — no human call. Shelves saw-tooth: drain, drain, drain, snap back to 80%.
- **Lesson 16 — First FiveM resource** (`resources/shops/`)
  - `fxmanifest.lua`, `server.lua`, `client.lua` — the vendor system as a real FiveM resource: the server owns vendors, stock, per-player wallets, and the restock timer (a `CreateThread` loop; 1 city hour = 60s so you can watch it); the client only asks. `/buyammo pistolAmmo 20` sends an event, the server re-checks everything (a modded client can't be trusted) and replies with the result; `/wallet` reports gold + owned ammo; `restocknow` in the server console forces the 80% restock.
- **Lesson 17 — You have to be there** (`resources/shops/`)
  - Adds `config.lua` (a shared script: loads on server AND clients — public data only) holding each vendor's real Los Santos location (Ammu-Nations, a gas station, a 24/7) and a 5m buy range. The server now reads the buyer's position from their ped and refuses buys from out of range — coords never come from the client. Client gains one map blip per vendor, `/whereami` (nearest shop + distance), and `/coords` (a dev tool for placing shops: stand somewhere, capture the numbers, paste them into the config).
- **Lesson 18 — It survives a restart** (`resources/shops/`)
  - Persistence: wallets + stock are JSON-encoded into `data.json` in the resource folder (`SaveResourceFile`) and loaded at boot, before the 80% top-up. Wallets are re-keyed from `source` (a per-session seat number) to the player's license identifier, so the same player finds their wallet after reconnecting. Saves fire when money moves (a buy), when a player leaves, and at resource shutdown. JSON numbers come back as decimals, so every count is floored back to a whole number on load.
- **Lesson 19 — Bushido Supply's counter** (`resources/shops/`)
  - `buyArmour` + `/buyarmor <lowArmor|mediumArmor|maxArmor>`: Bushido Supply sells its three armour tiers (Low 200g/25 protection, Medium 450g/50, Max 800g/100) through the same check → move → report recipe — flat prices instead of per-round, purchases tracked in `ownedArmour`, saved like everything else. The Lesson 17 range check is extracted into a shared `rangeCheck()` both counters use, and Bushido's shelves are trimmed to armour only (no phantom firearm/ammo stock it no longer sells).
- **Lesson 20 — A real shop menu (NUI)** (`resources/shops/`)
  - `html/index.html` is a proper shop window: stand at a shop, press **E** (or `/shop`), and it opens with that vendor's prices, live stock, and your gold. The server *builds* the menu (`menuFor` — the page holds no data of its own) and menu clicks return as `shops:buyItem`, landing in the same `buyAmmo`/`buyArmour` server checks — so a forged menu request fails exactly like a forged chat command (verified). After each buy the server sends a fresh menu, so gold and stock update in the window. The food shops (Glizzys, Tummy Express) answer "no counter yet" until their food lesson. The chat commands remain as a fallback; the menu is now the front door.
- **Lesson 24 — Food counters** (`resources/shops/`) — re-shipped clean under the one-at-a-time plan (originally built as Lesson 21; its stacked PR was closed unmerged)
  - Glizzys Depot (Glizzy Dogs + Water) and Tanaz-tummy Express (Beans + Energy Drinks) sell for real: a `FoodCatalog` (Lesson 1 prices; Lesson 8's hunger/thirst values carried as data for a future needs system), `buyFood` running the same recipe a third time, purchases in `ownedFood` (shown in `/wallet`, saved across restarts), menus listing only what each shop actually stocks, and `/buyfood` as the chat form. The two vendors' `sells` lists are normalized to the category form (`{ "food" }`) the ammo/armour counters already use — they previously listed item names in Lesson 9 style. Glizzys' fuel shelf (capacity/demand) is untouched: fuel has no counter yet.
- **Lesson 25 — Framework wiring: the money bridge** (`resources/shops/`) — re-shipped clean under the one-at-a-time plan (originally built as Lesson 22; its stacked PR was closed unmerged)
  - New `framework.lua` loads before the server and exposes one door — `Fw.GetMoney / RemoveMoney / AddMoney` — with three rooms behind it, picked by `Config.Framework` in config.lua: `"standalone"` (our own wallets, the default; nothing changes), `"esx"` (ESX cash via `es_extended`'s shared object), `"qbcore"` (QBCore cash via `qb-core`). Every counter, the menu, and `/wallet` now read and move gold *only* through the bridge. Under a framework, the framework owns the money: saves store items only (a restart can never resurrect stale gold) and loads never restore our gold. Scope is money only — items still live in our wallets under every mode; bridging framework inventories is a later lesson (framework item lists must define our keys first). Verified in the harness against simulated ESX and QBCore objects in all three modes.
- **Lesson 26 — Needs: hunger + thirst** (`resources/shops/`) — re-shipped clean under the one-at-a-time plan (originally built as Lesson 23; its stacked PR was closed unmerged). Diff-checked before pushing: 127 lines added to server.lua with a single restructured line (playerKey now records the player's seat), 65 added to client.lua with none removed
- **Lesson 27 — Fuel counter** (`resources/shops/`)
  - The last unbuyable shelf sells: Glizzys Depot's pumps. `/buyfuel <amount>` (or the menu's Fuel row) pumps into the tank of the vehicle you're sitting in, at Lesson 7's 2 gold/unit with its 100 tank cap. Fuel introduces a new pattern — **ask, approval, then pour**: the tank level exists only on the client, so the ask carries the client's reading; the server *bounds* it (a number, 0–100, purchase ≤ room implied) and checks range, shelf, and gold through the bridge, and only on approval does the client actually pour (`shops:fuelUp`). A lying client can at worst overfill a tank it paid to fill — shelf and gold are always exact. Fuel is never stored in a wallet; it leaves the shelf and enters the tank.
- **Lesson 28 — Jobs: earn at a spot** (`resources/shops/`)
  - The counters' mirror image: instead of spending gold at a spot, you earn it there. Lesson 3's three jobs return at real map spots (`Config.Jobs` in config.lua — mechanic at LS Customs, 80/shift; taxi at Downtown Cab Co., 40; delivery at Post OP Depot, 100 — Lesson 3 pays unchanged), each with a client blip. Tanner added three more before the merge, at per-hour pays (a shift is one city hour, so per-hour = per-shift): police officer at Mission Row Police Station, 25; sign spinner at Legion Square, 10; tech mogul at Maze Bank Tower, 50. `/work <job>` at the spot starts a shift: the server stamps the start on its own clock (`GetGameTimer`, 60-second shifts) and holds the one open shift per player. `/collect` at the same spot checks the stamp — early, wrong-spot, double, and not-on-a-shift collects are all refused — and pays through the Lesson 25 bridge (`Fw.AddMoney`, its first real use; every earlier flow only removed money). Shifts are not persisted: disconnect mid-shift and it's gone. Diff vs Lesson 27 is additions apart from the two job-name lists (usage/refusal lines) and the manifest version/description; harness 13/13 — the Lesson 3 jobs pay out to exactly 6220 gold from the 6000 start, Tanner's three on top reach 6305.
  - Lesson 8's vitals as a live system: the server owns per-player hunger/thirst (start 100), draining each city hour at Lesson 8's rates (−10 hunger, −15 thirst) for online players only; a stat at zero taxes health 5/hour *per empty stat*, decided server-side and applied client-side (a ped's health lives on the player's machine), floored so starvation alone never kills. `/eat` and `/drink` spend `ownedFood` using the FoodCatalog's idle hunger/thirst values; `/needs` reports levels and a client HUD line tracks them. Needs persist in `data.json` alongside wallets/stock — in *every* framework mode, since money may be the framework's but hunger is ours.

## Notes

- Lessons 1–15 are plain Lua. Lessons 16–17 are a real FiveM resource (`resources/shops/`) — the only part of this repo that installs into a server. Framework (ESX/QBCore) wiring comes later.
- **Running it in a FiveM server:** see [FIVEM_SERVER_SETUP.md](FIVEM_SERVER_SETUP.md) — FXServer install, where the resource goes, the `server.cfg` line, and the in-game test checklist.
- Adding an inventory item = 4 touches: the slot, the buy price, the sell price, and one mention in `showInventory()`.
