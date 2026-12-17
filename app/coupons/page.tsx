"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { CouponCard } from "@/components/coupons/CouponCard";
import { CouponEntry } from "@/components/coupons/CouponEntry";
import { buttonClasses } from "@/components/ui/Button";
import { useStore } from "@/context/StoreContext";
import { COUPONS } from "@/data/coupons";
import { evaluateCoupons } from "@/lib/coupons";
import { formatINR } from "@/lib/format";

function CouponsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading lab coupons"
      aria-busy="true"
      className="space-y-6"
    >
      <div className="h-28 w-full kino-print-card kino-skeleton-shimmer" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            aria-hidden="true"
            className="kino-print-card p-5 space-y-4"
          >
            <div className="h-7 w-28 kino-skeleton-shimmer" />
            <div className="h-5 w-2/3 kino-skeleton-shimmer" />
            <div className="h-4 w-full kino-skeleton-shimmer" />
            <div className="h-11 w-24 ml-auto kino-skeleton-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CouponsPage() {
  const router = useRouter();
  const {
    state: { hydrated, appliedCouponCode },
    totals,
    applyCoupon,
  } = useStore();

  const { available, unavailable } = useMemo(
    () => evaluateCoupons(COUPONS, totals.subtotal),
    [totals.subtotal]
  );

  const handleApplyCard = (code: string) => {
    const result = applyCoupon(code);
    if (result.ok) {
      router.push("/bag");
    }
  };

  return (
    <section aria-labelledby="coupons-heading" className="space-y-6 max-w-4xl">
      <header className="border-b-[1.5px] border-[#141210] pb-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/bag"
            className={buttonClasses({ variant: "secondary", size: "sm" })}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Bag</span>
          </Link>

          <span
            data-testid="coupons-subtotal-readout"
            className="font-mono text-xs font-semibold uppercase tracking-[0.14em] tabular-nums text-[#141210] border-[1.5px] border-[#141210] bg-[#FFFFFF] px-3 py-2 shadow-[2px_2px_0_#141210]"
          >
            BAG SUBTOTAL: {formatINR(totals.subtotal)}
          </span>
        </div>

        <div className="space-y-2">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#574F45]">
            FRAME 03 / 05 · LAB OFFERS
          </p>
          <h1
            id="coupons-heading"
            className="kino-display text-3xl sm:text-5xl leading-[0.94] text-[#141210]"
          >
            DARKROOM{" "}
            <span className="kino-serif-accent lowercase font-normal tracking-normal text-[#141210]">
              offers
            </span>
          </h1>
        </div>
      </header>

      {!hydrated ? (
        <CouponsSkeleton />
      ) : (
        <div className="space-y-8">
          <CouponEntry />

          <section aria-labelledby="available-coupons-heading" className="space-y-4">
            <div className="flex items-center justify-between gap-2 border-b-[1.5px] border-[#141210] pb-2.5">
              <h2
                id="available-coupons-heading"
                className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#141210]"
              >
                Available for your bag ({available.length})
              </h2>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#141210] bg-[#F7A8D4] border border-[#141210] rounded-full px-2.5 py-0.5">
                1 CODE PER ORDER
              </span>
            </div>

            {available.length === 0 ? (
              <div className="kino-print-card p-5 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-[#574F45] leading-relaxed">
                  {totals.subtotal === 0
                    ? "Your film bag is currently empty. Add rolls or cameras from ₹500+ to unlock lab promo codes."
                    : `Your current subtotal is ${formatINR(totals.subtotal)}. Add more stock to unlock offers starting at ₹500.`}
                </p>
                <Link
                  href="/"
                  className={buttonClasses({ variant: "secondary", size: "sm" })}
                >
                  Browse Film &amp; Gear
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {available.map((evaluated) => (
                  <CouponCard
                    key={evaluated.coupon.code}
                    evaluated={evaluated}
                    isApplied={
                      appliedCouponCode?.toUpperCase() ===
                      evaluated.coupon.code.toUpperCase()
                    }
                    onApply={handleApplyCard}
                  />
                ))}
              </div>
            )}
          </section>

          <section aria-labelledby="unavailable-coupons-heading" className="space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#141210]/20 pb-2.5">
              <h2
                id="unavailable-coupons-heading"
                className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#574F45]"
              >
                Unavailable ({unavailable.length})
              </h2>
            </div>

            {unavailable.length === 0 ? (
              <p className="font-mono text-xs text-[#574F45]">
                All lab offers are unlocked for your current bag.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {unavailable.map((evaluated) => (
                  <CouponCard
                    key={evaluated.coupon.code}
                    evaluated={evaluated}
                    isApplied={false}
                    onApply={handleApplyCard}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
