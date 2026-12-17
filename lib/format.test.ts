import { describe, expect, it } from "vitest";
import {
  formatINR,
  formatOrderTimestamp,
  getDiscountPercent,
  getEstimatedDeliveryDate,
} from "@/lib/format";

describe("formatINR", () => {
  it("formats rupee amounts in en-IN grouping without decimals", () => {
    expect(formatINR(1299)).toBe("₹1,299");
    expect(formatINR(12499)).toBe("₹12,499");
    expect(formatINR(189999)).toBe("₹1,89,999");
    expect(formatINR(0)).toBe("₹0");
  });
});

describe("getDiscountPercent", () => {
  it("rounds discount percentage from mrp and price", () => {
    expect(getDiscountPercent(799, 950)).toBe(16);
    expect(getDiscountPercent(749, 999)).toBe(25);
    expect(getDiscountPercent(1000, 1000)).toBe(0);
    expect(getDiscountPercent(1200, 1000)).toBe(0);
    expect(getDiscountPercent(500, 0)).toBe(0);
  });
});

describe("formatOrderTimestamp and getEstimatedDeliveryDate", () => {
  it("formats valid ISO timestamps cleanly and falls back on invalid strings", () => {
    const formatted = formatOrderTimestamp("2026-12-18T10:30:00.000Z");
    expect(formatted).toContain("2026");
    expect(formatted).toContain("Dec");
    expect(formatOrderTimestamp("not-a-date")).toBe("not-a-date");
  });

  it("computes delivery date exactly 4 days after the base date", () => {
    const base = new Date("2026-12-18T00:00:00.000Z");
    const estimated = getEstimatedDeliveryDate(base);
    expect(estimated).toContain("22");
    expect(estimated).toContain("Dec");
    expect(estimated).toContain("2026");
  });
});
