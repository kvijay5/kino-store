import { describe, expect, it } from "vitest";
import {
  ALL_BANKS,
  DEFAULT_ADDRESSES,
  POPULAR_BANKS,
  UPI_APPS,
} from "@/data/banks";
import { COUPONS } from "@/data/coupons";
import { PRODUCTS } from "@/data/products";

const TRADEMARKED_BRANDS = [
  "kodak",
  "fujifilm",
  "fuji",
  "ilford",
  "cinestill",
  "leica",
  "nikon",
  "canon",
  "pentax",
  "olympus",
  "polaroid",
  "lomography",
  "paterson",
  "jobo",
];

describe("PRODUCTS catalog", () => {
  it("contains 14 products across all 3 categories with unique ids, slugs, variants, and Unsplash URLs", () => {
    expect(PRODUCTS).toHaveLength(14);

    const categories = new Set(PRODUCTS.map((product) => product.category));
    expect(categories).toEqual(
      new Set(["35mm Film", "Cameras", "Darkroom & Carry"])
    );

    const ids = new Set(PRODUCTS.map((p) => p.id));
    const slugs = new Set(PRODUCTS.map((p) => p.slug));
    const images = new Set(PRODUCTS.map((p) => p.imageUrl));
    expect(ids.size).toBe(14);
    expect(slugs.size).toBe(14);
    expect(images.size).toBe(14);

    for (const product of PRODUCTS) {
      expect(Number.isInteger(product.price)).toBe(true);
      expect(Number.isInteger(product.mrp)).toBe(true);
      expect(product.price).toBeLessThan(product.mrp);
      expect(product.spec.length).toBeGreaterThan(0);
      expect(product.variantLabel.length).toBeGreaterThan(0);
      expect(product.variants.length).toBeGreaterThanOrEqual(2);
      expect(product.variants.length).toBeLessThanOrEqual(4);
      expect(product.imageUrl).toMatch(/^https:\/\/images\.unsplash\.com\/photo-/);

      const variantIds = new Set(product.variants.map((v) => v.id));
      expect(variantIds.size).toBe(product.variants.length);

      const textBlob = [
        product.brand,
        product.name,
        product.description,
        product.spec,
      ]
        .join(" ")
        .toLowerCase();

      for (const forbidden of TRADEMARKED_BRANDS) {
        expect(textBlob).not.toContain(forbidden);
      }
    }
  });

  it("covers sub-999, mid-range, and camera threshold price tiers", () => {
    const prices = PRODUCTS.map((p) => p.price);
    expect(prices.some((p) => p < 999)).toBe(true);
    expect(prices.some((p) => p >= 1099 && p <= 4499)).toBe(true);
    expect(prices.some((p) => p >= 6499 && p <= 18999)).toBe(true);
  });
});

describe("COUPONS catalog", () => {
  it("provides 6 flat and capped percentage coupons with integer thresholds", () => {
    expect(COUPONS).toHaveLength(6);

    const flatCoupons = COUPONS.filter((c) => c.type === "flat");
    const percentCoupons = COUPONS.filter((c) => c.type === "percent");
    expect(flatCoupons.length).toBeGreaterThanOrEqual(3);
    expect(percentCoupons.length).toBeGreaterThanOrEqual(3);

    for (const coupon of COUPONS) {
      expect(Number.isInteger(coupon.minOrder)).toBe(true);
      expect(Number.isInteger(coupon.value)).toBe(true);
      expect(coupon.terms.length).toBeGreaterThan(0);
      if (coupon.type === "percent") {
        expect(coupon.maxDiscount).toBeGreaterThan(0);
      }
    }
  });
});

describe("banks, UPI apps, and default addresses", () => {
  it("exports 4 popular banks, 12+ total banks, 3 UPI apps, and 2 addresses with Jaipur default", () => {
    expect(POPULAR_BANKS.map((b) => b.shortName)).toEqual([
      "HDFC",
      "ICICI",
      "SBI",
      "Axis",
    ]);
    expect(ALL_BANKS.length).toBeGreaterThanOrEqual(12);
    expect(UPI_APPS.map((u) => u.name)).toEqual([
      "Google Pay",
      "PhonePe",
      "Paytm",
    ]);

    expect(DEFAULT_ADDRESSES).toHaveLength(2);
    const defaultAddr = DEFAULT_ADDRESSES.find((a) => a.isDefault);
    expect(defaultAddr).toBeDefined();
    expect(defaultAddr?.city).toBe("Jaipur");
    expect(defaultAddr?.state).toBe("Rajasthan");
  });
});
