export type CityId = "atlanta-1017" | "chicago-312" | "mount-770";
export type RoadKind = "street" | "alley" | "bridge" | "highway";
export interface Road { id: string; city: CityId; name: string; kind: RoadKind;
  /** polyline points [x,y] in world metres */ points: [number, number][]; }
export interface City { id: CityId; name: string; areaCode: string; spawn: [number, number]; }
export interface VehicleDef { id: string; name: string; price: number; topSpeedKmh: number; }
export interface JobDef { id: string; name: string; city: CityId; payout: [number, number]; }
export interface ItemDef { id: string; name: string; price: number; stackable: boolean; }
export interface PlayerState { id: string; cash: number; bank: number; city: CityId;
  x: number; y: number; vehicleId: string | null; ownedVehicles: string[]; }
export interface StreetLogEntry { roadId: string; city: CityId; bestM: number;
  totalM: number; drives: number; verified: boolean; lastAt: number; }
export const VERIFY_THRESHOLD_M = 50;
