import { describe, expect, it } from "vitest";
import { COUPONS } from "@/data/coupons";
import { evaluateCoupons, validateManualCoupon } from "@/lib/coupons";

describe("evaluateCoupons", () => {
  it("selects no best offer and marks all coupons unavailable with unlock reasons at low subtotals", () => {
    const result = evaluateCoupons(COUPONS, 560);

    // FIRST100 (min 500) is available; ROLL15 (min 800) needs 240 more
    expect(result.available.map((item) => item.coupon.code)).toEqual([
      "FIRST100",
    ]);
    expect(result.bestOfferCode).toBe("FIRST100");
    expect(result.available[0].isBestOffer).toBe(true);
    expect(result.available[0].unlockReason).toBeNull();

    const roll15 = result.unavailable.find(
      (item) => item.coupon.code === "ROLL15"
    );
    expect(roll15?.missingAmount).toBe(240);
    expect(roll15?.unlockReason).toBe("Add ₹240 more to unlock");
  });

  it("picks the highest-saving coupon as bestOfferCode across subtotal tiers", () => {
    // At 0 subtotal -> none available
    const empty = evaluateCoupons(COUPONS, 0);
    expect(empty.available).toHaveLength(0);
    expect(empty.bestOfferCode).toBeNull();

    // At 1500: FIRST100=100, KINO200=200, ROLL15=225 -> ROLL15 wins
    const mid = evaluateCoupons(COUPONS, 1500);
    expect(mid.bestOfferCode).toBe("ROLL15");
    expect(mid.available.find((c) => c.coupon.code === "ROLL15")?.savings).toBe(
      225
    );

    // At 4500: ROLL15=300, ANALOG20=900, DARKROOM500=500 -> ANALOG20 wins
    const studio = evaluateCoupons(COUPONS, 4500);
    expect(studio.bestOfferCode).toBe("ANALOG20");

    // At 15000: ANALOG20=1000 (capped), PRO12=1500 (capped) -> PRO12 wins
    const pro = evaluateCoupons(COUPONS, 15000);
    expect(pro.bestOfferCode).toBe("PRO12");
  });
});

describe("validateManualCoupon", () => {
  it("returns clear human-readable errors for empty, unknown, and ineligible codes", () => {
    expect(validateManualCoupon("   ", COUPONS, 1000)).toEqual({
      ok: false,
      error: "Enter a coupon code before applying.",
    });

    const unknown = validateManualCoupon("NOPE999", COUPONS, 1000);
    expect(unknown.ok).toBe(false);
    if (!unknown.ok) {
      expect(unknown.error).toContain("NOPE999");
    }

    const unmet = validateManualCoupon("roll15", COUPONS, 560);
    expect(unmet).toEqual({
      ok: false,
      error: "Add ₹240 more to unlock ROLL15 (minimum order ₹800).",
    });
  });

  it("matches valid codes case-insensitively and trims whitespace", () => {
    const valid = validateManualCoupon("  kino200  ", COUPONS, 1500);
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.coupon.code).toBe("KINO200");
    }
  });
});
