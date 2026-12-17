"use client";

import { useId, useState } from "react";
import { UPI_APPS } from "@/data/banks";
import { isValidUpiId } from "@/lib/validators";

export interface UpiPanelProps {
  upiId: string;
  onChange: (value: string) => void;
}

export function UpiPanel({ upiId, onChange }: UpiPanelProps) {
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const inputId = useId();
  const hintId = useId();
  const errorId = useId();

  const trimmed = upiId.trim();
  const isValid = isValidUpiId(trimmed);
  const showError = touched && trimmed.length > 0 && !isValid;

  const handleQuickPick = (appId: string, handleSuffix: string) => {
    setSelectedAppId(appId);
    setTouched(true);
    const localPart =
      trimmed.includes("@") && !trimmed.toLowerCase().startsWith("fail@")
        ? trimmed.split("@")[0]
        : trimmed && !trimmed.includes("@")
          ? trimmed
          : "kruti";
    const safePrefix = localPart.replace(/[^a-zA-Z0-9._-]/g, "") || "kruti";
    onChange(`${safePrefix}${handleSuffix}`);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted">
          QUICK-PICK UPI APP
        </span>
        <div
          role="group"
          aria-label="UPI apps"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
        >
          {UPI_APPS.map((app) => {
            const isSelected = selectedAppId === app.id;
            return (
              <button
                key={app.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleQuickPick(app.id, app.handleSuffix)}
                className={[
                  "min-h-[44px] min-w-[44px] px-3 py-2 border font-mono text-xs uppercase tracking-[0.08em] text-left flex items-center justify-between gap-2 kino-transition cursor-pointer",
                  isSelected
                    ? "bg-kino-active-bg text-kino-active-ink border-transparent font-semibold"
                    : "bg-kino-bg text-kino-text border-kino-border hover:border-kino-text",
                ].join(" ")}
              >
                <span>{app.name}</span>
                <span className="text-[10px] opacity-80">
                  {app.handleSuffix}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={inputId}
          className="block font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted"
        >
          ENTER UPI ID *
        </label>
        <input
          id={inputId}
          type="text"
          value={upiId}
          onChange={(event) => {
            setSelectedAppId(null);
            onChange(event.target.value);
          }}
          onBlur={() => setTouched(true)}
          placeholder="yourname@okhdfcbank"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={showError ? "true" : "false"}
          aria-describedby={showError ? `${hintId} ${errorId}` : hintId}
          className="w-full min-h-[44px] bg-kino-surface border border-kino-border px-3.5 py-2 font-mono text-xs text-kino-text placeholder:text-kino-muted/70 focus:border-kino-text"
        />

        {showError ? (
          <p id={errorId} role="alert" className="font-mono text-[11px] text-[#991B1B]">
            Enter a valid UPI ID in name@handle format (e.g. kruti@okhdfcbank).
          </p>
        ) : isValid ? (
          <p className="font-mono text-[11px] text-kino-text">
            UPI ID verified: {trimmed}
          </p>
        ) : null}

        <p id={hintId} className="font-mono text-[11px] text-kino-muted">
          Tip: enter fail@upi to test payment failure &amp; retry.
        </p>
      </div>
    </div>
  );
}
