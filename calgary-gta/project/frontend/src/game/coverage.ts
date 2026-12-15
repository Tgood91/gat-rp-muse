// Street verification: ENTER at >0m, VERIFIED at >=50m continuous on a road.
import { VERIFY_THRESHOLD_M, type StreetLogEntry } from "@calgary-gta/shared";
import { api } from "../api.js";
import { telemetry } from "../telemetry.js";
export async function reportSegment(e: StreetLogEntry, coveragePct: number) {
  if (e.bestM >= VERIFY_THRESHOLD_M && e.verified)
    telemetry.track("road_verified", { road_id: e.roadId, kind: "street", coverage_pct: coveragePct });
  await api.post("/verification/segment", e).catch(() => {}); // offline: queue TODO
}
