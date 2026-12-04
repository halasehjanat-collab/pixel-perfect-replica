import { describe, expect, it } from "vitest";
import { building, summarize, visibleApartments, statusLabels } from "./data";
describe("illustrative building data", () => {
  it("has individually identified apartments on every configured floor", () => {
    expect(building.apartments).toHaveLength(24);
    expect(new Set(building.apartments.map((a) => a.id)).size).toBe(24);
    for (const floor of building.floors)
      expect(visibleApartments(building, floor.id, "all")).toHaveLength(4);
  });
  it("computes occupancy and income only from occupied apartments", () => {
    expect(summarize(building.apartments)).toEqual({
      total: 24,
      occupied: 15,
      available: 5,
      maintenance: 3,
      inactive: 1,
      occupancy: 63,
      income: 7950,
    });
  });
  it("filters a selected floor and status together", () => {
    expect(visibleApartments(building, 2, "maintenance").map((a) => a.number)).toEqual(["301"]);
  });
  it("keeps all five requested apartment states distinct", () => {
    expect(Object.keys(statusLabels)).toEqual([
      "available",
      "occupied",
      "maintenance",
      "critical",
      "inactive",
    ]);
  });
});
