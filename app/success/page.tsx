import Link from "next/link";

export default function SuccessPage() {
  return (
    <section aria-labelledby="success-heading" className="space-y-8 max-w-3xl">
      <header className="space-y-2 border-b border-kino-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-kino-muted">
          FRAME 05 / 05 · LAB RECEIPT
        </p>
        <h1
          id="success-heading"
          className="kino-display text-3xl sm:text-5xl leading-[0.95] text-kino-text"
        >
          ORDER CONFIRMED
        </h1>
        <p className="kino-serif-accent text-lg sm:text-xl text-kino-muted">
          pulled from the cold room & logged for dispatch
        </p>
      </header>

      <div className="border border-kino-border bg-kino-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-kino-border pb-3">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-kino-muted">
            LAB STATUS
          </span>
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-kino-text">
            QUEUED FOR COLD PACK
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-kino-muted">
            EMULSION CHECK
          </span>
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-kino-text">
            35MM QC VERIFIED
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/"
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-5 py-2.5 bg-kino-text text-kino-bg font-mono text-xs font-semibold uppercase tracking-[0.12em] kino-transition hover:opacity-90"
        >
          BACK TO SHOP
        </Link>
      </div>
    </section>
  );
}
