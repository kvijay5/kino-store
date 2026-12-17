import { formatINR } from "@/lib/format";
import { calculateCouponDiscount } from "@/lib/pricing";
import type { Coupon } from "@/types";

export interface EvaluatedCoupon {
  coupon: Coupon;
  eligible: boolean;
  savings: number;
  potentialSavings: number;
  missingAmount: number;
  unlockReason: string | null;
  isBestOffer: boolean;
}

export interface CouponEvaluationResult {
  available: EvaluatedCoupon[];
  unavailable: EvaluatedCoupon[];
  bestOfferCode: string | null;
}

export type ManualCouponValidationResult =
  | { ok: true; coupon: Coupon }
  | { ok: false; error: string };

export function evaluateCoupons(
  coupons: readonly Coupon[],
  subtotal: number
): CouponEvaluationResult {
  const safeSubtotal = Number.isFinite(subtotal)
    ? Math.max(0, Math.round(subtotal))
    : 0;

  const availableDraft: EvaluatedCoupon[] = [];
  const unavailableDraft: EvaluatedCoupon[] = [];

  for (const coupon of coupons) {
    const eligible = safeSubtotal >= coupon.minOrder && safeSubtotal > 0;

    if (eligible) {
      const savings = calculateCouponDiscount(coupon, safeSubtotal);
      availableDraft.push({
        coupon,
        eligible: true,
        savings,
        potentialSavings: savings,
        missingAmount: 0,
        unlockReason: null,
        isBestOffer: false,
      });
    } else {
      const missingAmount =
        safeSubtotal === 0
          ? coupon.minOrder
          : Math.max(0, coupon.minOrder - safeSubtotal);
      const potentialSavings = calculateCouponDiscount(coupon, coupon.minOrder);

      unavailableDraft.push({
        coupon,
        eligible: false,
        savings: 0,
        potentialSavings,
        missingAmount,
        unlockReason: `Add ${formatINR(missingAmount)} more to unlock`,
        isBestOffer: false,
      });
    }
  }

  availableDraft.sort((a, b) => {
    if (b.savings !== a.savings) {
      return b.savings - a.savings;
    }
    return a.coupon.minOrder - b.coupon.minOrder;
  });

  unavailableDraft.sort((a, b) => a.missingAmount - b.missingAmount);

  const best = availableDraft.find((item) => item.savings > 0) ?? null;
  const bestOfferCode = best ? best.coupon.code : null;

  const available = availableDraft.map((item) => ({
    ...item,
    isBestOffer: bestOfferCode !== null && item.coupon.code === bestOfferCode,
  }));

  return {
    available,
    unavailable: unavailableDraft,
    bestOfferCode,
  };
}

export function validateManualCoupon(
  code: string,
  coupons: readonly Coupon[],
  subtotal: number
): ManualCouponValidationResult {
  const normalized = code.trim().toUpperCase();

  if (!normalized) {
    return {
      ok: false,
      error: "Enter a coupon code before applying.",
    };
  }

  const matched = coupons.find(
    (coupon) => coupon.code.toUpperCase() === normalized
  );

  if (!matched) {
    return {
      ok: false,
      error: `Coupon "${normalized}" was not found. Check available lab offers.`,
    };
  }

  const safeSubtotal = Number.isFinite(subtotal)
    ? Math.max(0, Math.round(subtotal))
    : 0;

  if (safeSubtotal < matched.minOrder) {
    const missing = matched.minOrder - safeSubtotal;
    return {
      ok: false,
      error: `Add ${formatINR(missing)} more to unlock ${matched.code} (minimum order ${formatINR(matched.minOrder)}).`,
    };
  }

  return {
    ok: true,
    coupon: matched,
  };
}
