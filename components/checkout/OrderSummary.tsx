"use client";

import { ChevronUp } from "lucide-react";
import { useId, useState } from "react";
import { PriceBreakdown } from "@/components/bag/PriceBreakdown";
import {
  PayButton,
  type PayButtonProps,
} from "@/components/checkout/PayButton";
import { formatINR } from "@/lib/format";
import type { OrderLineSnapshot, Totals } from "@/types";

export interface OrderSummaryProps {
  items: readonly OrderLineSnapshot[];
  totals: Totals;
  appliedCouponCode?: string | null;
  payButtonProps: PayButtonProps;
}

export function OrderSummary({
  items,
  totals,
  appliedCouponCode,
  payButtonProps,
}: OrderSummaryProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerId = useId();

  return (
    <aside
      aria-label="Order summary"
      className="fixed inset-x-0 bottom-[var(--kino-footer-height)] z-30 border-t border-kino-border bg-kino-surface px-4 py-3 shadow-lg lg:static lg:z-auto lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none lg:sticky lg:top-24"
    >
      {/* Mobile summary toggle header */}
      <div className="flex items-center justify-between gap-3 pb-2.5 lg:hidden">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted">
            TOTAL PAYABLE ({totals.itemCount}{" "}
            {totals.itemCount === 1 ? "ITEM" : "ITEMS"})
          </p>
          <p className="font-mono text-base font-bold tabular-nums text-kino-text">
            {formatINR(totals.amountPayable)}
          </p>
        </div>

        <button
          type="button"
          aria-expanded={drawerOpen}
          aria-controls={drawerId}
          onClick={() => setDrawerOpen((prev) => !prev)}
          className="min-h-[44px] min-w-[44px] px-3 inline-flex items-center gap-1.5 border border-kino-border bg-kino-bg font-mono text-[11px] uppercase tracking-[0.1em] text-kino-text cursor-pointer"
        >
          <span>{drawerOpen ? "Hide breakdown" : "Breakdown"}</span>
          <ChevronUp
            className={[
              "h-3.5 w-3.5 transition-transform duration-150 motion-reduce:transition-none",
              drawerOpen ? "rotate-180" : "",
            ].join(" ")}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Breakdown & item list: expandable drawer on mobile, always open on lg: */}
      <div
        id={drawerId}
        className={[
          drawerOpen ? "block" : "hidden",
          "lg:block max-h-[50dvh] overflow-y-auto mb-3 lg:mb-4 lg:max-h-none space-y-4",
        ].join(" ")}
      >
        <section
          aria-label="Items in slip"
          className="border border-kino-border bg-kino-surface p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-2 border-b border-kino-border pb-2.5">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-kino-text">
              DISPATCH ITEMS
            </h2>
            <span className="font-mono text-[11px] tabular-nums text-kino-muted">
              {totals.itemCount} {totals.itemCount === 1 ? "ITEM" : "ITEMS"}
            </span>
          </div>

          <ul className="space-y-2.5 divide-y divide-kino-border">
            {items.map((item, index) => (
              <li
                key={`${item.productId}-${item.variantId}`}
                className="flex items-start justify-between gap-3 pt-2.5 first:pt-0 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-kino-text truncate">
                    <span className="font-mono text-[10px] text-kino-muted mr-1.5">
                      {String(index + 1).padStart(2, "0")}.
                    </span>
                    {item.name}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-kino-muted mt-0.5">
                    {item.variantLabel} · Qty {item.quantity}
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold tabular-nums text-kino-text shrink-0">
                  {formatINR(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <PriceBreakdown
          totals={totals}
          appliedCouponCode={appliedCouponCode}
        />
      </div>

      <PayButton {...payButtonProps} />
    </aside>
  );
}
