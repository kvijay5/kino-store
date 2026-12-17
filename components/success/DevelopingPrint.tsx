import { Check } from "lucide-react";

export interface DevelopingPrintProps {
  orderNumber: string;
}

export function DevelopingPrint({ orderNumber }: DevelopingPrintProps) {
  return (
    <figure
      aria-label={`Confirmed order print ${orderNumber}`}
      className="border border-[#DDD6CA] bg-[#FFFFFF] p-4 pb-6 shadow-md max-w-sm"
    >
      <div className="kino-print-develop relative aspect-[4/3] w-full overflow-hidden border border-[#DDD6CA] bg-[#F2ECE2] flex flex-col justify-between p-4">
        {/* Subtle tonal darkroom contact-print landscape composition */}
        <svg
          aria-hidden="true"
          viewBox="0 0 320 220"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full text-[#141210]"
        >
          <rect width="320" height="220" fill="#EFE8DC" />
          <circle cx="242" cy="64" r="28" fill="#DBD1C0" />
          <path
            d="M0 150 L68 106 L138 142 L216 90 L320 136 L320 220 L0 220 Z"
            fill="#C9BDAA"
          />
          <path
            d="M0 172 L95 136 L185 166 L268 128 L320 152 L320 220 L0 220 Z"
            fill="#141210"
            fillOpacity="0.16"
          />
        </svg>

        <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#574F45]">
          <span>POLAROID PRINT · 35MM</span>
          <span>EXPOSED</span>
        </div>

        <div className="relative z-10 flex items-center justify-center my-auto">
          <div className="kino-check-reveal h-12 w-12 rounded-full bg-[#141210] text-[#FAF8F4] flex items-center justify-center border border-[#DDD6CA] shadow-sm">
            <Check className="h-6 w-6 stroke-[2.5]" aria-hidden="true" />
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#141210]">
          <span>{orderNumber}</span>
          <span>4°C DISPATCH QUEUED</span>
        </div>
      </div>

      <figcaption className="pt-4 flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#574F45]">
        <span>ARCHIVAL PRINT RECEIPT</span>
        <span className="kino-serif-accent lowercase text-base text-[#141210]">
          verified &amp; archived
        </span>
      </figcaption>
    </figure>
  );
}
