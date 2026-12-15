# First drive report — 2026-12-10

Tanaz's first mapping session in the Roads Mapper Test Drive sim,
pasted into chat 19:37 CST and brought into the repo.

- `2026-12-10-first-drive.raw.json` — exactly as exported by the sim
- `2026-12-10-first-drive.roads-map.json` — converted to the canonical
  Lua/TS RoadsMap shape (flat minX/maxX/minY/maxY/minGroundZ/maxGroundZ;
  the sim exports nested `bbox`/`groundZ` objects — conversion verified
  by merging through the TS `mergeSession`, 38 entries / 94 samples)

## Numbers

- **38 street/zone entries, 94 samples** — 56% of the sim's 68 entries
- 25 distinct streets across 14 zones
- By city (entries / samples): Atlanta 14/43, Chicago 11/19,
  GeePee 5/15, Countryside 4/10, Mt. Fuugee 4/7
- Elevation span: 28.08 (Michigan Ave, West Loop) to 630.98
  (Fuugee Summit Rd, Summit) — he drove the mountain to near the top
- Most-mapped: Highfield Park Drive, Downtown Atlanta — 11 samples,
  y −1546..−1187, crossings Auburn Ave + Edgewood Ave. Highfield Park
  Drive total across Downtown/Midtown/Southside: 19 samples, the spine
  of the drive
- 26 crossings recorded; Roosevelt Rd (South Loop) is the best-connected
  single entry: Dearborn St, Lake Shore Dr, Wabash Ave

## Read

One session covered both cities, GeePee, the countryside highway, and
the Fuugee climb. Atlanta is the most thoroughly mapped; Chicago is
Loop/South Loop heavy with single-sample entries (Chicago Ave, State
St, Michigan Ave) that a second pass would firm up.
