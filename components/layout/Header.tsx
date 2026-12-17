"use client";

import { ShoppingBag, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/context/StoreContext";

const SHUTTER_FLASH_MS = 420;

export function Header() {
  const {
    totals: { itemCount: bagCount },
    state: { shutterFlashTick },
  } = useStore();

  const [isShutterFlashing, setIsShutterFlashing] = useState(false);
  const prevTickRef = useRef(shutterFlashTick);

  useEffect(() => {
    if (shutterFlashTick === 0 || shutterFlashTick === prevTickRef.current) {
      prevTickRef.current = shutterFlashTick;
      return;
    }

    prevTickRef.current = shutterFlashTick;

    let frameId: number | null = null;
    let startTimer: ReturnType<typeof setTimeout> | null = null;
    let stopTimer: ReturnType<typeof setTimeout> | null = null;

    startTimer = setTimeout(() => {
      startTimer = null;
      setIsShutterFlashing(false);

      const activate = () => {
        setIsShutterFlashing(true);
        stopTimer = setTimeout(() => {
          setIsShutterFlashing(false);
        }, SHUTTER_FLASH_MS);
      };

      if (typeof requestAnimationFrame === "function") {
        frameId = requestAnimationFrame(() => {
          frameId = null;
          activate();
        });
      } else {
        activate();
      }
    }, 0);

    return () => {
      if (frameId !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(frameId);
      }
      if (startTimer !== null) {
        clearTimeout(startTimer);
      }
      if (stopTimer !== null) {
        clearTimeout(stopTimer);
      }
    };
  }, [shutterFlashTick]);

  return (
    <header className="sticky top-0 z-30 border-b-[length:var(--kino-border-width)] border-kino-border bg-kino-bg/95 backdrop-blur-sm kino-transition">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="min-h-[44px] min-w-[44px] inline-flex items-center gap-2 pr-2 text-kino-text kino-transition hover:opacity-80"
          aria-label="KINO home"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center border-[1.5px] border-[#141210] bg-kino-pink-bg text-kino-pink-ink shrink-0">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="kino-display text-xl sm:text-2xl tracking-[-0.04em] leading-none">
            KINO
          </span>
          <span className="hidden sm:inline kino-serif-accent text-sm text-kino-muted pl-2 border-l border-kino-border leading-none">
            analog print lab
          </span>
        </Link>

        <Link
          href="/bag"
          data-shutter-flashing={isShutterFlashing ? "true" : "false"}
          aria-label={`Bag (${bagCount} ${bagCount === 1 ? "item" : "items"})`}
          className={[
            "min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-2 px-3",
            "border-[length:var(--kino-border-width)] border-kino-border bg-kino-surface text-kino-text",
            "shadow-[var(--kino-card-shadow)] hover:opacity-90 kino-transition",
            isShutterFlashing ? "kino-shutter-flash" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em]">
            BAG
          </span>
          <span
            data-testid="bag-count-badge"
            className="inline-flex min-w-[24px] h-[22px] items-center justify-center rounded-full px-1.5 font-mono text-[11px] font-bold tabular-nums bg-[#2255FF] text-white kino-transition"
          >
            {bagCount}
          </span>
        </Link>
      </div>
    </header>
  );
}
