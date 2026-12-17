"use client";

import { Tag } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { BagLine } from "@/components/bag/BagLine";
import { FreeDeliveryStrip } from "@/components/bag/FreeDeliveryStrip";
import { PriceBreakdown } from "@/components/bag/PriceBreakdown";
import { Button, buttonClasses } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useStore } from "@/context/StoreContext";
import { COUPONS } from "@/data/coupons";
import { PRODUCTS } from "@/data/products";
import { evaluateCoupons } from "@/lib/coupons";
import { formatINR } from "@/lib/format";
import type { Product } from "@/types";

function BagSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading film bag"
      aria-busy="true"
      className="space-y-6"
    >
      <div className="h-20 w-full border border-kino-border kino-skeleton-shimmer" />
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        <div className="space-y-4">
          {[0, 1].map((item) => (
            <div
              key={item}
              aria-hidden="true"
              className="border border-kino-border bg-kino-surface p-4 space-y-4"
            >
              <div className="h-4 w-32 kino-skeleton-shimmer" />
              <div className="flex gap-4">
                <div className="h-24 w-28 shrink-0 kino-skeleton-shimmer" />
                <div className="flex-1 space-y-3">
                  <div className="h-5 w-2/3 kino-skeleton-shimmer" />
                  <div className="h-11 w-44 kino-skeleton-shimmer" />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div
          aria-hidden="true"
          className="border border-kino-border bg-kino-surface p-5 space-y-4"
        >
          <div className="h-5 w-40 kino-skeleton-shimmer" />
          <div className="h-28 w-full kino-skeleton-shimmer" />
          <div className="h-12 w-full kino-skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}

export default function BagPage() {
  const {
    state: { bag, hydrated },
    totals,
    appliedCoupon,
    removeCoupon,
  } = useStore();

  const productById = useMemo(() => {
    const map = new Map<string, Product>();
    for (const product of PRODUCTS) {
      map.set(product.id, product);
    }
    return map;
  }, []);

  const resolvedLines = useMemo(
    () =>
      bag
        .map((line) => {
          const product = productById.get(line.productId);
          return product ? { line, product } : null;
        })
        .filter(
          (entry): entry is { line: (typeof bag)[number]; product: Product } =>
            entry !== null
        ),
    [bag, productById]
  );

  const couponEvaluation = useMemo(
    () => evaluateCoupons(COUPONS, totals.subtotal),
    [totals.subtotal]
  );

  return (
    <section aria-labelledby="bag-heading" className="space-y-6">
      <header className="border-b border-kino-border pb-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-kino-muted">
            FRAME 02 / 05 · FILM BAG
          </p>
          <h1
            id="bag-heading"
            className="kino-display text-3xl sm:text-5xl leading-[0.94] text-kino-text"
          >
            YOUR DARKROOM{" "}
            <span className="kino-serif-accent lowercase font-normal tracking-normal text-kino-text">
              bag
            </span>
          </h1>
        </div>

        <span className="font-mono text-[11px] uppercase tracking-[0.14em] tabular-nums text-kino-muted border border-kino-border px-3 py-1.5 self-start sm:self-auto">
          {String(totals.itemCount).padStart(2, "0")}{" "}
          {totals.itemCount === 1 ? "ITEM" : "ITEMS"} STAGED
        </span>
      </header>

      {!hydrated ? (
        <BagSkeleton />
      ) : resolvedLines.length === 0 ? (
        <EmptyState
          frameCode="FRAME 02 / EMPTY"
          title="Your film bag is empty"
          description="Select cold-stored 35mm film rolls, mechanical bodies, or darkroom tools from the vault to start your order."
          actionLabel="Browse Film & Gear"
          actionHref="/"
        />
      ) : (
        <div className="space-y-6">
          <FreeDeliveryStrip
            subtotal={totals.subtotal}
            amountForFreeDelivery={totals.amountForFreeDelivery}
          />

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
            <div className="space-y-4 min-w-0">
              <ul aria-label="Bag items" className="space-y-4">
                {resolvedLines.map(({ line, product }, index) => (
                  <BagLine
                    key={`${line.productId}-${line.variantId}`}
                    line={line}
                    product={product}
                    index={index}
                  />
                ))}
              </ul>

              <div className="pt-1">
                <Link
                  href="/"
                  className={buttonClasses({ variant: "ghost", size: "sm" })}
                >
                  ← Add more film &amp; gear
                </Link>
              </div>
            </div>

            <aside aria-label="Order totals and promo" className="space-y-4 lg:sticky lg:top-24">
              <section
                aria-label="Coupon offers"
                className="border border-kino-border bg-kino-surface p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 border-b border-kino-border pb-2.5">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-kino-text">
                    <Tag className="h-3.5 w-3.5 text-kino-muted" aria-hidden="true" />
                    LAB COUPONS
                  </span>
                  {appliedCoupon ? (
                    <span className="kino-on-safelight px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em]">
                      APPLIED
                    </span>
                  ) : null}
                </div>

                {appliedCoupon ? (
                  <div className="space-y-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-sm font-bold tracking-[0.12em] text-kino-text">
                          {appliedCoupon.code}
                        </p>
                        <p className="text-xs text-kino-muted mt-0.5">
                          {appliedCoupon.title}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-semibold tabular-nums text-kino-text shrink-0">
                        -{formatINR(totals.couponDiscount)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Button variant="ghost" size="sm" onClick={removeCoupon}>
                        Remove
                      </Button>
                      <Link
                        href="/coupons"
                        className={buttonClasses({
                          variant: "secondary",
                          size: "sm",
                          fullWidth: true,
                        })}
                      >
                        Change
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-kino-muted leading-relaxed">
                      {couponEvaluation.available.length > 0 &&
                      couponEvaluation.bestOfferCode
                        ? `Save up to ${formatINR(couponEvaluation.available[0].savings)} with ${couponEvaluation.bestOfferCode} on this bag.`
                        : "Check available lab codes and bundle thresholds before checkout."}
                    </p>
                    <Link
                      href="/coupons"
                      className={buttonClasses({
                        variant: "secondary",
                        fullWidth: true,
                      })}
                    >
                      Apply / Browse Coupons
                    </Link>
                  </div>
                )}
              </section>

              <PriceBreakdown
                totals={totals}
                appliedCouponCode={appliedCoupon?.code}
              />

              <Link
                href="/checkout"
                className={buttonClasses({
                  variant: "primary",
                  size: "lg",
                  fullWidth: true,
                })}
              >
                Proceed to Checkout
              </Link>
            </aside>
          </div>
        </div>
      )}
    </section>
  );
}
