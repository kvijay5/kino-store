import { formatINR } from "@/lib/format";
import type { Totals } from "@/types";

export interface PriceBreakdownProps {
  totals: Totals;
  appliedCouponCode?: string | null;
}

export function PriceBreakdown({
  totals,
  appliedCouponCode,
}: PriceBreakdownProps) {
  return (
    <section
      aria-label="Price summary"
      className="kino-print-card p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-2 border-b border-kino-border/30 pb-3">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-kino-text">
          EXPOSURE SUMMARY
        </h2>
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] tabular-nums text-kino-muted">
          {totals.itemCount} {totals.itemCount === 1 ? "ITEM" : "ITEMS"}
        </span>
      </div>

      <dl className="space-y-3 text-xs font-mono">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-kino-muted uppercase tracking-[0.08em]">
            Total MRP
          </dt>
          <dd className="tabular-nums text-kino-text">
            {formatINR(totals.totalMrp)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3">
          <dt className="text-kino-muted uppercase tracking-[0.08em]">
            Product Discount
          </dt>
          <dd className="tabular-nums text-kino-text">
            {totals.productDiscount > 0
              ? `-${formatINR(totals.productDiscount)}`
              : formatINR(0)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3">
          <dt className="text-kino-muted uppercase tracking-[0.08em]">
            Coupon Discount
            {appliedCouponCode ? (
              <span className="ml-1.5 border border-kino-border px-1.5 py-0.5 text-[10px] text-kino-text">
                {appliedCouponCode}
              </span>
            ) : null}
          </dt>
          <dd className="tabular-nums text-kino-text">
            {totals.couponDiscount > 0
              ? `-${formatINR(totals.couponDiscount)}`
              : formatINR(0)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3">
          <dt className="text-kino-muted uppercase tracking-[0.08em]">
            Delivery Fee
          </dt>
          <dd className="tabular-nums text-kino-text">
            {totals.deliveryFee === 0 ? "Free" : formatINR(totals.deliveryFee)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-kino-border/30 pt-3 text-sm font-semibold">
          <dt className="text-kino-text uppercase tracking-[0.1em]">
            Amount Payable
          </dt>
          <dd
            data-testid="amount-payable"
            className="text-base tabular-nums text-kino-text"
          >
            {formatINR(totals.amountPayable)}
          </dd>
        </div>
      </dl>

      {totals.totalSavings > 0 ? (
        <div
          data-testid="total-savings-banner"
          className="bg-kino-savings-bg text-kino-savings-ink border border-kino-border px-3.5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-center tabular-nums"
        >
          You&apos;re saving {formatINR(totals.totalSavings)}
        </div>
      ) : null}
    </section>
  );
}
