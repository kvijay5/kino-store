"use client";

import { useState, type FormEvent } from "react";
import { useStore } from "@/context/StoreContext";
import { normalizeIndianPhone, validateAddressForm } from "@/lib/validators";
import type { Address } from "@/types";

export interface AddressFormProps {
  onCancel: () => void;
  onSaved: () => void;
}

interface AddressFormDraft {
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
}

const EMPTY_DRAFT: AddressFormDraft = {
  label: "Home",
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
};

export function AddressForm({ onCancel, onSaved }: AddressFormProps) {
  const { addAddress } = useStore();
  const [draft, setDraft] = useState<AddressFormDraft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<Partial<Record<keyof Address, string>>>(
    {}
  );

  const updateField = (field: keyof AddressFormDraft, value: string) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof Address]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field as keyof Address];
        return next;
      });
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateAddressForm(draft);

    if (!validation.ok) {
      setErrors(validation.errors);
      return;
    }

    const digits = normalizeIndianPhone(draft.phone);
    addAddress({
      label: draft.label.trim() || "Saved Address",
      fullName: draft.fullName.trim(),
      phone: `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`,
      line1: draft.line1.trim(),
      line2: draft.line2.trim() || undefined,
      city: draft.city.trim(),
      state: draft.state.trim(),
      postalCode: draft.postalCode.trim(),
      isDefault: false,
    });

    setDraft(EMPTY_DRAFT);
    setErrors({});
    onSaved();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="New delivery address form"
      className="border border-kino-border bg-kino-bg p-4 space-y-4"
    >
      <div className="flex items-center justify-between gap-2 border-b border-kino-border pb-2.5">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-kino-text">
          NEW DISPATCH ADDRESS
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label
            htmlFor="addr-label"
            className="block font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted"
          >
            ADDRESS LABEL
          </label>
          <input
            id="addr-label"
            type="text"
            value={draft.label}
            onChange={(e) => updateField("label", e.target.value)}
            placeholder="Studio / Home"
            className="w-full min-h-[44px] bg-kino-surface border border-kino-border px-3 py-2 font-mono text-xs text-kino-text focus:border-kino-text"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="addr-fullname"
            className="block font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted"
          >
            FULL NAME *
          </label>
          <input
            id="addr-fullname"
            type="text"
            value={draft.fullName}
            onChange={(e) => updateField("fullName", e.target.value)}
            aria-invalid={errors.fullName ? "true" : "false"}
            placeholder="Recipient full name"
            className="w-full min-h-[44px] bg-kino-surface border border-kino-border px-3 py-2 font-mono text-xs text-kino-text focus:border-kino-text"
          />
          {errors.fullName ? (
            <p role="alert" className="font-mono text-[11px] text-[#991B1B]">
              {errors.fullName}
            </p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label
            htmlFor="addr-phone"
            className="block font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted"
          >
            10-DIGIT MOBILE *
          </label>
          <input
            id="addr-phone"
            type="tel"
            inputMode="numeric"
            value={draft.phone}
            onChange={(e) => updateField("phone", e.target.value)}
            aria-invalid={errors.phone ? "true" : "false"}
            placeholder="98290 44120"
            className="w-full min-h-[44px] bg-kino-surface border border-kino-border px-3 py-2 font-mono text-xs text-kino-text focus:border-kino-text"
          />
          {errors.phone ? (
            <p role="alert" className="font-mono text-[11px] text-[#991B1B]">
              {errors.phone}
            </p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label
            htmlFor="addr-pin"
            className="block font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted"
          >
            PIN CODE *
          </label>
          <input
            id="addr-pin"
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={draft.postalCode}
            onChange={(e) =>
              updateField("postalCode", e.target.value.replace(/\D/g, ""))
            }
            aria-invalid={errors.postalCode ? "true" : "false"}
            placeholder="302001"
            className="w-full min-h-[44px] bg-kino-surface border border-kino-border px-3 py-2 font-mono text-xs text-kino-text focus:border-kino-text"
          />
          {errors.postalCode ? (
            <p role="alert" className="font-mono text-[11px] text-[#991B1B]">
              {errors.postalCode}
            </p>
          ) : null}
        </div>

        <div className="space-y-1 sm:col-span-2">
          <label
            htmlFor="addr-line1"
            className="block font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted"
          >
            ADDRESS LINE 1 *
          </label>
          <input
            id="addr-line1"
            type="text"
            value={draft.line1}
            onChange={(e) => updateField("line1", e.target.value)}
            aria-invalid={errors.line1 ? "true" : "false"}
            placeholder="House / flat / building & street"
            className="w-full min-h-[44px] bg-kino-surface border border-kino-border px-3 py-2 font-mono text-xs text-kino-text focus:border-kino-text"
          />
          {errors.line1 ? (
            <p role="alert" className="font-mono text-[11px] text-[#991B1B]">
              {errors.line1}
            </p>
          ) : null}
        </div>

        <div className="space-y-1 sm:col-span-2">
          <label
            htmlFor="addr-line2"
            className="block font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted"
          >
            LANDMARK / LINE 2 (OPTIONAL)
          </label>
          <input
            id="addr-line2"
            type="text"
            value={draft.line2}
            onChange={(e) => updateField("line2", e.target.value)}
            placeholder="Area or landmark"
            className="w-full min-h-[44px] bg-kino-surface border border-kino-border px-3 py-2 font-mono text-xs text-kino-text focus:border-kino-text"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="addr-city"
            className="block font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted"
          >
            CITY *
          </label>
          <input
            id="addr-city"
            type="text"
            value={draft.city}
            onChange={(e) => updateField("city", e.target.value)}
            aria-invalid={errors.city ? "true" : "false"}
            placeholder="Jaipur"
            className="w-full min-h-[44px] bg-kino-surface border border-kino-border px-3 py-2 font-mono text-xs text-kino-text focus:border-kino-text"
          />
          {errors.city ? (
            <p role="alert" className="font-mono text-[11px] text-[#991B1B]">
              {errors.city}
            </p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label
            htmlFor="addr-state"
            className="block font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted"
          >
            STATE *
          </label>
          <input
            id="addr-state"
            type="text"
            value={draft.state}
            onChange={(e) => updateField("state", e.target.value)}
            aria-invalid={errors.state ? "true" : "false"}
            placeholder="Rajasthan"
            className="w-full min-h-[44px] bg-kino-surface border border-kino-border px-3 py-2 font-mono text-xs text-kino-text focus:border-kino-text"
          />
          {errors.state ? (
            <p role="alert" className="font-mono text-[11px] text-[#991B1B]">
              {errors.state}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-kino-border">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] min-w-[44px] px-4 py-2 border border-kino-border bg-kino-surface font-mono text-xs uppercase tracking-[0.1em] text-kino-text hover:border-kino-text kino-transition cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="min-h-[44px] min-w-[44px] px-5 py-2 bg-kino-active-bg text-kino-active-ink font-mono text-xs font-semibold uppercase tracking-[0.12em] hover:opacity-90 kino-transition cursor-pointer"
        >
          Save Address
        </button>
      </div>
    </form>
  );
}
