"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FLOW_STEPS, getActiveFlowStepIndex } from "@/lib/flow";

export function FlowRail() {
  const pathname = usePathname();
  const activeIndex = getActiveFlowStepIndex(pathname);

  return (
    <nav
      aria-label="Order progress"
      className="w-full border-b border-kino-border bg-kino-surface/60 lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r lg:bg-transparent lg:py-10 lg:px-6 kino-transition"
    >
      <div className="hidden lg:flex items-center justify-between mb-4 pb-3 border-b border-kino-border">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-kino-muted">
          EXPOSURE SEQUENCE
        </span>
        <span className="font-mono text-[10px] tabular-nums text-kino-muted">
          0{activeIndex + 1}/0{FLOW_STEPS.length}
        </span>
      </div>

      <ol className="flex items-center justify-between px-1.5 py-1 lg:flex-col lg:items-stretch lg:justify-start lg:gap-1.5 lg:p-0">
        {FLOW_STEPS.map((step, index) => {
          const isActive = index === activeIndex;
          const isLast = index === FLOW_STEPS.length - 1;

          return (
            <li
              key={step.href}
              className="flex items-center flex-1 min-w-0 lg:flex-none"
            >
              <Link
                href={step.href}
                aria-current={isActive ? "step" : undefined}
                className={[
                  "w-full min-h-[44px] min-w-[44px] flex flex-col sm:flex-row lg:flex-row items-center justify-center lg:justify-between",
                  "gap-0.5 sm:gap-1.5 lg:gap-3 px-1 sm:px-2 lg:px-3 py-1.5 border kino-transition",
                  isActive
                    ? "bg-kino-active-bg text-kino-active-ink border-transparent"
                    : "bg-transparent text-kino-muted border-transparent hover:border-kino-border hover:text-kino-text",
                ].join(" ")}
              >
                <span className="flex flex-col sm:flex-row lg:flex-row items-center gap-0.5 sm:gap-1.5 lg:gap-2.5 min-w-0">
                  <span
                    className={[
                      "font-mono text-[10px] lg:text-[11px] font-semibold tabular-nums tracking-[0.06em] leading-none",
                      isActive ? "text-kino-active-ink" : "text-kino-muted",
                    ].join(" ")}
                  >
                    {step.number}
                  </span>
                  <span
                    className={[
                      "font-mono text-[10px] lg:text-xs font-semibold uppercase tracking-[0.08em] leading-none truncate",
                      isActive ? "text-kino-active-ink" : "text-kino-text",
                    ].join(" ")}
                  >
                    {step.label}
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className={[
                    "hidden lg:inline-block font-mono text-[10px] uppercase tracking-[0.1em]",
                    isActive ? "text-kino-active-ink" : "text-kino-muted/70",
                  ].join(" ")}
                >
                  {isActive ? "ACTIVE" : "·"}
                </span>
              </Link>

              {!isLast ? (
                <span
                  aria-hidden="true"
                  className="lg:hidden font-mono text-[10px] text-kino-muted/70 select-none shrink-0 px-0.5"
                >
                  ·
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
