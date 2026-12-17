import Link from "next/link";

export default function CouponsPage() {
  return (
    <section aria-labelledby="coupons-heading" className="space-y-8 max-w-3xl">
      <header className="space-y-2 border-b border-kino-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-kino-muted">
          FRAME 03 / 05 · LAB OFFERS
        </p>
        <h1
          id="coupons-heading"
          className="kino-display text-3xl sm:text-5xl leading-[0.95] text-kino-text"
        >
          DARKROOM OFFERS
        </h1>
        <p className="kino-serif-accent text-lg sm:text-xl text-kino-muted">
          seasonal roll privileges from the vault
        </p>
      </header>

      <div className="space-y-3">
        <article className="border border-kino-border bg-kino-surface p-5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-sm font-semibold tracking-[0.12em] text-kino-text">
              KINO35
            </span>
            <span className="kino-best-offer-tag px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.1em]">
              Best offer
            </span>
          </div>
          <p className="font-mono text-xs text-kino-muted">
            FLAT ₹250 OFF ON 35MM ORDERS ABOVE ₹1,499
          </p>
        </article>

        <article className="border border-kino-border bg-kino-surface p-5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-sm font-semibold tracking-[0.12em] text-kino-text">
              CHILLPACK
            </span>
            <span className="border border-kino-border px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.1em] text-kino-muted">
              COLD CHAIN
            </span>
          </div>
          <p className="font-mono text-xs text-kino-muted">
            FREE COLD-PACK SHIPPING ON ORDERS ABOVE ₹999
          </p>
        </article>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/checkout"
          className="kino-on-safelight min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] kino-transition hover:opacity-90"
        >
          CONTINUE TO PAY
        </Link>
        <Link
          href="/bag"
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-5 py-2.5 border border-kino-border bg-kino-surface text-kino-text font-mono text-xs font-medium uppercase tracking-[0.12em] kino-transition hover:border-kino-text"
        >
          RETURN TO BAG
        </Link>
      </div>
    </section>
  );
}
