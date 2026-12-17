import { PRODUCTS } from "@/data/products";
import type { BagLine, Coupon, Product, Totals } from "@/types";

export const FREE_DELIVERY_THRESHOLD = 999;
export const STANDARD_DELIVERY_FEE = 49;
export const COD_MAX_PAYABLE = 5000;

export function calculateCouponDiscount(
  coupon: Coupon | null | undefined,
  subtotal: number
): number {
  if (!coupon || subtotal <= 0 || subtotal < coupon.minOrder) {
    return 0;
  }

  if (coupon.type === "flat") {
    return Math.min(Math.round(coupon.value), subtotal);
  }

  const rawPercent = Math.round((subtotal * coupon.value) / 100);
  const capped =
    coupon.maxDiscount !== undefined
      ? Math.min(rawPercent, Math.round(coupon.maxDiscount))
      : rawPercent;

  return Math.min(capped, subtotal);
}

export function computeTotals(
  bag: readonly BagLine[],
  coupon: Coupon | null,
  catalog: readonly Product[] = PRODUCTS
): Totals {
  const productById = new Map<string, Product>();
  for (const product of catalog) {
    productById.set(product.id, product);
  }

  let totalMrp = 0;
  let subtotal = 0;
  let itemCount = 0;

  for (const line of bag) {
    const qty = Number.isFinite(line.quantity)
      ? Math.max(0, Math.floor(line.quantity))
      : 0;
    if (qty <= 0) {
      continue;
    }

    const product = productById.get(line.productId);
    if (!product) {
      continue;
    }

    const variant = product.variants.find((item) => item.id === line.variantId);
    const unitPrice = Math.round(variant?.price ?? product.price);
    const unitMrp = Math.round(variant?.mrp ?? product.mrp);

    totalMrp += unitMrp * qty;
    subtotal += unitPrice * qty;
    itemCount += qty;
  }

  const productDiscount = totalMrp - subtotal;
  const deliveryFee =
    subtotal === 0 || subtotal > FREE_DELIVERY_THRESHOLD
      ? 0
      : STANDARD_DELIVERY_FEE;
  const couponDiscount = calculateCouponDiscount(coupon, subtotal);
  const amountPayable = Math.max(0, subtotal - couponDiscount + deliveryFee);
  const totalSavings = productDiscount + couponDiscount;
  const amountForFreeDelivery =
    subtotal === 0 || subtotal > FREE_DELIVERY_THRESHOLD
      ? 0
      : FREE_DELIVERY_THRESHOLD + 1 - subtotal;
  const isCodAllowed = amountPayable < COD_MAX_PAYABLE;

  return {
    totalMrp,
    subtotal,
    productDiscount,
    deliveryFee,
    couponDiscount,
    amountPayable,
    totalSavings,
    amountForFreeDelivery,
    isCodAllowed,
    itemCount,
  };
}
