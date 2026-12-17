"use client";

import type { KeyboardEvent } from "react";
import { CardPanel } from "@/components/checkout/CardPanel";
import { CodPanel } from "@/components/checkout/CodPanel";
import { NetBankingPanel } from "@/components/checkout/NetBankingPanel";
import { UpiPanel } from "@/components/checkout/UpiPanel";
import type { CardFormInput } from "@/lib/validators";
import type { PaymentMethod, Totals } from "@/types";

const PAYMENT_TABS: readonly {
  id: PaymentMethod;
  label: string;
}[] = [
  { id: "upi", label: "UPI" },
  { id: "card", label: "Card" },
  { id: "netbanking", label: "NetBanking" },
  { id: "cod", label: "Cash on Delivery" },
] as const;

export interface PaymentTabsProps {
  activeMethod: PaymentMethod;
  onSelectMethod: (method: PaymentMethod) => void;
  totals: Totals;
  upiId: string;
  onUpiIdChange: (value: string) => void;
  cardForm: CardFormInput;
  onCardFormChange: (next: CardFormInput) => void;
  selectedBankId: string;
  onSelectBank: (bankId: string) => void;
}

export function PaymentTabs({
  activeMethod,
  onSelectMethod,
  totals,
  upiId,
  onUpiIdChange,
  cardForm,
  onCardFormChange,
  selectedBankId,
  onSelectBank,
}: PaymentTabsProps) {
  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") {
      return;
    }
    event.preventDefault();
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (index + delta + PAYMENT_TABS.length) % PAYMENT_TABS.length;
    onSelectMethod(PAYMENT_TABS[nextIndex].id);
  };

  return (
    <section
      aria-labelledby="payment-method-heading"
      className="border border-kino-border bg-kino-surface p-5 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-kino-border pb-3">
        <h2
          id="payment-method-heading"
          className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-kino-text"
        >
          02 · PAYMENT METHOD
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-kino-muted">
          ENCRYPTED LAB CHECKOUT
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Payment methods"
        className="grid grid-cols-2 sm:grid-cols-4 gap-2"
      >
        {PAYMENT_TABS.map((tab, index) => {
          const isSelected = activeMethod === tab.id;
          const isCodBlocked = tab.id === "cod" && !totals.isCodAllowed;

          return (
            <button
              key={tab.id}
              id={`payment-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`payment-panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelectMethod(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={[
                "min-h-[44px] min-w-[44px] px-3 py-2 border font-mono text-[11px] uppercase tracking-[0.08em] text-center kino-transition cursor-pointer",
                isSelected
                  ? "bg-kino-active-bg text-kino-active-ink border-transparent font-semibold"
                  : isCodBlocked
                    ? "bg-kino-bg text-kino-muted border-kino-border opacity-75 hover:border-kino-text"
                    : "bg-kino-bg text-kino-text border-kino-border hover:border-kino-text",
              ].join(" ")}
            >
              <span>{tab.label}</span>
              {isCodBlocked ? (
                <span className="block text-[9px] opacity-80">Under ₹5k</span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div
        id={`payment-panel-${activeMethod}`}
        role="tabpanel"
        aria-labelledby={`payment-tab-${activeMethod}`}
      >
        {activeMethod === "upi" ? (
          <UpiPanel upiId={upiId} onChange={onUpiIdChange} />
        ) : activeMethod === "card" ? (
          <CardPanel value={cardForm} onChange={onCardFormChange} />
        ) : activeMethod === "netbanking" ? (
          <NetBankingPanel
            selectedBankId={selectedBankId}
            onSelectBank={onSelectBank}
          />
        ) : (
          <CodPanel
            isCodAllowed={totals.isCodAllowed}
            amountPayable={totals.amountPayable}
          />
        )}
      </div>
    </section>
  );
}
