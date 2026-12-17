import { Check } from "lucide-react";

export interface DevelopingPrintProps {
  orderNumber: string;
}

export function DevelopingPrint({ orderNumber }: DevelopingPrintProps) {
  return (
    <figure
      aria-label={`Confirmed order print ${orderNumber}`}
      className="border border-kino-border bg-kino-surface p-3.5 sm:p-4 shadow-sm max-w-sm"
    >
      <div className="kino-print-develop relative aspect-[5/3] w-full overflow-hidden border border-kino-border bg-[#EFE7DA] flex flex-col justify-between p-4">
        {/* Subtle tonal darkroom contact-print landscape composition */}
        <svg
          aria-hidden="true"
          viewBox="0 0 320 180"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full text-[#0E0B09]"
        >
          <rect width="320" height="180" fill="#EAE0D0" />
          <circle cx="242" cy="54" r="26" fill="#D5C8B4" />
          <path
            d="M0 124 L68 88 L138 118 L216 74 L320 112 L320 180 L0 180 Z"
            fill="#C7B9A3"
          />
          <path
            d="M0 142 L95 112 L185 138 L268 106 L320 126 L320 180 L0 180 Z"
            fill="#0E0B09"
            fillOpacity="0.16"
          />
        </svg>

        <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted">
          <span>CONTACT PRINT · 35MM</span>
          <span>EXPOSED</span>
        </div>

        <div className="relative z-10 flex items-center justify-center my-auto">
          <div className="kino-check-reveal h-12 w-12 bg-kino-text text-kino-bg flex items-center justify-center border border-kino-border shadow-sm">
            <Check className="h-6 w-6 stroke-[2.5]" aria-hidden="true" />
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-kino-text">
          <span>{orderNumber}</span>
          <span>4°C DISPATCH QUEUED</span>
        </div>
      </div>

      <figcaption className="pt-3 flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-kino-muted">
        <span>DARKROOM RECEIPT PRINT</span>
        <span className="kino-serif-accent lowercase text-sm text-kino-text">
          verified &amp; archived
        </span>
      </figcaption>
    </figure>
  );
}
