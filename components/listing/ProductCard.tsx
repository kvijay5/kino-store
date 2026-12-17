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
    <article className="group relative border border-kino-border bg-kino-surface flex flex-col kino-transition hover:border-kino-muted focus-within:border-kino-text">
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-kino-border bg-[#14100D]">
        {/* Viewfinder corner brackets */}
        <span
          aria-hidden="true"
          className="kino-viewfinder-corner pointer-events-none absolute top-2.5 left-2.5 z-10 h-3.5 w-3.5 border-t-2 border-l-2 border-[#FF4A1C]"
        />
        <span
          aria-hidden="true"
          className="kino-viewfinder-corner pointer-events-none absolute top-2.5 right-2.5 z-10 h-3.5 w-3.5 border-t-2 border-r-2 border-[#FF4A1C]"
        />
        <span
          aria-hidden="true"
          className="kino-viewfinder-corner pointer-events-none absolute bottom-2.5 left-2.5 z-10 h-3.5 w-3.5 border-b-2 border-l-2 border-[#FF4A1C]"
        />
        <span
          aria-hidden="true"
          className="kino-viewfinder-corner pointer-events-none absolute bottom-2.5 right-2.5 z-10 h-3.5 w-3.5 border-b-2 border-r-2 border-[#FF4A1C]"
        />

        {imageFailed ? (
          <div
            role="img"
            aria-label={product.imageAlt}
            data-testid={`fallback-image-${product.id}`}
            className="h-full w-full flex flex-col items-center justify-center gap-2 px-4 text-center bg-[radial-gradient(circle_at_center,rgba(255,74,28,0.18)_0%,#14100D_75%)]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 32 24"
              fill="none"
              className="h-7 w-9 text-kino-muted"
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
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted">
              DARKROOM PREVIEW · {product.spec}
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

        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 z-10">
          <span className="bg-[#0E0B09]/90 border border-kino-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-kino-text">
            {product.spec}
          </span>

          {discountPercent > 0 ? (
            <span className="kino-on-safelight px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] tabular-nums">
              -{discountPercent}%
            </span>
          ) : null}
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-kino-muted">
              {product.brand}
            </span>
            {product.badge ? (
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-kino-muted border border-kino-border px-1.5 py-0.5">
                {product.badge}
              </span>
            ) : null}
          </div>

          <h2 className="font-display font-bold text-lg sm:text-xl leading-tight tracking-tight text-kino-text">
            {product.name}
          </h2>

          <p className="text-xs text-kino-muted leading-relaxed line-clamp-2">
            {product.description}
          </p>
        </div>

        <div className="space-y-3 pt-1">
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono text-lg font-bold tabular-nums text-kino-text">
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price ? (
              <span className="font-mono text-xs line-through tabular-nums text-kino-muted">
                {formatINR(product.mrp)}
              </span>
            ) : null}
            <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.1em] text-kino-muted">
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
