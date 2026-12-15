# Calgary GTA — Map Data Export for Gemini
Exported 2026-12-14. Sources labelled per section; conflicting snapshots are NOT merged.

## Context for Gemini
Calgary GTA is Tanaz's TypeScript driving/RP game (ported from his FiveM Lua CalgaryGTA), currently playable only inside Muse — no domain, hosting, or public release until he lifts that boundary. One spread-out map, three cities: Atlanta 1017 (south, biggest), Chicago 312 (NE), Mount 770 (NW, Mt. Fuugee & GeePee country). Core loop he cares about: drive every road; a road is ENTERED on arrival and VERIFIED after 50m+ in one drive; alleys run behind nearly every street and count separately; three named bridges are verifiable roads. Tanaz uses Gemini for bulk reading and asks for crisp verdicts/grades, balance checks, and gap-spotting — answer from this data, flag anything not in it instead of inventing roads, prices, or part numbers. His explicit rules are exact; creative suggestions for gaps are welcome if flagged as inventions for his veto.

## Cities
| City | Code | Region | Districts | Spawn |
|---|---|---|---|---|
| Atlanta | 1017 | south | Stovall, Hollis, Fairline, Cotton Row, Bellwood, Terrace, Quarry, Primrose, Crystal Lake, Dunwood, Aspen, Birch, Larch, Dogwood, Jasper, Peachtree East, Birdsong | Jasper Ave / South Metro (-480,-7280,31) |
| Chicago | 312 | north_coast | Foundry Flats, Harrow Heights, Bayfront, Kestrel Park, Grande P, Eastgate, Saltwater Strand, Lighthouse Point | Bayfront / North Harbor (-3000,-6000,33) |
| Mount (Mt. Fuugee & GeePee) | 770 | geepee | Pine Hollow, The West Woods, Copper Hills, Hunting Grounds, Hollow Creek Lumber Yard, Sundown Beach | HODL St / Central Flats (-6428,-6510,35) |

Mount POIs: West Woods Hunting Grounds (-7580,-6350,48, r=300), Antler Lodge (-7510,-6284,38.1), Freight Way & Container Rd (-4696,-6500,32). GeePee = countryside outside both city radii (game-data core); identical inventory/economy across cities is a hard rule.

## Verification rule
- ENTER on arrival; VERIFIED at 50m+ driven in one drive. `verified === (bestDistanceM >= 50)`.
- Alleys: behind nearly every street, named "Alley (behind X)", verified separately.
- Bridges are verifiable roads: Peachtree Skyway Bridge, Grant Park Bridge (Atlanta), Great Lakes Bridge (Chicago side).

## Coverage — latest known (Tanaz paste, 2026-12-14 evening, generated 2026-12-15T01:10:50Z)
- Atlanta 1017: streets 132/132 in the game's coverage block (that 132 includes the 2 bridges; split out: 130/130 non-bridge streets + 2/2 bridges), alleys 107/108 — only unverified: Alley (behind West End Ave), best 42m. Distinct Atlanta roads: **239/240 verified** (do NOT add 132+2+107 — bridges double-count). Total driven 182.85 km.
- Whole game after the lumberMill build, 2026-12-14 evening: coverage pull-down read **302/303** — consistent with Atlanta 239/240 + Chicago/Mount 63/63, i.e. the West End alley is the only unverified road left in the game. Chicago/Mount row tables below are still the older 20:01Z snapshot, so treat their per-road rows as stale, not current.
- Overall earlier same day: 279/303 verified (92%, 153.34 km) — Atlanta 229/242, Chicago 25, Mount 27. Superseded for Atlanta by the paste above; Chicago/Mount counts from that snapshot.

## Coverage — on-disk snapshot (verification-log-2026-12-14.json, generatedAt 2026-12-14T20:01:00Z, older than paste)
- Atlanta 1017: 200/234 verified in file
- Chicago 312: 25/28 verified in file
- Mount 770: 25/28 verified in file
- File totalDrivenM: 131135 (131.13 km), rule: ENTER on arrival, VERIFIED at 50m+ in one drive
- Note: on-disk Atlanta rows = 234 (117/127 streets, 1/2 bridges, 82/105 alleys) vs paste totals 242 — file predates evening driving and some roads; do not treat file as current coverage.

## Roads — Atlanta 1017 (240 rows, 239 verified — Tanaz paste generated 2026-12-15T01:10:50Z, saved to calgary-gta-project/data/atlanta-1017-verification.json)
| Road | Type | Alley | Best m | Total m | Drives | Verified |
|---|---|---|---|---|---|---|
| 10th St | street | no | 143 | 322 | 9 | YES |
| 11th St | street | no | 137 | 264 | 8 | YES |
| 12th St | street | no | 93 | 107 | 2 | YES |
| 13th St | street | no | 98 | 160 | 5 | YES |
| 14th St | street | no | 168 | 1527 | 25 | YES |
| 15th St | street | no | 147 | 838 | 18 | YES |
| 16th St | street | no | 94 | 329 | 10 | YES |
| 17th St | street | no | 138 | 447 | 11 | YES |
| 18th St | street | no | 138 | 819 | 19 | YES |
| 19th St | street | no | 69 | 255 | 8 | YES |
| 1st St | street | no | 118 | 621 | 18 | YES |
| 20th St | street | no | 167 | 503 | 12 | YES |
| 21st St | street | no | 129 | 1022 | 24 | YES |
| 22nd St | street | no | 50 | 139 | 5 | YES |
| 23rd St | street | no | 158 | 553 | 10 | YES |
| 24th St | street | no | 119 | 880 | 18 | YES |
| 25th St | street | no | 163 | 860 | 14 | YES |
| 26th St | street | no | 111 | 559 | 15 | YES |
| 27th St | street | no | 85 | 460 | 14 | YES |
| 28th St | street | no | 149 | 468 | 12 | YES |
| 29th St | street | no | 155 | 1173 | 26 | YES |
| 2nd St | street | no | 158 | 664 | 16 | YES |
| 30th St | street | no | 101 | 487 | 13 | YES |
| 31st St | street | no | 120 | 547 | 17 | YES |
| 32nd St | street | no | 130 | 1294 | 32 | YES |
| 33rd St | street | no | 101 | 693 | 26 | YES |
| 34th St | street | no | 76 | 661 | 21 | YES |
| 3rd St | street | no | 61 | 194 | 10 | YES |
| 4th St | street | no | 59 | 204 | 11 | YES |
| 5th St | street | no | 245 | 653 | 13 | YES |
| 6th St | street | no | 155 | 1271 | 25 | YES |
| 7th St | street | no | 118 | 508 | 13 | YES |
| 8th St | street | no | 145 | 317 | 6 | YES |
| 9th St | street | no | 117 | 239 | 5 | YES |
| Adair Park Cres | crescent | no | 124 | 375 | 6 | YES |
| Adamsville St | street | no | 72 | 270 | 7 | YES |
| Alley (behind 11th St) | alley | yes | 148 | 970 | 17 | YES |
| Alley (behind 12th St) | alley | yes | 168 | 709 | 13 | YES |
| Alley (behind 13th St) | alley | yes | 223 | 957 | 14 | YES |
| Alley (behind 14th St) | alley | yes | 138 | 346 | 10 | YES |
| Alley (behind 16th St) | alley | yes | 89 | 279 | 10 | YES |
| Alley (behind 17th St) | alley | yes | 61 | 169 | 8 | YES |
| Alley (behind 18th St) | alley | yes | 157 | 626 | 19 | YES |
| Alley (behind 19th St) | alley | yes | 164 | 491 | 9 | YES |
| Alley (behind 1st St) | alley | yes | 88 | 374 | 11 | YES |
| Alley (behind 21st St) | alley | yes | 127 | 741 | 18 | YES |
| Alley (behind 22nd St) | alley | yes | 117 | 400 | 11 | YES |
| Alley (behind 23rd St) | alley | yes | 251 | 361 | 7 | YES |
| Alley (behind 24th St) | alley | yes | 81 | 198 | 9 | YES |
| Alley (behind 26th St) | alley | yes | 143 | 386 | 11 | YES |
| Alley (behind 27th St) | alley | yes | 112 | 327 | 9 | YES |
| Alley (behind 28th St) | alley | yes | 80 | 462 | 16 | YES |
| Alley (behind 29th St) | alley | yes | 162 | 802 | 19 | YES |
| Alley (behind 2nd St) | alley | yes | 166 | 470 | 13 | YES |
| Alley (behind 31st St) | alley | yes | 297 | 765 | 17 | YES |
| Alley (behind 32nd St) | alley | yes | 218 | 724 | 21 | YES |
| Alley (behind 33rd St) | alley | yes | 70 | 381 | 18 | YES |
| Alley (behind 34th St) | alley | yes | 117 | 975 | 21 | YES |
| Alley (behind 3rd St) | alley | yes | 71 | 348 | 17 | YES |
| Alley (behind 4th St) | alley | yes | 258 | 487 | 9 | YES |
| Alley (behind 6th St) | alley | yes | 150 | 833 | 19 | YES |
| Alley (behind 7th St) | alley | yes | 165 | 405 | 11 | YES |
| Alley (behind 8th St) | alley | yes | 114 | 136 | 3 | YES |
| Alley (behind 9th St) | alley | yes | 117 | 321 | 8 | YES |
| Alley (behind Adair Park Cres) | alley | yes | 172 | 430 | 10 | YES |
| Alley (behind Adamsville St) | alley | yes | 132 | 376 | 7 | YES |
| Alley (behind Ansley Park Cres) | alley | yes | 118 | 428 | 9 | YES |
| Alley (behind Aspen Cres) | alley | yes | 168 | 256 | 5 | YES |
| Alley (behind Atlantic Station Ave) | alley | yes | 68 | 284 | 10 | YES |
| Alley (behind Avondale Estates Cres) | alley | yes | 158 | 453 | 11 | YES |
| Alley (behind Bellwood Blvd) | alley | yes | 221 | 425 | 10 | YES |
| Alley (behind Ben Hill Rd) | alley | yes | 85 | 383 | 7 | YES |
| Alley (behind Birch Blvd) | alley | yes | 128 | 276 | 7 | YES |
| Alley (behind Birdsong Cres) | alley | yes | 281 | 494 | 11 | YES |
| Alley (behind Briarcliff Ave) | alley | yes | 140 | 386 | 10 | YES |
| Alley (behind Brookhaven Rd) | alley | yes | 104 | 306 | 7 | YES |
| Alley (behind Buckhead Ave) | alley | yes | 118 | 356 | 7 | YES |
| Alley (behind Cabbagetown Ave) | alley | yes | 154 | 791 | 14 | YES |
| Alley (behind Capitol View Blvd) | alley | yes | 54 | 59 | 2 | YES |
| Alley (behind Cascade Rd) | alley | yes | 57 | 194 | 6 | YES |
| Alley (behind Castleberry Hill Blvd) | alley | yes | 263 | 378 | 6 | YES |
| Alley (behind Chamblee Rd) | alley | yes | 70 | 238 | 9 | YES |
| Alley (behind Chattahoochee Ave) | alley | yes | 107 | 302 | 9 | YES |
| Alley (behind Cheshire Bridge Blvd) | alley | yes | 94 | 312 | 7 | YES |
| Alley (behind Clairmont St) | alley | yes | 136 | 473 | 12 | YES |
| Alley (behind Clarkston Ln) | alley | yes | 199 | 602 | 14 | YES |
| Alley (behind College Park Rd) | alley | yes | 174 | 786 | 20 | YES |
| Alley (behind Cotton Row Cres) | alley | yes | 81 | 381 | 9 | YES |
| Alley (behind Crystal Lake Rd) | alley | yes | 229 | 566 | 14 | YES |
| Alley (behind Dogwood Ave) | alley | yes | 204 | 453 | 10 | YES |
| Alley (behind Duluth Rd) | alley | yes | 89 | 356 | 9 | YES |
| Alley (behind Dunwood Rd) | alley | yes | 63 | 142 | 4 | YES |
| Alley (behind Dunwoody Cres) | alley | yes | 75 | 311 | 10 | YES |
| Alley (behind East Atlanta Village Blvd) | alley | yes | 117 | 471 | 11 | YES |
| Alley (behind East Decatur Ave) | alley | yes | 110 | 295 | 7 | YES |
| Alley (behind East Point St) | alley | yes | 168 | 616 | 18 | YES |
| Alley (behind Edgewood St) | alley | yes | 146 | 192 | 3 | YES |
| Alley (behind Fairline Rd) | alley | yes | 75 | 202 | 7 | YES |
| Alley (behind Garden Hills Rd) | alley | yes | 74 | 274 | 9 | YES |
| Alley (behind Grant Park Cres) | alley | yes | 108 | 325 | 12 | YES |
| Alley (behind Greenbriar Cres) | alley | yes | 90 | 164 | 5 | YES |
| Alley (behind Hapeville Blvd) | alley | yes | 117 | 167 | 5 | YES |
| Alley (behind Hollis St) | alley | yes | 109 | 357 | 8 | YES |
| Alley (behind Inman Park Ln) | alley | yes | 90 | 245 | 8 | YES |
| Alley (behind Jasper St) | alley | yes | 322 | 1040 | 15 | YES |
| Alley (behind Johns Creek St) | alley | yes | 146 | 239 | 5 | YES |
| Alley (behind Jonesboro Ave) | alley | yes | 79 | 215 | 6 | YES |
| Alley (behind Kirkwood Cres) | alley | yes | 63 | 220 | 6 | YES |
| Alley (behind Lakewood Blvd) | alley | yes | 118 | 587 | 18 | YES |
| Alley (behind Larch Ln) | alley | yes | 233 | 469 | 14 | YES |
| Alley (behind Lavista Ln) | alley | yes | 81 | 239 | 5 | YES |
| Alley (behind Lilburn Blvd) | alley | yes | 52 | 179 | 7 | YES |
| Alley (behind Lindbergh St) | alley | yes | 78 | 198 | 9 | YES |
| Alley (behind Little Five Points Ave) | alley | yes | 54 | 61 | 2 | YES |
| Alley (behind Magnolia Ave) | alley | yes | 137 | 335 | 7 | YES |
| Alley (behind Marietta St) | alley | yes | 107 | 364 | 8 | YES |
| Alley (behind Mechanicsville Rd) | alley | yes | 161 | 329 | 4 | YES |
| Alley (behind Midtown St) | alley | yes | 246 | 503 | 8 | YES |
| Alley (behind Morrow St) | alley | yes | 122 | 316 | 5 | YES |
| Alley (behind Norcross Cres) | alley | yes | 75 | 213 | 7 | YES |
| Alley (behind North Druid Ln) | alley | yes | 296 | 897 | 23 | YES |
| Alley (behind Oakland City Ln) | alley | yes | 134 | 533 | 12 | YES |
| Alley (behind Old Fourth Ward Rd) | alley | yes | 168 | 288 | 6 | YES |
| Alley (behind Palmetto Ln) | alley | yes | 94 | 346 | 8 | YES |
| Alley (behind Peachtree Battle St) | alley | yes | 68 | 331 | 11 | YES |
| Alley (behind Peachtree East Rd) | alley | yes | 153 | 725 | 15 | YES |
| Alley (behind Perimeter Center Blvd) | alley | yes | 65 | 252 | 8 | YES |
| Alley (behind Primrose St) | alley | yes | 119 | 350 | 9 | YES |
| Alley (behind Quarry Ave) | alley | yes | 238 | 1009 | 19 | YES |
| Alley (behind Red Clay Rd) | alley | yes | 95 | 129 | 2 | YES |
| Alley (behind Reynoldstown Ln) | alley | yes | 118 | 320 | 6 | YES |
| Alley (behind Riverdale Rd) | alley | yes | 76 | 350 | 8 | YES |
| Alley (behind Roswell Ln) | alley | yes | 53 | 263 | 7 | YES |
| Alley (behind Sandy Springs St) | alley | yes | 90 | 253 | 9 | YES |
| Alley (behind Scottdale Blvd) | alley | yes | 105 | 298 | 8 | YES |
| Alley (behind Smyrna Ave) | alley | yes | 106 | 272 | 9 | YES |
| Alley (behind Stovall Ave) | alley | yes | 55 | 148 | 5 | YES |
| Alley (behind Terrace Ln) | alley | yes | 94 | 302 | 8 | YES |
| Alley (behind Tucker Ave) | alley | yes | 275 | 384 | 8 | YES |
| Alley (behind Union City Cres) | alley | yes | 132 | 281 | 9 | YES |
| Alley (behind Vinings Blvd) | alley | yes | 236 | 473 | 9 | YES |
| Alley (behind Virginia Highland Ln) | alley | yes | 110 | 240 | 6 | YES |
| Alley (behind West End Ave) | alley | yes | 42 | 161 | 7 | no |
| Alley (behind West Midtown Ln) | alley | yes | 90 | 410 | 13 | YES |
| Alpharetta Ave | avenue | no | 144 | 419 | 11 | YES |
| Ansley Park Cres | crescent | no | 111 | 327 | 7 | YES |
| Aspen Cres | crescent | no | 285 | 861 | 10 | YES |
| Atlantic Station Ave | avenue | no | 59 | 417 | 12 | YES |
| Avondale Estates Cres | crescent | no | 61 | 204 | 9 | YES |
| Bellwood Blvd | boulevard | no | 298 | 1486 | 16 | YES |
| Ben Hill Rd | road | no | 77 | 366 | 10 | YES |
| Birch Blvd | boulevard | no | 298 | 368 | 4 | YES |
| Birdsong Cres | crescent | no | 276 | 1197 | 14 | YES |
| Briarcliff Ave | avenue | no | 105 | 339 | 10 | YES |
| Brookhaven Rd | road | no | 136 | 980 | 22 | YES |
| Buckhead Ave | avenue | no | 109 | 221 | 6 | YES |
| Cabbagetown Ave | avenue | no | 124 | 305 | 5 | YES |
| Capitol View Blvd | boulevard | no | 128 | 337 | 3 | YES |
| Cascade Heights Ave | avenue | no | 124 | 495 | 12 | YES |
| Cascade Rd | road | no | 151 | 327 | 7 | YES |
| Castleberry Hill Blvd | boulevard | no | 216 | 716 | 11 | YES |
| Chamblee Rd | road | no | 123 | 578 | 10 | YES |
| Chattahoochee Ave | avenue | no | 77 | 260 | 8 | YES |
| Cheshire Bridge Blvd | boulevard | no | 242 | 491 | 10 | YES |
| Clairmont St | street | no | 125 | 344 | 10 | YES |
| Clarkston Ln | lane | no | 159 | 359 | 8 | YES |
| College Park Rd | road | no | 123 | 535 | 16 | YES |
| Cotton Row Cres | crescent | no | 109 | 273 | 7 | YES |
| Crystal Lake Rd | road | no | 223 | 606 | 8 | YES |
| Dogwood Ave | avenue | no | 266 | 1613 | 23 | YES |
| Doraville St | street | no | 145 | 1334 | 26 | YES |
| Duluth Rd | road | no | 144 | 313 | 9 | YES |
| Dunwood Rd | road | no | 155 | 420 | 11 | YES |
| Dunwoody Cres | crescent | no | 86 | 411 | 13 | YES |
| East Atlanta Village Blvd | boulevard | no | 107 | 345 | 7 | YES |
| East Decatur Ave | avenue | no | 146 | 450 | 8 | YES |
| East Point St | street | no | 320 | 2063 | 31 | YES |
| Edgewood St | street | no | 90 | 117 | 3 | YES |
| Emory Rd | road | no | 104 | 272 | 7 | YES |
| Fairburn Blvd | boulevard | no | 422 | 808 | 12 | YES |
| Fairline Rd | road | no | 175 | 445 | 6 | YES |
| Forest Park Ln | lane | no | 115 | 339 | 6 | YES |
| Garden Hills Rd | road | no | 116 | 510 | 10 | YES |
| Grant Park Bridge | bridge | no | 1260 | 1469 | 9 | YES |
| Grant Park Cres | crescent | no | 236 | 1047 | 11 | YES |
| Greenbriar Cres | crescent | no | 153 | 586 | 11 | YES |
| Hapeville Blvd | boulevard | no | 103 | 232 | 7 | YES |
| Hollis St | street | no | 244 | 780 | 11 | YES |
| I-1017 East | highway | no | 136 | 449 | 9 | YES |
| I-1017 North | highway | no | 257 | 1024 | 20 | YES |
| I-1017 South | highway | no | 147 | 816 | 16 | YES |
| I-1017 West | highway | no | 204 | 382 | 4 | YES |
| Inman Park Ln | lane | no | 234 | 471 | 6 | YES |
| Jasper St | street | no | 281 | 736 | 15 | YES |
| Johns Creek St | street | no | 94 | 400 | 10 | YES |
| Jonesboro Ave | avenue | no | 165 | 526 | 11 | YES |
| Kirkwood Cres | crescent | no | 100 | 287 | 7 | YES |
| Lakewood Blvd | boulevard | no | 269 | 1434 | 20 | YES |
| Larch Ln | lane | no | 263 | 878 | 15 | YES |
| Lavista Ln | lane | no | 89 | 285 | 7 | YES |
| Lenox Cres | crescent | no | 105 | 495 | 13 | YES |
| Lilburn Blvd | boulevard | no | 230 | 478 | 11 | YES |
| Lindbergh St | street | no | 104 | 558 | 14 | YES |
| Little Five Points Ave | avenue | no | 127 | 462 | 8 | YES |
| Magnolia Ave | avenue | no | 75 | 257 | 7 | YES |
| Marietta St | street | no | 137 | 803 | 15 | YES |
| Mechanicsville Rd | road | no | 124 | 325 | 6 | YES |
| Midtown St | street | no | 240 | 1265 | 14 | YES |
| Morningside Rd | road | no | 122 | 488 | 10 | YES |
| Morrow St | street | no | 129 | 712 | 15 | YES |
| Norcross Cres | crescent | no | 303 | 466 | 8 | YES |
| North Druid Ln | lane | no | 318 | 2704 | 36 | YES |
| Oakland City Ln | lane | no | 53 | 61 | 2 | YES |
| Old Fourth Ward Rd | road | no | 63 | 86 | 3 | YES |
| Palmetto Ln | lane | no | 75 | 455 | 12 | YES |
| Peachtree Battle St | street | no | 122 | 340 | 10 | YES |
| Peachtree East Rd | road | no | 270 | 642 | 7 | YES |
| Peachtree Skyway Bridge | bridge | no | 1101 | 1244 | 5 | YES |
| Perimeter Center Blvd | boulevard | no | 138 | 458 | 8 | YES |
| Piedmont Heights Blvd | boulevard | no | 93 | 274 | 7 | YES |
| Primrose St | street | no | 245 | 1038 | 19 | YES |
| Quarry Ave | avenue | no | 278 | 1444 | 18 | YES |
| Red Clay Rd | road | no | 201 | 353 | 6 | YES |
| Reynoldstown Ln | lane | no | 126 | 283 | 4 | YES |
| Riverdale Rd | road | no | 71 | 204 | 6 | YES |
| Roswell Ln | lane | no | 86 | 206 | 6 | YES |
| Sandy Springs St | street | no | 113 | 526 | 12 | YES |
| Scottdale Blvd | boulevard | no | 127 | 624 | 14 | YES |
| Smyrna Ave | avenue | no | 116 | 235 | 4 | YES |
| Stone Mountain Ln | lane | no | 149 | 375 | 9 | YES |
| Stovall Ave | avenue | no | 72 | 286 | 8 | YES |
| Summerhill St | street | no | 117 | 291 | 7 | YES |
| Sweet Auburn Cres | crescent | no | 110 | 359 | 8 | YES |
| Terrace Ln | lane | no | 235 | 866 | 11 | YES |
| Tucker Ave | avenue | no | 193 | 277 | 5 | YES |
| Union City Cres | crescent | no | 103 | 904 | 25 | YES |
| Vinings Blvd | boulevard | no | 306 | 445 | 14 | YES |
| Virginia Highland Ln | lane | no | 126 | 430 | 10 | YES |
| West End Ave | avenue | no | 460 | 944 | 10 | YES |
| West Midtown Ln | lane | no | 236 | 300 | 6 | YES |

## Roads — Chicago 312 (28 rows on disk, 25 verified in 20:01Z snapshot)
| Road | Type | Alley | Best m | Total m | Drives | Verified (snapshot) |
|---|---|---|---|---|---|---|
| Alley (behind Bayfront Rd) | alley | yes | 214 | 246 | 2 | YES |
| Alley (behind Eastgate Cres) | alley | yes | 225 | 350 | 5 | YES |
| Alley (behind Englewood Blvd) | alley | yes | 458 | 1133 | 8 | YES |
| Alley (behind Foundry Flats Ave) | alley | yes | 316 | 436 | 6 | YES |
| Alley (behind Grande P Rd) | alley | yes | 370 | 450 | 4 | YES |
| Alley (behind Harrow Heights St) | alley | yes | 193 | 198 | 2 | YES |
| Alley (behind Lighthouse Point Ln) | alley | yes | 191 | 232 | 3 | YES |
| Alley (behind Logan Blvd) | alley | yes | 21 | 21 | 1 | no |
| Alley (behind Pilsen Ave) | alley | yes | 63 | 145 | 4 | YES |
| Alley (behind Rogers Park Rd) | alley | yes | 165 | 222 | 3 | YES |
| Alley (behind Saltwater Strand Blvd) | alley | yes | 427 | 498 | 5 | YES |
| Alley (behind Uptown Ave) | alley | yes | 61 | 162 | 5 | YES |
| Bayfront Rd | road | no | 160 | 363 | 5 | YES |
| Eastgate Cres | crescent | no | 657 | 758 | 3 | YES |
| Englewood Blvd | boulevard | no | 230 | 819 | 9 | YES |
| Foundry Flats Ave | avenue | no | 437 | 711 | 7 | YES |
| Grande P Rd | road | no | 428 | 797 | 5 | YES |
| Great Lakes Bridge | bridge | no | 2778 | 2933 | 4 | YES |
| Harrow Heights St | street | no | 486 | 492 | 2 | YES |
| I-312 North | highway | no | 208 | 415 | 4 | YES |
| I-312 South | highway | no | 10 | 10 | 1 | no |
| I-312 West | highway | no | 456 | 1767 | 8 | YES |
| Lighthouse Point Ln | lane | no | 684 | 1261 | 5 | YES |
| Logan Blvd | boulevard | no | 16 | 16 | 1 | no |
| Pilsen Ave | avenue | no | 152 | 267 | 5 | YES |
| Rogers Park Rd | road | no | 67 | 67 | 1 | YES |
| Saltwater Strand Blvd | boulevard | no | 320 | 1254 | 10 | YES |
| Uptown Ave | avenue | no | 121 | 144 | 2 | YES |

## Roads — Mount 770 (28 rows on disk, 25 verified in 20:01Z snapshot)
| Road | Type | Alley | Best m | Total m | Drives | Verified (snapshot) |
|---|---|---|---|---|---|---|
| Alley (behind Beaver Creek Ln) | alley | yes | 99 | 286 | 6 | YES |
| Alley (behind Copper Hills Rd) | alley | yes | 16 | 16 | 1 | no |
| Alley (behind Elk Meadow Rd) | alley | yes | 96 | 108 | 2 | YES |
| Alley (behind GeePee Flats Rd) | alley | yes | 573 | 931 | 3 | YES |
| Alley (behind Hollow Creek Lumber Yard Cres) | alley | yes | 157 | 466 | 7 | YES |
| Alley (behind Hunting Grounds Rd) | alley | yes | 171 | 316 | 7 | YES |
| Alley (behind Moose Run Rd) | alley | yes | 239 | 356 | 5 | YES |
| Alley (behind Pine Hollow Ave) | alley | yes | 288 | 622 | 8 | YES |
| Alley (behind Summit Rd) | alley | yes | 327 | 551 | 9 | YES |
| Alley (behind Sundown Beach Blvd) | alley | yes | 168 | 428 | 4 | YES |
| Alley (behind Tamarack Ln) | alley | yes | 119 | 119 | 1 | YES |
| Alley (behind The West Woods St) | alley | yes | 272 | 563 | 8 | YES |
| Beaver Creek Ln | lane | no | 389 | 846 | 8 | YES |
| Copper Hills Rd | road | no | 13 | 13 | 1 | no |
| Elk Meadow Rd | road | no | 519 | 566 | 3 | YES |
| GeePee Flats Rd | road | no | 623 | 660 | 3 | YES |
| Hollow Creek Lumber Yard Cres | crescent | no | 119 | 282 | 5 | YES |
| Hunting Grounds Rd | road | no | 587 | 1116 | 8 | YES |
| Hwy 770 East | highway | no | 16 | 16 | 1 | no |
| Hwy 770 North | highway | no | 893 | 1754 | 8 | YES |
| Hwy 770 South | highway | no | 927 | 1256 | 8 | YES |
| Hwy 770 West | highway | no | 351 | 514 | 4 | YES |
| Moose Run Rd | road | no | 613 | 1753 | 8 | YES |
| Pine Hollow Ave | avenue | no | 239 | 409 | 7 | YES |
| Summit Rd | road | no | 913 | 1139 | 8 | YES |
| Sundown Beach Blvd | boulevard | no | 541 | 1184 | 8 | YES |
| Tamarack Ln | lane | no | 277 | 277 | 1 | YES |
| The West Woods St | street | no | 603 | 890 | 6 | YES |

## Jobs (calgary-gta data.ts)
| Job | Label | Base salary | Grades | Whitelisted |
|---|---|---|---|---|
| unemployed | Unemployed / Welfare | $50 | Citizen 50 | no |
| taxi | Calgary Metro Cab Co. | $180 | Rookie 180 / Senior 225 / Dispatch Lead 265 | no |
| mechanic | Foundry & Jasper Customs | $220 | Apprentice 220 / Certified 280 / Foreman 340 | no |
| ems | Emergency Medical Services | $300 | EMT 300 / Paramedic 360 / Trauma Surgeon 420 / Chief 480 | yes |
| police | Calgary GTA Police & Sheriff | $320 | Cadet 320 / Officer 385 / Detective 450 / Chief 525 | yes |
| trucker | Freight Way Interstate Hauling | $240 | Local 240 / Long-Haul 310 / Dispatcher 365 | no |
| lumberjack | Hollow Creek & Copper Hills Logging | $215 | Timber Cutter 215 / Mill Operator 270 | no |
| hunter | Antler Lodge Outfitters | $200 | Tracker 200 / Master Guide 255 | no |
| security | Gruppe Sechs Armored | $260 | Guard 260 / Vault Escort 320 | no |

Operations: freight_corridor (trucker, $900-1450 bank, 900s cd), timber_haul (lumberjack, $750-1200, 720s), west_woods_hunt (hunter, $650-1100 cash, 600s), armored_reserve (security, $1150-1700, 1200s, NO map hub — known quirk), corner_store_heist (illegal, minPolice 2, $1250-2850), mount_contraband (illegal, minPolice 3, $3600-6600).

## lumberMill job (Hollow Creek Lumber Yard, pasted 2026-12-14)
# lumberMill-jobs — Hollow Creek Lumber Yard (pasted 2026-12-14)
West Woods, south of West Reach Parkway, east of Pine Hollow. Millyard Road off parkway, Timber Yard Lane from Pine Hollow Road. Logging in Copper Hills woods south.
Rules in game core js-snippets/lumbermill.js (/apply lumbermill). Client: markers saw/office/8 felling spots within 40m, E = /fell /mill /sellplanks, pause-map blips. ensure fourtune; ensure lumberMill-jobs.
Grades Logger/Sawyer/Yard Boss: paycheck $180/$260/$380 + 13 gold/hr. /fell: 1 log 12kg, 2/bag, trunk haul, regrow 8min, cap 12 logs/hr/player relog-proof. /mill: log→4 planks + $25/$30/$40 piece pay. /sellplanks: $30/plank cash, anyone sells, only on-duty makes. Logger total $145/log + paycheck.
config.lua mirrors lumbermill.js spots; drift test in game.test.js. Headless fengari 8/8 + 5 rule tests; NOT run in FXServer yet. Walk spots and adjust both files.

## Vehicles
game-data catalog: 43 entries (12 classes incl. planes/boats; custom GRT-777 $77k, BUSH-777 plane $95k, HAUL-777 $850k, FRGT-777 boat $1.5M, TUG-777 $220k; 5 emergency job-locked $0). calgary-gta STOCK_VEHICLES: 38 stock models. Starter car: Benefactor Panto ($9,000). Full names/prices in JSON export.

## Items
21 items (game-data): water, sandwich, coffee, donut, bandage, medkit, phone, radio, repairkit, toolbox, lockpick, fuelcan, glock19, machete, bearspray, blackdraco, mini223 (GeePee 223), rightturbo, grapeblunt, kevlarvest, halfhalf. Max carry 30kg; starter: 2 water, 1 sandwich, 1 phone. Ammo types: ammo_9mm, ammo_223, ammo_762, ammo_12g.

## Project structure (calgary-gta-project scaffold, local only)
```
calgary-gta-project/  README, package.json (workspaces), docker-compose (Postgres+server+frontend)
  frontend/  Vite+TS: game/(loop,map,vehicles,coverage) ui/phone telemetry(batch->server, no client token)
  server/    Node+Express: routes(auth,player,economy,jobs,vehicles,verification,telemetry->Axiom) db/schema+migrations
  shared/    types + data + telemetry contract
  scripts/   dev, seed, import-verification (validate/--summary), deploy-checklist (dry-run only)
  data/      atlanta-1017-verification.json
```
Axiom telemetry planned eventually (scoped ingest token server-side only); not wired. Boundary: inside Muse only until Tanaz says otherwise.

## Known gaps in this export
- Chicago/Mount: only 28 road rows each on disk vs 35/28 expected totals — Chicago list incomplete on disk; no Chicago/Mount paste tonight.
- Atlanta row table above IS the latest paste (239/240 distinct, generated 2026-12-15T01:10:50Z), now saved as calgary-gta-project/data/atlanta-1017-verification.json and validated with scripts/import-verification.mjs --summary (exit 0; its one warning is definitional: script splits bridges out of streets, game coverage includes them). Chicago/Mount tables remain the older 20:01Z snapshot.
- No road geometry/coords per road on disk (names/types/distances only); elevation/grade in paste are model estimates.
- lumberMill: now LIVE as a playable job inside Calgary GTA (Muse Space, verified end-to-end 2026-12-14: fell→trunk→mill→sell, $145/log Logger, anyone-can-sell off duty; creative calls flagged in Help: promotion at 36/108 lifetime logs milled, 3 kg planks, trunk capacity by vehicle class, yard in Mount 770 southwest woods). The FiveM/FXServer version is still not run in FXServer; its spot placement remains untested there.

## Paste-ready prompt for Gemini
```
You are helping Tanaz with Calgary GTA, his TypeScript driving/RP game (Atlanta 1017 / Chicago 312 / Mount 770). Read the attached map export fully. Rules: ENTER on arrival, VERIFIED at 50m+ in one drive; alleys count separately; his explicit numbers are exact — never invent roads, prices, or coordinates; flag gaps instead. Give crisp verdicts first, then detail. Task: <write your question here — e.g. grade the lumberMill job balance vs other jobs, spot map/coverage gaps, or suggest what to build next>.
```
