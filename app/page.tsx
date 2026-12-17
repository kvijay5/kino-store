import Image from "next/image";
import Link from "next/link";
import { CatalogBrowser } from "@/components/listing/CatalogBrowser";
import { buttonClasses } from "@/components/ui/Button";
import { PRODUCTS } from "@/data/products";

export default function ShopPage() {
  const heroPrimary = PRODUCTS[0];
  const heroCamera = PRODUCTS[7];
  const heroMono = PRODUCTS[2];

  return (
    <section aria-labelledby="shop-heading" className="space-y-8">
      <header className="border-b-[1.5px] border-[#141210] pb-7 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 items-center">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#141210] bg-[#FFFFFF] border-[1.5px] border-[#141210] px-2.5 py-1">
              35MM · COLD STORED · JAIPUR
            </span>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#141210] bg-[#78C29F] border-[1.5px] border-[#141210] rounded-full px-3 py-1">
              4°C VAULT · 14 RELEASES
            </span>
          </div>

          <h1
            id="shop-heading"
            className="kino-display text-4xl sm:text-5xl xl:text-6xl leading-[0.92] text-[#141210]"
          >
            RETRO SHOTS,{" "}
            <span className="kino-serif-accent lowercase font-normal tracking-normal text-[#141210]">
              real
            </span>{" "}
            FILM.
          </h1>

          <p className="text-sm sm:text-base text-[#574F45] leading-relaxed max-w-xl">
            Freshly chilled 35mm negative rolls, mechanical rangefinders, and
            tactile darkroom tools packed in insulated sleeves from Jaipur.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#catalog-browser"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border-[1.5px] border-[#141210] bg-[#F7A8D4] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#141210] shadow-[3px_3px_0_#141210] hover:shadow-[4px_4px_0_#141210] kino-transition motion-reduce:shadow-[3px_3px_0_#141210]"
            >
              Browse 35mm Stock
            </a>
            <Link
              href="/bag"
              className={buttonClasses({ variant: "secondary", size: "md" })}
            >
              Open Bag
            </Link>
          </div>
        </div>

        {/* Decorative Polaroid collage on tablet/desktop (hidden on compact mobile so grid loads above fold) */}
        <div
          aria-hidden="true"
          className="hidden md:flex relative items-center justify-center min-h-[260px] select-none"
        >
          {/* Decorative Stamp Pink circle */}
          <div className="absolute right-6 top-2 h-40 w-40 rounded-full border-[1.5px] border-[#141210] bg-[#F7A8D4]" />

          {/* Decorative Mint starburst badge */}
          <div
            className="absolute left-6 bottom-2 h-28 w-28 border-[1.5px] border-[#141210] bg-[#78C29F] rotate-12 motion-reduce:rotate-0 flex items-center justify-center font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#141210] text-center p-2"
            style={{
              clipPath:
                "polygon(50% 0%, 63% 18%, 85% 10%, 82% 33%, 100% 48%, 82% 64%, 88% 87%, 64% 82%, 50% 100%, 36% 82%, 12% 87%, 18% 64%, 0% 48%, 18% 33%, 15% 10%, 37% 18%)",
            }}
          >
            35MM
          </div>

          {/* Tilted Polaroid frames */}
          <div className="relative z-10 flex items-center justify-center">
            <div className="w-40 bg-white border-[1.5px] border-[#141210] p-2 pb-5 shadow-[3px_3px_0_#141210] -rotate-6 motion-reduce:rotate-0 -mr-5">
              <div className="relative aspect-[4/3] w-full border border-[#141210] overflow-hidden bg-[#EFE7DA]">
                <Image
                  src={heroMono.imageUrl}
                  alt=""
                  fill
                  sizes="160px"
                  className="object-cover"
                />
              </div>
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-[#141210]">
                {heroMono.spec}
              </p>
            </div>

            <div className="w-44 bg-white border-[1.5px] border-[#141210] p-2 pb-5 shadow-[4px_4px_0_#141210] z-10 -mt-6">
              <div className="relative aspect-[4/3] w-full border border-[#141210] overflow-hidden bg-[#EFE7DA]">
                <Image
                  src={heroPrimary.imageUrl}
                  alt=""
                  fill
                  sizes="176px"
                  className="object-cover"
                />
              </div>
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-[#141210]">
                {heroPrimary.spec}
              </p>
            </div>

            <div className="w-40 bg-white border-[1.5px] border-[#141210] p-2 pb-5 shadow-[3px_3px_0_#141210] rotate-6 motion-reduce:rotate-0 -ml-5 mt-4">
              <div className="relative aspect-[4/3] w-full border border-[#141210] overflow-hidden bg-[#EFE7DA]">
                <Image
                  src={heroCamera.imageUrl}
                  alt=""
                  fill
                  sizes="160px"
                  className="object-cover"
                />
              </div>
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-[#141210]">
                {heroCamera.spec}
              </p>
            </div>
          </div>
        </div>
      </header>

      <div id="catalog-browser">
        <CatalogBrowser />
      </div>
    </section>
  );
}
