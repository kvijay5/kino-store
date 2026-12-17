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
          <div className="flex items-start gap-4 border-[1.5px] border-[#141210] bg-[#FAF8F4] p-3">
            <div className="relative h-20 w-24 shrink-0 overflow-hidden border border-[#141210] bg-[#EFE7DA]">
              {isImageBroken ? (
                <div
                  role="img"
                  aria-label={product.imageAlt}
                  className="h-full w-full flex items-center justify-center bg-[#EFE7DA] font-mono text-[9px] uppercase tracking-[0.12em] text-[#574F45] px-2 text-center"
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
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] border border-[#141210] bg-[#F5EFE4] rounded-full px-2 py-0.5 text-[#141210]">
                  {activeSpec}
                </span>
                {discountPercent > 0 ? (
                  <span className="bg-[#78C29F] text-[#141210] border border-[#141210] rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] tabular-nums">
                    -{discountPercent}%
                  </span>
                ) : null}
              </div>

              <div className="flex items-baseline gap-2">
                <span className="font-mono text-lg font-bold tabular-nums text-[#141210]">
                  {formatINR(activePrice)}
                </span>
                {activeMrp > activePrice ? (
                  <span className="font-mono text-xs line-through tabular-nums text-[#574F45]">
                    {formatINR(activeMrp)}
                  </span>
                ) : null}
              </div>

              <p className="text-xs text-[#574F45] leading-snug">
                {product.description}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#574F45]">
                SELECT {product.variantLabel}
              </span>
              <span className="font-mono text-[11px] font-semibold text-[#141210]">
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
                      "min-h-[44px] min-w-[44px] px-3 py-2 border-[1.5px] border-[#141210] font-mono text-xs uppercase tracking-[0.08em] text-left flex items-center justify-between gap-2 kino-transition cursor-pointer",
                      isSelected
                        ? "bg-[#2255FF] text-white font-semibold"
                        : "bg-[#FFFFFF] text-[#141210] hover:bg-[#F7A8D4]",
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

          <div className="flex items-center gap-3 pt-2 border-t border-[#141210]/15">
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
