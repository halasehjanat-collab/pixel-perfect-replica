import { describe, expect, it } from "vitest";
import { building, buildings, health, paymentSummary, summarize } from "./data";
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
  it("offers several buildings with unique apartments each", () => {
    expect(buildings.length).toBeGreaterThan(1);
    for (const b of buildings) expect(b.apartments).toHaveLength(b.floors * 4);
  });
  it("only rented apartments carry rent payments, and totals split paid from outstanding", () => {
    for (const a of building.apartments) expect(Boolean(a.payment)).toBe(Boolean(a.tenant));
    const s = paymentSummary(building.apartments);
    const rented = building.apartments.filter((a) => a.payment);
    expect(s.paid + s.due + s.overdue).toBe(rented.length);
    expect(s.collected + s.outstanding).toBe(rented.reduce((t, a) => t + a.rent, 0));
  });
});
