"use client";

import { MapPin } from "lucide-react";
import { useState } from "react";
import { AddressForm } from "@/components/checkout/AddressForm";
import { useStore } from "@/context/StoreContext";

export function AddressPicker() {
  const {
    state: { addresses, selectedAddressId },
    selectAddress,
  } = useStore();
  const [showAddForm, setShowAddForm] = useState(false);

  return (
    <section
      aria-labelledby="delivery-address-heading"
      className="border border-kino-border bg-kino-surface p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-kino-border pb-3">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-kino-muted" aria-hidden="true" />
          <h2
            id="delivery-address-heading"
            className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-kino-text"
          >
            01 · DELIVERY ADDRESS
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          aria-expanded={showAddForm}
          className="min-h-[44px] min-w-[44px] px-3 inline-flex items-center gap-1.5 border border-kino-border bg-kino-bg font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-kino-text hover:border-kino-text kino-transition cursor-pointer"
        >
          <span>+ Add new address</span>
        </button>
      </div>

      <div
        role="radiogroup"
        aria-label="Saved delivery addresses"
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        {addresses.map((address) => {
          const isSelected = address.id === selectedAddressId;

          return (
            <button
              key={address.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => selectAddress(address.id)}
              className={[
                "min-h-[44px] text-left border p-4 space-y-2 kino-transition cursor-pointer flex flex-col justify-between",
                isSelected
                  ? "border-kino-text bg-kino-bg ring-1 ring-kino-text"
                  : "border-kino-border bg-kino-surface hover:border-kino-text",
              ].join(" ")}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-kino-text">
                  {address.label}
                </span>
                <span
                  className={[
                    "font-mono text-[10px] uppercase tracking-[0.1em] px-2 py-0.5",
                    isSelected
                      ? "bg-kino-active-bg text-kino-active-ink"
                      : "border border-kino-border text-kino-muted",
                  ].join(" ")}
                >
                  {isSelected ? "SELECTED" : "SELECT"}
                </span>
              </div>

              <div className="space-y-1 text-xs text-kino-muted leading-relaxed">
                <p className="font-semibold text-kino-text">
                  {address.fullName} ·{" "}
                  <span className="font-mono font-normal">{address.phone}</span>
                </p>
                <p>
                  {address.line1}
                  {address.line2 ? `, ${address.line2}` : ""}
                </p>
                <p className="font-mono text-[11px] text-kino-text">
                  {address.city}, {address.state} — {address.postalCode}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {showAddForm ? (
        <AddressForm
          onCancel={() => setShowAddForm(false)}
          onSaved={() => setShowAddForm(false)}
        />
      ) : null}
    </section>
  );
}
