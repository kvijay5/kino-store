import Link from "next/link";
import { CatalogBrowser } from "@/components/listing/CatalogBrowser";
import { buttonClasses } from "@/components/ui/Button";

export default function ShopPage() {
  return (
    <section aria-labelledby="shop-heading" className="space-y-6">
      <header className="border-b border-kino-border pb-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-kino-muted">
            35MM · COLD STORED · JAIPUR
          </p>
          <h1
            id="shop-heading"
            className="kino-display text-3xl sm:text-5xl leading-[0.94] text-kino-text"
          >
            COLD-STORED FILM &amp;{" "}
            <span className="kino-serif-accent lowercase font-normal tracking-normal text-kino-text">
              analog
            </span>{" "}
            PRINT GEAR
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted border border-kino-border px-2.5 py-1.5">
            4°C VAULT · 14 RELEASES
          </span>
          <Link
            href="/bag"
            className={buttonClasses({ variant: "secondary", size: "sm" })}
          >
            OPEN BAG
          </Link>
        </div>
      </header>

      <CatalogBrowser />
    </section>
  );
}
