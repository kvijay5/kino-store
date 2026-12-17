import { formatINR } from "@/lib/format";

export interface FreeDeliveryStripProps {
  subtotal: number;
  amountForFreeDelivery: number;
}

const SPROCKET_PATTERN =
  "repeating-linear-gradient(90deg, transparent 0 10px, #2A231E 10px 18px, transparent 18px 28px)";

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
      className="border border-kino-border bg-kino-surface overflow-hidden"
    >
      {/* Top 35mm film sprocket strip */}
      <div
        aria-hidden="true"
        className="h-3 w-full border-b border-kino-border bg-[#0E0B09]"
        style={{ backgroundImage: SPROCKET_PATTERN }}
      />

      <div className="px-4 py-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.1em] text-kino-text">
            {unlocked
              ? "Free delivery unlocked (above ₹999)"
              : `Add ${formatINR(remaining)} more for free delivery`}
          </p>

          <span className="font-mono text-[11px] uppercase tracking-[0.14em] tabular-nums text-kino-muted">
            {formatINR(subtotal)} / ₹1,000
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Free delivery progress"
          aria-valuemin={0}
          aria-valuemax={1000}
          aria-valuenow={Math.min(Math.max(0, subtotal), 1000)}
          className="h-2.5 w-full border border-kino-border bg-[#0E0B09] overflow-hidden"
        >
          <div
            data-testid="free-delivery-fill"
            className="h-full bg-[#FF4A1C] transition-[width] duration-300 motion-reduce:transition-none"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Bottom 35mm film sprocket strip */}
      <div
        aria-hidden="true"
        className="h-3 w-full border-t border-kino-border bg-[#0E0B09]"
        style={{ backgroundImage: SPROCKET_PATTERN }}
      />
    </section>
  );
}
