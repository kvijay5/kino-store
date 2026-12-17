"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { useStore } from "@/context/StoreContext";
import { formatINR, getDiscountPercent } from "@/lib/format";
import type { Product } from "@/types";

export interface VariantPickerProps {
  product: Product | null;
  onClose: () => void;
}

export function VariantPicker({ product, onClose }: VariantPickerProps) {
  const { addToBag } = useStore();
  const [picked, setPicked] = useState<{
    productId: string;
    variantId: string;
  } | null>(null);
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

  const selectedVariant = product
    ? (picked?.productId === product.id &&
        product.variants.find((variant) => variant.id === picked.variantId)) ||
      product.variants[0]
    : null;

  const activePrice = selectedVariant?.price ?? product?.price ?? 0;
  const activeMrp = selectedVariant?.mrp ?? product?.mrp ?? 0;
  const activeSpec = selectedVariant?.spec ?? product?.spec ?? "";
  const discountPercent = getDiscountPercent(activePrice, activeMrp);
  const isImageBroken = Boolean(product && failedImageUrl === product.imageUrl);

  const handleConfirm = () => {
    if (!product || !selectedVariant) {
      return;
    }
    addToBag(product.id, selectedVariant.id, 1);
    onClose();
  };

  return (
    <Sheet
      open={product !== null}
      onClose={onClose}
      title={product ? product.name : "Select variant"}
      subtitle={product ? `${product.brand} · ${product.category}` : undefined}
    >
      {product && selectedVariant ? (
        <div className="space-y-5">
          <div className="flex items-start gap-4 border border-kino-border bg-kino-bg p-3">
            <div className="relative h-20 w-24 shrink-0 overflow-hidden border border-kino-border bg-[#14100D]">
              {isImageBroken ? (
                <div
                  role="img"
                  aria-label={product.imageAlt}
                  className="h-full w-full flex items-center justify-center bg-[radial-gradient(circle_at_center,rgba(255,74,28,0.18)_0%,#14100D_75%)] font-mono text-[9px] uppercase tracking-[0.12em] text-kino-muted px-2 text-center"
                >
                  {activeSpec}
                </div>
              ) : (
                <Image
                  src={product.imageUrl}
                  alt={product.imageAlt}
                  fill
                  sizes="96px"
                  onError={() => setFailedImageUrl(product.imageUrl)}
                  className="object-cover"
                />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] border border-kino-border px-2 py-0.5 text-kino-text">
                  {activeSpec}
                </span>
                {discountPercent > 0 ? (
                  <span className="kino-on-safelight px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] tabular-nums">
                    -{discountPercent}%
                  </span>
                ) : null}
              </div>

              <div className="flex items-baseline gap-2">
                <span className="font-mono text-lg font-bold tabular-nums text-kino-text">
                  {formatINR(activePrice)}
                </span>
                {activeMrp > activePrice ? (
                  <span className="font-mono text-xs line-through tabular-nums text-kino-muted">
                    {formatINR(activeMrp)}
                  </span>
                ) : null}
              </div>

              <p className="text-xs text-kino-muted leading-snug">
                {product.description}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-kino-muted">
                SELECT {product.variantLabel}
              </span>
              <span className="font-mono text-[11px] text-kino-text">
                {selectedVariant.label}
              </span>
            </div>

            <div
              role="group"
              aria-label={`Choose ${product.variantLabel}`}
              className="grid grid-cols-2 gap-2"
            >
              {product.variants.map((variant) => {
                const isSelected = variant.id === selectedVariant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setPicked({
                        productId: product.id,
                        variantId: variant.id,
                      })
                    }
                    className={[
                      "min-h-[44px] min-w-[44px] px-3 py-2 border font-mono text-xs uppercase tracking-[0.08em] text-left flex items-center justify-between gap-2 kino-transition cursor-pointer",
                      isSelected
                        ? "kino-on-safelight border-transparent font-semibold"
                        : "bg-kino-bg text-kino-text border-kino-border hover:border-kino-text",
                    ].join(" ")}
                  >
                    <span>{variant.label}</span>
                    {isSelected ? (
                      <span aria-hidden="true" className="text-[10px]">
                        ●
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2 border-t border-kino-border">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" fullWidth onClick={handleConfirm}>
              Add to Bag · {formatINR(activePrice)}
            </Button>
          </div>
        </div>
      ) : null}
    </Sheet>
  );
}
