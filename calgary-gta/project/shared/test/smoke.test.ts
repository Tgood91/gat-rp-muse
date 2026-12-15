import { describe, it, expect } from "vitest";
import { CITIES, VERIFY_THRESHOLD_M } from "../src/index.js";
describe("shared", () => {
  it("has three cities", () => expect(CITIES).toHaveLength(3));
  it("verify threshold is 50m", () => expect(VERIFY_THRESHOLD_M).toBe(50));
});
