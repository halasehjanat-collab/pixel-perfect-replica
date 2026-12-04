import { describe, expect, it } from "vitest";
import { building, health, summarize } from "./data";
describe("illustrative building data", () => {
  it("has four individually identified apartments on each of ten floors", () => {
    expect(building.apartments).toHaveLength(40);
    expect(new Set(building.apartments.map((a) => a.id)).size).toBe(40);
    for (let f = 1; f <= 10; f++)
      expect(building.apartments.filter((a) => a.floor === f)).toHaveLength(4);
  });
  it("counts healthy, warning and critical units from apartment status", () => {
    const s = summarize(building.apartments);
    expect([s.healthy, s.warning, s.critical, s.inactive]).toEqual([36, 2, 1, 1]);
  });
  it("treats rented and available units as healthy", () => {
    expect(health("occupied")).toBe("healthy");
    expect(health("available")).toBe("healthy");
    expect(health("maintenance")).toBe("warning");
  });
});
