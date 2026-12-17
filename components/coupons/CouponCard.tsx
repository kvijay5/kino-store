"use client";

import { Check, ChevronDown, Copy } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { EvaluatedCoupon } from "@/lib/coupons";
import { formatINR } from "@/lib/format";

export interface CouponCardProps {
  evaluated: EvaluatedCoupon;
  isApplied: boolean;
  onApply: (code: string) => void;
}

export function CouponCard({
  evaluated,
  isApplied,
  onApply,
}: CouponCardProps) {
  const { coupon, eligible, savings, unlockReason, isBestOffer } = evaluated;
  const [copied, setCopied] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const termsPanelId = useId();

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(coupon.code);
      }
    } catch {
      // Clipboard API may be unavailable in restricted contexts; still confirm feedback.
    }

    setCopied(true);
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = setTimeout(() => {
      setCopied(false);
    }, 1800);
  };

  return (
    <article
      className={[
        "kino-print-card relative overflow-hidden p-5 space-y-4 kino-transition",
        eligible ? "kino-print-card-hover" : "opacity-75",
      ].join(" ")}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border-[1.5px] border-[#141210] bg-[#F5EFE4] px-3 py-1 font-mono text-xs font-bold tracking-[0.14em] text-[#141210]">
            {coupon.code}
          </span>

          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? `Copied ${coupon.code}` : `Copy ${coupon.code}`}
            className="min-h-[44px] min-w-[44px] px-3 inline-flex items-center gap-1.5 border-[1.5px] border-[#141210] bg-[#FFFFFF] font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-[#141210] hover:bg-[#F7A8D4] kino-transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isBestOffer ? (
            <span className="kino-best-offer-tag border border-[#141210] rounded-full px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.1em]">
              BEST OFFER
            </span>
          ) : null}

          {isApplied ? (
            <span className="bg-[#78C29F] text-[#141210] border border-[#141210] rounded-full px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.1em]">
              Applied
            </span>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <h3 className="font-display font-bold text-lg sm:text-xl leading-tight text-[#141210]">
          {coupon.title}
        </h3>
        <p className="text-xs text-[#574F45] leading-relaxed">
          {coupon.description}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[#574F45]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>Min order {formatINR(coupon.minOrder)}</span>
          <span>{coupon.expiry}</span>
        </div>

        {eligible ? (
          <span className="font-bold text-[#141210] bg-[#78C29F]/40 px-2 py-0.5 border border-[#141210]/30 tabular-nums">
            Save {formatINR(savings)}
          </span>
        ) : unlockReason ? (
          <span className="font-semibold text-[#141210]">{unlockReason}</span>
        ) : null}
      </div>

      {/* Perforated ticket-stub dashed divider with side notches */}
      <div className="relative pt-3 border-t-[1.5px] border-dashed border-[#141210] flex flex-wrap items-center justify-between gap-3">
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -left-7 -top-2.5 h-5 w-5 rounded-full border-[1.5px] border-[#141210] bg-[#F5EFE4]"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -right-7 -top-2.5 h-5 w-5 rounded-full border-[1.5px] border-[#141210] bg-[#F5EFE4]"
        />

        <button
          type="button"
          aria-expanded={termsOpen}
          aria-controls={termsPanelId}
          onClick={() => setTermsOpen((prev) => !prev)}
          className="min-h-[44px] min-w-[44px] px-2 -ml-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#574F45] hover:text-[#141210] kino-transition cursor-pointer"
        >
          <span>Terms</span>
          <ChevronDown
            className={[
              "h-3.5 w-3.5 transition-transform duration-150 motion-reduce:transition-none",
              termsOpen ? "rotate-180" : "",
            ].join(" ")}
            aria-hidden="true"
          />
        </button>

        {eligible ? (
          isApplied ? (
            <span className="min-h-[44px] inline-flex items-center px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#574F45]">
              Active on bag
            </span>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onApply(coupon.code)}
              aria-label={`Apply coupon ${coupon.code}`}
            >
              Apply
            </Button>
          )
        ) : (
          <Button
            variant="secondary"
            size="sm"
            disabled
            aria-label={`Apply coupon ${coupon.code} unavailable`}
          >
            Apply
          </Button>
        )}
      </div>

      {termsOpen ? (
        <div
          id={termsPanelId}
          className="border-t border-[#141210]/15 pt-3 text-xs text-[#574F45]"
        >
          <ul className="space-y-1.5 list-disc pl-4">
            {coupon.terms.map((term) => (
              <li key={term}>{term}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}
