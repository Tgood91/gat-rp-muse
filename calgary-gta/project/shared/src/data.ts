// TODO(port): real catalogues live in ~/workspace/gta-rp-server/packages/game-data
// (vehicles 43, items 21, jobs, cities) and roads in packages/calgary-gta.
// Import/copy those here at port time — do not hand-duplicate and drift.
import type { City, VehicleDef } from "./types.js";
export const CITIES: City[] = [
  { id: "atlanta-1017", name: "Atlanta", areaCode: "1017", spawn: [0, 0] },
  { id: "chicago-312", name: "Chicago", areaCode: "312", spawn: [6000, 6000] },
  { id: "mount-770", name: "Mount", areaCode: "770", spawn: [-6000, 6000] },
];
export const STARTER_VEHICLE: VehicleDef = { id: "panto", name: "Benefactor Panto", price: 0, topSpeedKmh: 130 };
export const ROADS: never[] = []; // TODO(port): 303 roads (Atlanta 242, Chicago 35, Mount 28 incl. bridges/highways)
