import { formatINR } from "@/lib/format";

export interface FreeDeliveryStripProps {
  subtotal: number;
  amountForFreeDelivery: number;
}

const SPROCKET_PATTERN =
  "repeating-linear-gradient(90deg, transparent 0 10px, rgba(20, 18, 16, 0.22) 10px 18px, transparent 18px 28px)";

export function FreeDeliveryStrip({
  subtotal,
  amountForFreeDelivery,
}: FreeDeliveryStripProps) {
  const unlocked = subtotal > 999;
  const remaining =
    unlocked ? 0 : amountForFreeDelivery > 0 ? amountForFreeDelivery : 1000 - subtotal;
  const progressPercent =
    subtotal <= 0
      ? 0
      : unlocked
        ? 100
        : Math.min(99, Math.max(4, Math.round((subtotal / 1000) * 100)));

  return (
    <section
      aria-label="Free delivery progress"
      className="kino-print-card overflow-hidden"
    >
      {/* Top 35mm film sprocket strip */}
      <div
        aria-hidden="true"
        className="h-3 w-full border-b border-[#141210] bg-[#F5EFE4]"
        style={{ backgroundImage: SPROCKET_PATTERN }}
      />

      <div className="px-4 py-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#141210]">
            {unlocked
              ? "Free delivery unlocked (above ₹999)"
              : `Add ${formatINR(remaining)} more for free delivery`}
          </p>

          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] tabular-nums text-[#574F45]">
            {formatINR(subtotal)} / ₹1,000
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Free delivery progress"
          aria-valuemin={0}
          aria-valuemax={1000}
          aria-valuenow={Math.min(Math.max(0, subtotal), 1000)}
          className="h-3 w-full border-[1.5px] border-[#141210] bg-[#F5EFE4] overflow-hidden"
        >
          <div
            data-testid="free-delivery-fill"
            className={[
              "h-full transition-[width,background-color] duration-300 motion-reduce:transition-none",
              unlocked ? "bg-[#78C29F]" : "bg-[#2255FF]",
            ].join(" ")}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Bottom 35mm film sprocket strip */}
      <div
        aria-hidden="true"
        className="h-3 w-full border-t border-[#141210] bg-[#F5EFE4]"
        style={{ backgroundImage: SPROCKET_PATTERN }}
      />
    </section>
  );
}
