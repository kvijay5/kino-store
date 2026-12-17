"use client";

import { ShoppingBag } from "lucide-react";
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
    <header className="sticky top-0 z-30 border-b border-kino-border bg-kino-bg/95 backdrop-blur-sm kino-transition">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="min-h-[44px] min-w-[44px] inline-flex items-center gap-2.5 pr-2 text-kino-text kino-transition hover:opacity-85"
          aria-label="KINO home"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 28 22"
            fill="none"
            className="h-5 w-7 shrink-0 text-kino-text"
          >
            <rect
              x="1"
              y="1"
              width="26"
              height="20"
              rx="1.5"
              stroke="currentColor"
              strokeWidth="1.75"
            />
            <rect
              x="5.5"
              y="5.5"
              width="17"
              height="11"
              stroke="currentColor"
              strokeWidth="1.25"
            />
            <path
              d="M4 3H6M10 3H12M16 3H18M22 3H24M4 19H6M10 19H12M16 19H18M22 19H24"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
            />
          </svg>
          <span className="kino-display text-xl sm:text-2xl tracking-[-0.04em] leading-none">
            KINO
          </span>
          <span className="hidden sm:inline kino-serif-accent text-sm text-kino-muted pl-1 border-l border-kino-border leading-none">
            35mm darkroom
          </span>
        </Link>

        <Link
          href="/bag"
          data-shutter-flashing={isShutterFlashing ? "true" : "false"}
          aria-label={`Bag (${bagCount} ${bagCount === 1 ? "item" : "items"})`}
          className={[
            "min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-2 px-3",
            "border border-kino-border bg-kino-surface text-kino-text",
            "hover:border-kino-text kino-transition",
            isShutterFlashing ? "kino-shutter-flash" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em]">
            BAG
          </span>
          <span
            data-testid="bag-count-badge"
            className="inline-flex min-w-[22px] h-[22px] items-center justify-center px-1.5 font-mono text-[11px] font-semibold tabular-nums bg-kino-active-bg text-kino-active-ink kino-transition"
          >
            {bagCount}
          </span>
        </Link>
      </div>
    </header>
  );
}
