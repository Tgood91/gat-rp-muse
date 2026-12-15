// Batches to server /api/telemetry. NO Axiom token here — server holds it.
// Buffer, flush 15s / 20 events, sendBeacon on hide, drop silently on failure.
import type { TelemetryEvent, TelemetryEventName } from "@calgary-gta/shared";
const session_id = crypto.randomUUID();
const build = import.meta.env.VITE_BUILD ?? "dev";
let buf: TelemetryEvent[] = [];
function flush(beacon = false) {
  if (!buf.length) return;
  const body = JSON.stringify({ events: buf }); buf = [];
  if (beacon && navigator.sendBeacon)
    navigator.sendBeacon("/api/telemetry", new Blob([body], { type: "application/json" }));
  else fetch("/api/telemetry", { method: "POST", headers: { "content-type": "application/json" },
    body, keepalive: true }).catch(() => {});
}
setInterval(() => flush(), 15_000);
addEventListener("pagehide", () => flush(true));
export const telemetry = {
  track(event: TelemetryEventName, fields: Record<string, unknown> = {}) {
    buf.push({ event, session_id, build, ...fields });
    if (buf.length >= 20) flush();
  },
};
