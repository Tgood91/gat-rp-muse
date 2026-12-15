# @gta-rp/game-data — shared data in TypeScript

Ported 2026-12-10 from the nine Lua `shared/` files (252 lines):
core config, utils, zone lookup, jobs, marketplace, phone, garage,
items, vehicle catalog. Part of adapting the Lua frameworks to
TypeScript; the Lua originals remain the in-game source until each
resource ports.

- `src/core.ts` — CORE economy/spawn, JOBS, CITIES (full geometry:
  centers, radii, spawns), COUNTRY_NAME, getZoneAt/getZoneNameAt,
  round/formatMoney/findIdentifier. ApiUrl/ApiSecret were GetConvar
  reads — platform config, deliberately not here.
- `src/items.ts` — 21 item defs incl. descriptions (the older
  packages/shared mirror dropped those), INVENTORY tuning.
  Generated from items.lua by regex extraction, no hand transcription.
- `src/vehicles.ts` — 43-vehicle catalog, 12 classes, ByModel lookup.
  Generated from catalog.lua the same way.
- `src/points.ts` — 8 job hire points (4 per city), garage points.
- `src/tuning.ts` — MARKET + PHONE tuning.

## Tests

```
npm test
```

8/8 passing: cross-checks against the packages/shared mirror (jobs,
items, economy, cities) so Lua/mirror/port can't drift silently, plus
referential integrity (hire-point jobs exist, starter items fit,
emergency vehicles jobLocked at $0) and Lua-parity edge cases
(round(-1.5) = -1, formatMoney(-1234) = "$-1,234", zone boundary
inclusive).
