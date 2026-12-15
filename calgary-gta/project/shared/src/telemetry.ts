// Event contract shared client/server. Spec: proactivity/calgary-gta-axiom-telemetry-plan.md
// Never logged: wallet, email, IP, real location, chat text.
export const TELEMETRY_EVENTS = ["session_start","drive_start","drive_end","road_verified",
  "coverage_milestone","job_completed","client_error","perf_sample"] as const;
export type TelemetryEventName = typeof TELEMETRY_EVENTS[number];
export interface TelemetryEvent { event: TelemetryEventName; session_id: string; build: string;
  city?: string; [k: string]: unknown; }
