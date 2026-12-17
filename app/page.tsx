import Link from "next/link";

const COLD_ROOM_SPECS = [
  { label: "STORAGE TEMP", value: "4°C CHILLER", note: "Humidity controlled" },
  { label: "FILM FORMAT", value: "135 · 36 EXP", note: "DX-coded canisters" },
  { label: "FREE DISPATCH", value: "ABOVE ₹999", note: "Insulated mailers" },
] as const;

export default function ShopPage() {
  return (
    <section aria-labelledby="shop-heading" className="space-y-8 max-w-3xl">
      <header className="space-y-2 border-b border-kino-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-kino-muted">
          FRAME 01 / 05 · DARKROOM VAULT
        </p>
        <h1
          id="shop-heading"
          className="kino-display text-3xl sm:text-5xl leading-[0.95] text-kino-text"
        >
          35MM COLD-STORED FILM
        </h1>
        <p className="kino-serif-accent text-lg sm:text-xl text-kino-muted">
          freshly pulled from archival chillers
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {COLD_ROOM_SPECS.map((spec) => (
          <div
            key={spec.label}
            className="border border-kino-border bg-kino-surface p-4 space-y-1.5"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-kino-muted">
              {spec.label}
            </p>
            <p className="font-mono text-base font-semibold text-kino-text tabular-nums">
              {spec.value}
            </p>
            <p className="kino-serif-accent text-sm text-kino-muted">
              {spec.note}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Link
          href="/bag"
          className="kino-on-safelight min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] kino-transition hover:opacity-90"
        >
          OPEN FILM BAG
        </Link>
        <Link
          href="/coupons"
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-5 py-2.5 border border-kino-border bg-kino-surface text-kino-text font-mono text-xs font-medium uppercase tracking-[0.12em] kino-transition hover:border-kino-text"
        >
          VIEW LAB OFFERS
        </Link>
      </div>
    </section>
  );
}
