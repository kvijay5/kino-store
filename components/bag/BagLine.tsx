"use client";

import { Trash2 } from "lucide-react";
import Image from "next/image";
import { useId, useState } from "react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";
import type { BagLine as BagLineType, Product } from "@/types";

export interface BagLineProps {
  line: BagLineType;
  product: Product;
  index: number;
}

export function BagLine({ line, product, index }: BagLineProps) {
  const { updateQuantity, removeFromBag, changeVariant } = useStore();
  const [imageFailed, setImageFailed] = useState(false);
  const variantSelectId = useId();

  const activeVariant =
    product.variants.find((variant) => variant.id === line.variantId) ??
    product.variants[0];

  const unitPrice = activeVariant.price ?? product.price;
  const unitMrp = activeVariant.mrp ?? product.mrp;
  const activeSpec = activeVariant.spec ?? product.spec;
  const linePrice = unitPrice * line.quantity;
  const lineMrp = unitMrp * line.quantity;
  const frameLabel = `No. ${String(index + 1).padStart(2, "0")} / 36`;

  return (
    <li className="border border-kino-border bg-kino-surface p-4 space-y-4">
      <div className="flex items-center justify-between gap-2 border-b border-kino-border pb-2.5">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-kino-text tabular-nums">
          {frameLabel}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted">
          {activeSpec}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative h-24 w-28 shrink-0 overflow-hidden border border-kino-border bg-[#14100D]">
          {imageFailed ? (
            <div
              role="img"
              aria-label={product.imageAlt}
              data-testid={`bag-fallback-image-${product.id}-${line.variantId}`}
              className="h-full w-full flex items-center justify-center bg-[radial-gradient(circle_at_center,rgba(255,74,28,0.18)_0%,#14100D_75%)] px-2 text-center font-mono text-[9px] uppercase tracking-[0.12em] text-kino-muted"
            >
              {activeSpec}
            </div>
          ) : (
            <Image
              src={product.imageUrl}
              alt={product.imageAlt}
              fill
              sizes="112px"
              onError={() => setImageFailed(true)}
              className="object-cover"
            />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-kino-muted">
                {product.brand}
              </p>
              <h2 className="font-display font-bold text-lg sm:text-xl leading-tight text-kino-text">
                {product.name}
              </h2>
            </div>

            <div className="text-left sm:text-right shrink-0">
              <p className="font-mono text-base sm:text-lg font-bold tabular-nums text-kino-text">
                {formatINR(linePrice)}
              </p>
              <div className="flex sm:justify-end items-baseline gap-2">
                {lineMrp > linePrice ? (
                  <span className="font-mono text-xs line-through tabular-nums text-kino-muted">
                    {formatINR(lineMrp)}
                  </span>
                ) : null}
                <span className="font-mono text-[11px] tabular-nums text-kino-muted">
                  {formatINR(unitPrice)} each
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
            <div className="space-y-1 min-w-[160px] flex-1 sm:flex-initial">
              <label
                htmlFor={variantSelectId}
                className="block font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted"
              >
                {product.variantLabel}
              </label>
              <select
                id={variantSelectId}
                value={line.variantId}
                onChange={(event) =>
                  changeVariant(product.id, line.variantId, event.target.value)
                }
                className="w-full sm:w-44 min-h-[44px] bg-kino-bg border border-kino-border px-3 py-2 font-mono text-xs text-kino-text kino-transition focus:border-kino-text"
              >
                {product.variants.map((variant) => (
                  <option key={variant.id} value={variant.id}>
                    {variant.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <div
                role="group"
                aria-label={`Quantity for ${product.name} (${activeVariant.label})`}
                className="inline-flex items-center border border-kino-border bg-kino-bg"
              >
                <button
                  type="button"
                  onClick={() =>
                    updateQuantity(
                      product.id,
                      line.variantId,
                      line.quantity - 1
                    )
                  }
                  aria-label={`Decrease quantity of ${product.name} (${activeVariant.label})`}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center font-mono text-base text-kino-text hover:bg-kino-surface kino-transition cursor-pointer"
                >
                  −
                </button>
                <span
                  data-testid={`line-qty-${product.id}-${line.variantId}`}
                  className="min-w-[36px] px-1 text-center font-mono text-xs font-semibold tabular-nums text-kino-text"
                >
                  {line.quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateQuantity(
                      product.id,
                      line.variantId,
                      line.quantity + 1
                    )
                  }
                  aria-label={`Increase quantity of ${product.name} (${activeVariant.label})`}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center font-mono text-base text-kino-text hover:bg-kino-surface kino-transition cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={() => removeFromBag(product.id, line.variantId)}
                aria-label={`Remove ${product.name} (${activeVariant.label})`}
                className="min-h-[44px] min-w-[44px] px-3 inline-flex items-center justify-center gap-1.5 border border-kino-border bg-kino-bg font-mono text-[11px] uppercase tracking-[0.1em] text-kino-muted hover:text-kino-text hover:border-kino-text kino-transition cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Remove</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
