import { describe, expect, it } from "vitest";
import { COUPONS } from "@/data/coupons";
import { PRODUCTS } from "@/data/products";
import { computeTotals } from "@/lib/pricing";
import type { Coupon, Product } from "@/types";

function makeFixtureProduct(id: string, price: number, mrp: number): Product {
  return {
    id,
    slug: id,
    name: `Fixture ${id}`,
    brand: "Halide Works",
    category: "35mm Film",
    price,
    mrp,
    spec: "ISO 400 · 36 EXP",
    description: "Fixture film product",
    imageUrl: "https://images.unsplash.com/photo-1751880230630-6b22ba631a6c",
    imageAlt: "Fixture",
    variantLabel: "ISO Stock",
    variants: [{ id: `${id}-v1`, label: "ISO 400" }],
    inStock: true,
  };
}

describe("computeTotals", () => {
  it("returns zeroed totals with isCodAllowed=true for an empty bag", () => {
    const totals = computeTotals([], null);
    expect(totals).toEqual({
      totalMrp: 0,
      subtotal: 0,
      productDiscount: 0,
      deliveryFee: 0,
      couponDiscount: 0,
      amountPayable: 0,
      totalSavings: 0,
      amountForFreeDelivery: 0,
      isCodAllowed: true,
      itemCount: 0,
    });
  });

  it("enforces the ₹999 vs ₹1,000 free-delivery boundary strictly above ₹999", () => {
    const catalog = [
      makeFixtureProduct("p-999", 999, 1200),
      makeFixtureProduct("p-1000", 1000, 1200),
    ];

    const at999 = computeTotals(
      [{ productId: "p-999", variantId: "p-999-v1", quantity: 1 }],
      null,
      catalog
    );
    expect(at999.subtotal).toBe(999);
    expect(at999.deliveryFee).toBe(49);
    expect(at999.amountForFreeDelivery).toBe(1);
    expect(at999.amountPayable).toBe(1048);

    const at1000 = computeTotals(
      [{ productId: "p-1000", variantId: "p-1000-v1", quantity: 1 }],
      null,
      catalog
    );
    expect(at1000.subtotal).toBe(1000);
    expect(at1000.deliveryFee).toBe(0);
    expect(at1000.amountForFreeDelivery).toBe(0);
    expect(at1000.amountPayable).toBe(1000);
  });

  it("keeps free delivery when a coupon lowers post-discount payable below ₹999", () => {
    const catalog = [makeFixtureProduct("p-1050", 1050, 1250)];
    const first100 = COUPONS.find((c) => c.code === "FIRST100")!;

    const totals = computeTotals(
      [{ productId: "p-1050", variantId: "p-1050-v1", quantity: 1 }],
      first100,
      catalog
    );

    expect(totals.subtotal).toBe(1050);
    expect(totals.couponDiscount).toBe(100);
    expect(totals.deliveryFee).toBe(0);
    expect(totals.amountPayable).toBe(950);
    expect(totals.amountForFreeDelivery).toBe(0);
  });

  it("enforces the ₹4,999 vs ₹5,000 COD boundary on amountPayable", () => {
    const catalog = [
      makeFixtureProduct("p-4999", 4999, 5500),
      makeFixtureProduct("p-5000", 5000, 5500),
      makeFixtureProduct("p-5100", 5100, 5500),
    ];

    const at4999 = computeTotals(
      [{ productId: "p-4999", variantId: "p-4999-v1", quantity: 1 }],
      null,
      catalog
    );
    expect(at4999.amountPayable).toBe(4999);
    expect(at4999.isCodAllowed).toBe(true);

    const at5000 = computeTotals(
      [{ productId: "p-5000", variantId: "p-5000-v1", quantity: 1 }],
      null,
      catalog
    );
    expect(at5000.amountPayable).toBe(5000);
    expect(at5000.isCodAllowed).toBe(false);

    const kino200 = COUPONS.find((c) => c.code === "KINO200")!;
    const afterCoupon = computeTotals(
      [{ productId: "p-5100", variantId: "p-5100-v1", quantity: 1 }],
      kino200,
      catalog
    );
    expect(afterCoupon.amountPayable).toBe(4900);
    expect(afterCoupon.isCodAllowed).toBe(true);
  });

  it("applies flat and capped-percentage coupons accurately with integer rupees", () => {
    const catalog = [
      makeFixtureProduct("p-700", 700, 850),
      makeFixtureProduct("p-2500", 2500, 3000),
      makeFixtureProduct("p-6000", 6000, 7000),
    ];

    const roll15 = COUPONS.find((c) => c.code === "ROLL15")!; // 15% up to 300, min 800
    const analog20 = COUPONS.find((c) => c.code === "ANALOG20")!; // 20% up to 1000, min 3500
    const flatExceedsSubtotal: Coupon = {
      code: "MEGA900",
      title: "Test",
      description: "Test",
      terms: ["Test"],
      type: "flat",
      value: 900,
      minOrder: 500,
      expiry: "2027",
    };

    // Unmet minOrder -> 0 discount
    const underMin = computeTotals(
      [{ productId: "p-700", variantId: "p-700-v1", quantity: 1 }],
      roll15,
      catalog
    );
    expect(underMin.couponDiscount).toBe(0);

    // Percent capped at maxDiscount (2500 * 15% = 375 -> capped to 300)
    const cappedRoll15 = computeTotals(
      [{ productId: "p-2500", variantId: "p-2500-v1", quantity: 1 }],
      roll15,
      catalog
    );
    expect(cappedRoll15.couponDiscount).toBe(300);
    expect(cappedRoll15.totalSavings).toBe(500 + 300);

    // Percent capped at maxDiscount (6000 * 20% = 1200 -> capped to 1000)
    const cappedAnalog20 = computeTotals(
      [{ productId: "p-6000", variantId: "p-6000-v1", quantity: 1 }],
      analog20,
      catalog
    );
    expect(cappedAnalog20.couponDiscount).toBe(1000);

    // Flat coupon capped at subtotal
    const cappedFlat = computeTotals(
      [{ productId: "p-700", variantId: "p-700-v1", quantity: 1 }],
      flatExceedsSubtotal,
      catalog
    );
    expect(cappedFlat.couponDiscount).toBe(700);
    expect(cappedFlat.amountPayable).toBe(49); // deliveryFee still applies since subtotal 700 <= 999
  });

  it("calculates exact integer totals across real catalog products", () => {
    const amber = PRODUCTS[0]; // 799 / 950
    const mono = PRODUCTS[2]; // 649 / 799
    const roll15 = COUPONS.find((c) => c.code === "ROLL15")!;

    const totals = computeTotals(
      [
        { productId: amber.id, variantId: amber.variants[0].id, quantity: 1 },
        { productId: mono.id, variantId: mono.variants[0].id, quantity: 1 },
      ],
      roll15
    );

    expect(totals.subtotal).toBe(1448);
    expect(totals.totalMrp).toBe(1749);
    expect(totals.productDiscount).toBe(301);
    expect(totals.deliveryFee).toBe(0);
    expect(totals.couponDiscount).toBe(Math.round((1448 * 15) / 100)); // 217
    expect(totals.amountPayable).toBe(1448 - 217);
    expect(totals.itemCount).toBe(2);
    expect(totals.isCodAllowed).toBe(true);
  });
});
