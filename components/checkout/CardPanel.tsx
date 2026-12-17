"use client";

import { useId, useState } from "react";
import {
  detectCardNetwork,
  formatCardNumber,
  formatExpiry,
  validateCardForm,
  type CardFormInput,
} from "@/lib/validators";

export interface CardPanelProps {
  value: CardFormInput;
  onChange: (next: CardFormInput) => void;
}

export function CardPanel({ value, onChange }: CardPanelProps) {
  const [touched, setTouched] = useState<
    Partial<Record<keyof CardFormInput, boolean>>
  >({});

  const numberId = useId();
  const expiryId = useId();
  const cvvId = useId();
  const nameId = useId();

  const network = detectCardNetwork(value.number);
  const validation = validateCardForm(value);

  const markTouched = (field: keyof CardFormInput) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={numberId}
            className="block font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted"
          >
            CARD NUMBER *
          </label>
          {network ? (
            <span
              data-testid="card-network-badge"
              className="border border-kino-text bg-kino-bg px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-kino-text"
            >
              {network}
            </span>
          ) : (
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-kino-muted">
              VISA · MASTERCARD · RUPAY
            </span>
          )}
        </div>

        <input
          id={numberId}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={19}
          value={value.number}
          onChange={(event) =>
            onChange({ ...value, number: formatCardNumber(event.target.value) })
          }
          onBlur={() => markTouched("number")}
          placeholder="4111 1111 1111 1111"
          aria-invalid={
            touched.number && validation.errors.number ? "true" : "false"
          }
          className="w-full min-h-[44px] bg-kino-surface border border-kino-border px-3.5 py-2 font-mono text-xs tracking-[0.1em] text-kino-text placeholder:text-kino-muted/70 focus:border-kino-text"
        />
        {touched.number && validation.errors.number ? (
          <p role="alert" className="font-mono text-[11px] text-[#991B1B]">
            {validation.errors.number}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label
            htmlFor={expiryId}
            className="block font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted"
          >
            EXPIRY (MM/YY) *
          </label>
          <input
            id={expiryId}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={5}
            value={value.expiry}
            onChange={(event) =>
              onChange({ ...value, expiry: formatExpiry(event.target.value) })
            }
            onBlur={() => markTouched("expiry")}
            placeholder="08/28"
            aria-invalid={
              touched.expiry && validation.errors.expiry ? "true" : "false"
            }
            className="w-full min-h-[44px] bg-kino-surface border border-kino-border px-3.5 py-2 font-mono text-xs text-kino-text placeholder:text-kino-muted/70 focus:border-kino-text"
          />
          {touched.expiry && validation.errors.expiry ? (
            <p role="alert" className="font-mono text-[11px] text-[#991B1B]">
              {validation.errors.expiry}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={cvvId}
            className="block font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted"
          >
            CVV (3 DIGITS) *
          </label>
          <input
            id={cvvId}
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={3}
            value={value.cvv}
            onChange={(event) =>
              onChange({
                ...value,
                cvv: event.target.value.replace(/\D/g, "").slice(0, 3),
              })
            }
            onBlur={() => markTouched("cvv")}
            placeholder="•••"
            aria-invalid={
              touched.cvv && validation.errors.cvv ? "true" : "false"
            }
            className="w-full min-h-[44px] bg-kino-surface border border-kino-border px-3.5 py-2 font-mono text-xs text-kino-text placeholder:text-kino-muted/70 focus:border-kino-text"
          />
          {touched.cvv && validation.errors.cvv ? (
            <p role="alert" className="font-mono text-[11px] text-[#991B1B]">
              {validation.errors.cvv}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={nameId}
          className="block font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted"
        >
          NAME ON CARD *
        </label>
        <input
          id={nameId}
          type="text"
          autoComplete="off"
          value={value.name}
          onChange={(event) => onChange({ ...value, name: event.target.value })}
          onBlur={() => markTouched("name")}
          placeholder="Kruti Vijay"
          aria-invalid={
            touched.name && validation.errors.name ? "true" : "false"
          }
          className="w-full min-h-[44px] bg-kino-surface border border-kino-border px-3.5 py-2 font-mono text-xs text-kino-text placeholder:text-kino-muted/70 focus:border-kino-text"
        />
        {touched.name && validation.errors.name ? (
          <p role="alert" className="font-mono text-[11px] text-[#991B1B]">
            {validation.errors.name}
          </p>
        ) : null}
      </div>

      <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-kino-muted">
        Card credentials remain in memory only and are never saved.
      </p>
    </div>
  );
}
