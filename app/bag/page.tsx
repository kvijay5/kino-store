import Link from "next/link";

export default function BagPage() {
  return (
    <section aria-labelledby="bag-heading" className="space-y-8 max-w-3xl">
      <header className="space-y-2 border-b border-kino-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-kino-muted">
          FRAME 02 / 05 · FILM BAG
        </p>
        <h1
          id="bag-heading"
          className="kino-display text-3xl sm:text-5xl leading-[0.95] text-kino-text"
        >
          YOUR DARKROOM BAG
        </h1>
        <p className="kino-serif-accent text-lg sm:text-xl text-kino-muted">
          staged for insulated dispatch
        </p>
      </header>

      <div className="border border-kino-border bg-kino-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-kino-border pb-3">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-kino-muted">
            ROLL COUNT
          </span>
          <span className="font-mono text-sm font-semibold tabular-nums text-kino-text">
            00 ROLLS
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-kino-border pb-3">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-kino-muted">
            FREE SHIPPING ABOVE
          </span>
          <span className="font-mono text-sm font-semibold tabular-nums text-kino-text">
            ₹999
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-kino-muted">
            ESTIMATED SUBTOTAL
          </span>
          <span className="font-mono text-base font-semibold tabular-nums text-kino-text">
            ₹0
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/coupons"
          className="kino-on-safelight min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] kino-transition hover:opacity-90"
        >
          CHECK OFFERS
        </Link>
        <Link
          href="/"
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-5 py-2.5 border border-kino-border bg-kino-surface text-kino-text font-mono text-xs font-medium uppercase tracking-[0.12em] kino-transition hover:border-kino-text"
        >
          BACK TO SHOP
        </Link>
      </div>
    </section>
  );
}
