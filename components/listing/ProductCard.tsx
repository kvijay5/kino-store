"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatINR, getDiscountPercent } from "@/lib/format";
import type { Product } from "@/types";

export interface ProductCardProps {
  product: Product;
  onAddClick: (product: Product) => void;
  priority?: boolean;
}

export function ProductCard({
  product,
  onAddClick,
  priority = false,
}: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const discountPercent = getDiscountPercent(product.price, product.mrp);

  return (
    <article className="group relative kino-print-card kino-print-card-hover flex flex-col">
      {/* Polaroid-style print margin around framed photo */}
      <div className="p-3 pb-0">
        <div className="relative aspect-[4/3] w-full overflow-hidden border-[1.5px] border-[#141210] bg-[#EFE7DA]">
          {/* Viewfinder corner brackets */}
          <span
            aria-hidden="true"
            className="kino-viewfinder-corner pointer-events-none absolute top-2 left-2 z-10 h-3.5 w-3.5 border-t-2 border-l-2 border-[#2255FF]"
          />
          <span
            aria-hidden="true"
            className="kino-viewfinder-corner pointer-events-none absolute top-2 right-2 z-10 h-3.5 w-3.5 border-t-2 border-r-2 border-[#2255FF]"
          />
          <span
            aria-hidden="true"
            className="kino-viewfinder-corner pointer-events-none absolute bottom-2 left-2 z-10 h-3.5 w-3.5 border-b-2 border-l-2 border-[#2255FF]"
          />
          <span
            aria-hidden="true"
            className="kino-viewfinder-corner pointer-events-none absolute bottom-2 right-2 z-10 h-3.5 w-3.5 border-b-2 border-r-2 border-[#2255FF]"
          />

          {imageFailed ? (
            <div
              role="img"
              aria-label={product.imageAlt}
              data-testid={`fallback-image-${product.id}`}
              className="h-full w-full flex flex-col items-center justify-center gap-2 px-4 text-center bg-[#EFE7DA] text-[#141210]"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 32 24"
                fill="none"
                className="h-7 w-9 text-[#574F45]"
              >
                <rect
                  x="1"
                  y="1"
                  width="30"
                  height="22"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <circle
                  cx="16"
                  cy="12"
                  r="4.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#574F45]">
                PRINT PREVIEW · {product.spec}
              </span>
            </div>
          ) : (
            <Image
              src={product.imageUrl}
              alt={product.imageAlt}
              fill
              priority={priority}
              sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
              onError={() => setImageFailed(true)}
              className="object-cover kino-transition group-hover:scale-[1.02] motion-reduce:group-hover:scale-100"
            />
          )}

          <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2 z-10">
            <span className="bg-[#F5EFE4] border border-[#141210] rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#141210]">
              {product.spec}
            </span>

            {discountPercent > 0 ? (
              <span className="bg-[#78C29F] text-[#141210] border border-[#141210] rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] tabular-nums">
                -{discountPercent}%
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#574F45]">
              {product.brand}
            </span>
            {product.badge ? (
              <span className="bg-[#F7A8D4] text-[#141210] border border-[#141210] rounded-full font-mono text-[9px] font-semibold uppercase tracking-[0.1em] px-2 py-0.5">
                {product.badge}
              </span>
            ) : null}
          </div>

          <h2 className="font-display font-bold text-lg sm:text-xl leading-tight tracking-tight text-[#141210]">
            {product.name}
          </h2>

          <p className="text-xs text-[#574F45] leading-relaxed line-clamp-2">
            {product.description}
          </p>
        </div>

        <div className="space-y-3 pt-1">
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono text-lg font-bold tabular-nums text-[#141210]">
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price ? (
              <span className="font-mono text-xs line-through tabular-nums text-[#574F45]">
                {formatINR(product.mrp)}
              </span>
            ) : null}
            <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.1em] text-[#574F45]">
              {product.variants.length} {product.variantLabel}s
            </span>
          </div>

          <Button
            variant="primary"
            fullWidth
            onClick={() => onAddClick(product)}
            aria-label={`Add ${product.name} to bag`}
          >
            Add to Bag
          </Button>
        </div>
      </div>
    </article>
  );
}
