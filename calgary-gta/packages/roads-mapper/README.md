# @gta-rp/roads-mapper — TypeScript port (proof)

Ported 2026-12-10 from the Lua draft
(`your_files/gta-rp-server/roads-logger-draft/`) as the proof-of-concept
for adapting the Lua frameworks to TypeScript, the universal language
that already runs his API, web portal, in-app simulators, and FiveM JS
resources.

## Layout

- `src/types.ts` — Sample / StreetAggregate / RoadsMap. Shapes match the
  Lua aggregate field-for-field; `roads-map.json` is interchangeable
  between the Lua and TS implementations.
- `src/mapper.ts` — pure core: session aggregate, merge, CSV format.
  No natives, no I/O. Runs anywhere.
- `src/adapter.ts` — the seam. `GameAdapter` interface + the 2-second
  sampling loop (tick / street-change, skip when not in a vehicle).
- `src/fivem-adapter.ts` — the only FiveM-aware file: wraps GTA natives
  for a JS client resource, including the `world:GetCurrentCity`
  fallback behaviour from the Lua.
- `test/mapper.test.ts` — 7 parity tests vs the Lua behaviour.

## Run the tests

```
npm test        # node --test 'test/*.test.ts' — Node 22+ strips types
```

7/7 passing at port time, including byte-for-byte CSV parity with the
Lua `print` format.

## The pattern for the rest of the Lua frameworks

1. Shared data (configs, catalog, items) → plain TS objects/types.
2. Logic (economy, jobs, inventory rules) → pure core like mapper.ts.
3. Natives → one adapter file per resource, like fivem-adapter.ts.
   The same core then runs in-game, in Node, and in Muse app sims.
