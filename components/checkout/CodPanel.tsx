import { formatINR } from "@/lib/format";

export interface CodPanelProps {
  isCodAllowed: boolean;
  amountPayable: number;
}

export function CodPanel({ isCodAllowed, amountPayable }: CodPanelProps) {
  if (!isCodAllowed) {
    return (
      <div
        role="status"
        data-testid="cod-disabled-notice"
        className="border border-kino-border bg-kino-bg p-4 space-y-2"
      >
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#991B1B]">
          CASH ON DELIVERY UNAVAILABLE
        </p>
        <p className="text-xs text-kino-text leading-relaxed">
          Cash on Delivery is available only for orders under ₹5,000. Your
          current payable amount is {formatINR(amountPayable)}.
        </p>
        <p className="font-mono text-[11px] text-kino-muted">
          Choose UPI, Card, or NetBanking above to settle this dispatch slip.
        </p>
      </div>
    );
  }

  return (
    <div className="border border-kino-border bg-kino-bg p-4 space-y-2">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-kino-text">
        PAY ON DOORSTEP DELIVERY
      </p>
      <p className="text-xs text-kino-muted leading-relaxed">
        Pay {formatINR(amountPayable)} via cash or doorstep UPI scan when our
        insulated parcel arrives. Eligible for all orders under ₹5,000.
      </p>
    </div>
  );
}
