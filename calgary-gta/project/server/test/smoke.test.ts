import { describe, it, expect } from "vitest";
import { TELEMETRY_EVENTS } from "@calgary-gta/shared";
describe("server", () => {
  it("telemetry allowlist has the 8 v1 events", () => expect(TELEMETRY_EVENTS).toHaveLength(8));
});
