# @gta-rp/calgary-gta

TypeScript port of the CalgaryGTA Lua pasted 2026-12-13 (cities/jobs/ops,
gatekeeper registries, ammo/reload, commerce, job hiring, ops).
Pattern, same as roads-mapper + game-data: **data → plain TS (`data.ts`),
logic → pure core (`core.ts`), natives/exports → one adapter seam
(`adapter.ts`)**. Not wired into server resources.

Run tests: `node --test 'test/*.test.ts'` — 22/22 pass (2026-12-13).

- `src/types.ts` — shapes; `vector3` → `{x,y,z}`, backtick hash → string.
- `src/data.ts` — CITIES (1017/312/MOUNT), JOBS, OPERATIONS, 38 STOCK_VEHICLES.
- `src/registry.ts` — Gatekeeper + `createDefaultGatekeeper()` (ammo → armour
  → firearms → vendors → vehicles, same validation: label + required field
  present (0 counts), duplicates rejected, firearm ammoType must be
  registered or a base type).
- `src/core.ts` — reload/ammo caps, useAmmoBox, reportShot, vendorSells
  (incl. `'ammo'` category), buy, setJob (whitelist block), completeOp
  (job/blocked/cooldown/items/payout/reward chance; RNG + clock injectable),
  playerDropped. Ports interface = inventory/economy/player/notify/setClientAmmo.
- `src/zones.ts` — BlipStyle data, buildInteractionZones (17 job + 16 vendor
  + 5 ops zones), nearest-zone selection, vendor styleKey/item quirks.
- `src/menu.ts` — openSelectionMenu, resolveVendorOptions ('ammo' expanded,
  price fallback vendor.prices -> price/pricePerBox), buildZoneMenu
  (job take/clock-out, vendor options, ops execute), /choose + /cancelmenu.
- `src/adapter.ts` — FiveM host seam: `portsFromHost`, `registerServer`
  (same event names + exports), client WeaponMap + R-key tick + setAmmo,
  inventory use-item hook. Stubs only; no real natives.

## Bugs / quirks found in the Lua (kept for parity unless noted)

1. **Machete ammoType placeholder** — `ammoType='ammo_9mm'`, capacity 0.
   Passes the gatekeeper only because ammo_9mm is a base type; ammo logic
   skips it via capacity<=0. A cleaner model is `ammoType: null` for melee.
2. **Dangling final snippet** — the paste ends with
   `if CalgaryGTA.Registries.Ammo[itemName] then return exports.core:UseAmmoBoxFromInventory(source, itemName) end`
   where `itemName`/`source` are undefined. Only works inside the inventory
   resource's use-item handler. Ported as explicit `inventoryUseItemHook()`.
3. **getMaxAmmo reserve semantics** — comments say "54 max reserve"
   (18×3) but the cap applies to *total* rounds, so the loaded mag is inside
   the 54, not on top. Also a partial load still consumes the whole box
   (24 rounds loaded, 30-round box gone).
4. **`minPolice` never enforced** — heist/contraband declare 2/3 but
   `gta:ops:complete` never counts police. Anyone can run them solo.
5. **No distance checks anywhere** — buy/setJob/ops handlers never verify
   the player is at the vendor/hire point/op location; a modified client can
   trigger them from anywhere. Vendor `locations`/`hirePoints` are data-only.
6. **reportShot trusts the client** — spent count is client-reported
   (capped 1–50), no weapon-ownership check.
7. **Client reads server registry** — R-key handler reads
   `CalgaryGTA.Registries.Firearms[...].ammoType` on the client, assuming a
   shared script; WeaponMap duplicates registry hash/capacity data.
8. **Silent vs notify inconsistency** — invalid vendor/count/price and
   unknown job/op return silently; other failures notify. Kept.
9. **MOUNT key vs code** — city key is `MOUNT` but `code='770'`; hirePoints/
   locations key by `MOUNT`, so anything keying by area code breaks.
   `unemployed` has no MOUNT hire point; hunter/lumberjack are MOUNT-only.
10. **Price drift** — kevlarvest is 1800 in armour registry + shady plug,
    2000 at retail dealer (may be intentional markup).
11. **ammoState is memory-only** — cleared on playerDropped, lost on restart;
    cooldowns likewise. No persistence in the Lua.
12. **useAmmoBox order** — Lua `pairs()` order is unspecified when two
    carried firearms share an ammo type; TS insertion order is deterministic
    (deliberate tightening, noted in code).

13. **Vendor [E] buys first item only** — no shop menu; general_247 [E] buys
    water, retail dealer [E] buys a machete. Ammo dealer hardcodes ammo_9mm
    (its sells list is the 'ammo' category). Substring trap: 'ammunition'
    does not contain 'ammo', so an `includes('ammo')` style/item check
    silently misses ammunition_dealer — port checks 'ammu' too.
14. **Ops hubs complete instantly** — [E] at a hub fires gta:ops:complete
    with no travel/objective step (combined with no distance/minPolice
    checks server-side, ops are one keypress). **armored_reserve has no
    hub** and can't be started from the map.
15. **Job blips in a second loop** — vendor/ops blips+zones built first,
    job hire zones after; overlapping points (Antler Lodge = hunter hire +
    retail dealer + hunt hub, same coords) resolve to whichever zone the
    nearest-scan hits first, so [E] there is ambiguous.
16. **Menu never opens as pasted (fixed)** — menu listens for
    'calgary:zone:interact' but zones call zone.onInteract() directly and
    never trigger it. Port wires E-press -> onInteract -> that event ->
    openSelectionMenu; /choose fires the same server events as direct
    zones. Menu supersedes quirk 13 (vendor first-item-only): full sells
    list, ammo category expanded to all 4 ammo types. Clock-out = setJob
    'unemployed'. Note price fallback can surface registry price (kevlar
    1800) where a vendor price is missing, vs retail 2000 when present.
