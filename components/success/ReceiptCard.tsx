import { PriceBreakdown } from "@/components/bag/PriceBreakdown";
import { formatINR, formatOrderTimestamp } from "@/lib/format";
import type { OrderRecord } from "@/types";

export interface ReceiptCardProps {
  order: OrderRecord;
  onContinueShopping: () => void;
}

export function ReceiptCard({ order, onContinueShopping }: ReceiptCardProps) {
  return (
    <div className="space-y-6">
      <section
        aria-label="Order receipt metadata"
        className="border border-kino-border bg-kino-surface p-5 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-kino-border pb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-kino-muted">
              ORDER NUMBER
            </p>
            <p
              data-testid="receipt-order-id"
              className="font-mono text-lg sm:text-xl font-bold tracking-[0.06em] text-kino-text mt-0.5"
            >
              {order.orderNumber}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-kino-muted">
              AMOUNT PAID
            </p>
            <p
              data-testid="receipt-amount-paid"
              className="font-mono text-lg sm:text-xl font-bold tabular-nums text-kino-text mt-0.5"
            >
              {formatINR(order.totals.amountPayable)}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted">
              PAYMENT METHOD
            </dt>
            <dd
              data-testid="receipt-payment-method"
              className="font-mono font-semibold text-kino-text"
            >
              {order.paymentDetail}
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted">
              DATE &amp; TIME
            </dt>
            <dd className="font-mono text-kino-text">
              {formatOrderTimestamp(order.createdAt)}
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted">
              ESTIMATED DELIVERY
            </dt>
            <dd
              data-testid="receipt-estimated-delivery"
              className="font-mono font-semibold text-kino-text"
            >
              {order.estimatedDelivery}
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted">
              DELIVERY ADDRESS
            </dt>
            <dd className="text-kino-text leading-relaxed">
              <span className="font-semibold">{order.address.fullName}</span>
              {" · "}
              <span className="font-mono">{order.address.phone}</span>
              <br />
              {order.address.line1}
              {order.address.line2 ? `, ${order.address.line2}` : ""}
              <br />
              <span className="font-mono text-[11px]">
                {order.address.city}, {order.address.state} —{" "}
                {order.address.postalCode}
              </span>
            </dd>
          </div>
        </dl>
      </section>

      <section
        aria-label="Order items summary"
        className="border border-kino-border bg-kino-surface p-5 space-y-4"
      >
        <div className="flex items-center justify-between gap-2 border-b border-kino-border pb-3">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-kino-text">
            ITEMS DEVELOPED &amp; PACKED
          </h2>
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] tabular-nums text-kino-muted">
            {order.totals.itemCount}{" "}
            {order.totals.itemCount === 1 ? "ITEM" : "ITEMS"}
          </span>
        </div>

        <ul className="divide-y divide-kino-border">
          {order.items.map((item, index) => (
            <li
              key={`${item.productId}-${item.variantId}`}
              className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-start justify-between gap-3"
            >
              <div className="min-w-0 space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted">
                  No. {String(index + 1).padStart(2, "0")} / 36 · {item.brand} ·{" "}
                  {item.spec}
                </p>
                <p className="font-display font-bold text-base text-kino-text">
                  {item.name}
                </p>
                <p className="font-mono text-[11px] text-kino-muted">
                  {item.variantLabel} · Qty {item.quantity} ×{" "}
                  {formatINR(item.unitPrice)}
                </p>
              </div>

              <span className="font-mono text-sm font-bold tabular-nums text-kino-text">
                {formatINR(item.lineTotal)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <PriceBreakdown
        totals={order.totals}
        appliedCouponCode={order.couponCode}
      />

      <div>
        <button
          type="button"
          onClick={onContinueShopping}
          className="w-full sm:w-auto min-h-[48px] min-w-[44px] px-7 py-3 bg-kino-active-bg text-kino-active-ink font-mono text-xs font-semibold uppercase tracking-[0.12em] kino-transition hover:opacity-90 cursor-pointer"
        >
          Continue shopping
        </button>
      </div>
    </div>
  );
}
