"use client";

import { X } from "lucide-react";
import { useKinoShell } from "@/components/layout/KinoShellProvider";

export function ToastRegion() {
  const { toasts, dismissToast } = useKinoShell();

  return (
    <div
      role="region"
      aria-label="Notifications"
      aria-live="polite"
      aria-atomic="false"
      data-testid="toast-region"
      className="fixed inset-x-4 sm:left-auto sm:right-6 sm:w-96 bottom-[calc(var(--kino-footer-height)+0.75rem)] z-50 flex flex-col gap-2 pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="pointer-events-auto kino-toast-enter kino-transition flex items-start justify-between gap-3 border border-kino-border bg-kino-surface text-kino-text px-4 py-3 shadow-lg"
        >
          <div className="min-w-0 flex-1">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-kino-text">
              {toast.title}
            </p>
            {toast.description ? (
              <p className="mt-1 text-xs text-kino-muted leading-snug">
                {toast.description}
              </p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label={`Dismiss notification: ${toast.title}`}
            className="min-h-[44px] min-w-[44px] -mr-2 -my-2 inline-flex items-center justify-center text-kino-muted hover:text-kino-text kino-transition shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
