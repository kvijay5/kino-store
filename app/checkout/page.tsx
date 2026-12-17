"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AddressPicker } from "@/components/checkout/AddressPicker";
import { OrderSummary } from "@/components/checkout/OrderSummary";
import { PaymentTabs } from "@/components/checkout/PaymentTabs";
import { useStore } from "@/context/StoreContext";
import { ALL_BANKS, POPULAR_BANKS } from "@/data/banks";
import { PRODUCTS } from "@/data/products";
import {
  detectCardNetwork,
  isValidCardForm,
  isValidUpiId,
  type CardFormInput,
} from "@/lib/validators";
import type { OrderLineSnapshot } from "@/types";

const INITIAL_CARD_FORM: CardFormInput = {
  number: "",
  expiry: "",
  cvv: "",
  name: "",
};

function CheckoutSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading checkout"
      aria-busy="true"
      className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start"
    >
      <div className="space-y-4">
        <div className="h-44 border border-kino-border bg-kino-surface animate-pulse motion-reduce:animate-none" />
        <div className="h-72 border border-kino-border bg-kino-surface animate-pulse motion-reduce:animate-none" />
      </div>
      <div className="h-80 border border-kino-border bg-kino-surface animate-pulse motion-reduce:animate-none" />
    </div>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const {
    state: { bag, hydrated, addresses, selectedAddressId, lastPaymentMethod },
    totals,
    appliedCoupon,
    selectedAddress,
    setLastPaymentMethod,
    recordOrder,
  } = useStore();

  const [upiId, setUpiId] = useState("");
  const [cardForm, setCardForm] = useState<CardFormInput>(INITIAL_CARD_FORM);
  const [selectedBankId, setSelectedBankId] = useState<string>(
    POPULAR_BANKS[0]?.id ?? "hdfc"
  );
  const [isOrderCompleted, setIsOrderCompleted] = useState(false);
  const orderCompletedRef = useRef(false);

  useEffect(() => {
    if (hydrated && bag.length === 0 && !orderCompletedRef.current) {
      router.replace("/bag");
    }
  }, [hydrated, bag.length, router]);

  const itemsSnapshot: OrderLineSnapshot[] = useMemo(() => {
    const map = new Map(PRODUCTS.map((product) => [product.id, product]));
    return bag
      .map((line) => {
        const product = map.get(line.productId);
        if (!product) {
          return null;
        }
        const variant =
          product.variants.find((item) => item.id === line.variantId) ??
          product.variants[0];
        const unitPrice = variant.price ?? product.price;
        return {
          productId: product.id,
          variantId: variant.id,
          name: product.name,
          brand: product.brand,
          variantLabel: variant.label,
          spec: variant.spec ?? product.spec,
          quantity: line.quantity,
          unitPrice,
          lineTotal: unitPrice * line.quantity,
        };
      })
      .filter((item): item is OrderLineSnapshot => item !== null);
  }, [bag]);

  const activeBank = useMemo(
    () => ALL_BANKS.find((bank) => bank.id === selectedBankId) ?? null,
    [selectedBankId]
  );

  const hasValidAddress = Boolean(
    selectedAddress &&
      addresses.some((address) => address.id === selectedAddressId)
  );

  const isPaymentReady = useMemo(() => {
    switch (lastPaymentMethod) {
      case "upi":
        return isValidUpiId(upiId);
      case "card":
        return isValidCardForm(cardForm);
      case "netbanking":
        return activeBank !== null;
      case "cod":
        return totals.isCodAllowed;
      default:
        return false;
    }
  }, [lastPaymentMethod, upiId, cardForm, activeBank, totals.isCodAllowed]);

  const buildPaymentDetail = (): string => {
    switch (lastPaymentMethod) {
      case "upi":
        return `UPI · ${upiId.trim()}`;
      case "card": {
        const network = detectCardNetwork(cardForm.number) ?? "Card";
        const last4 = cardForm.number.replace(/\D/g, "").slice(-4);
        return `${network} ending in ${last4}`;
      }
      case "netbanking":
        return `NetBanking · ${activeBank?.name ?? "Bank"}`;
      case "cod":
        return "Cash on Delivery";
    }
  };

  const handlePaymentSuccess = () => {
    orderCompletedRef.current = true;
    setIsOrderCompleted(true);
    recordOrder({
      paymentMethod: lastPaymentMethod,
      paymentDetail: buildPaymentDetail(),
      address: selectedAddress,
    });
    router.push("/success");
  };

  return (
    <section
      aria-labelledby="checkout-heading"
      className="space-y-6 pb-32 lg:pb-0"
    >
      <header className="border-b border-kino-border pb-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/bag"
            className="min-h-[44px] min-w-[44px] px-3 -ml-3 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-kino-muted hover:text-kino-text kino-transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Bag</span>
          </Link>

          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-kino-muted border border-kino-border bg-kino-surface px-3 py-1.5">
            ARCHIVAL PAPER SLIP
          </span>
        </div>

        <div className="space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-kino-muted">
            FRAME 04 / 05 · CHECKOUT &amp; PAY
          </p>
          <h1
            id="checkout-heading"
            className="kino-display text-3xl sm:text-5xl leading-[0.94] text-kino-text"
          >
            DISPATCH &amp;{" "}
            <span className="kino-serif-accent lowercase font-normal tracking-normal text-kino-text">
              settlement
            </span>{" "}
            SLIP
          </h1>
        </div>
      </header>

      {!hydrated || (bag.length === 0 && !isOrderCompleted) ? (
        <CheckoutSkeleton />
      ) : isOrderCompleted ? (
        <div
          role="status"
          className="border border-kino-border bg-kino-surface p-8 text-center font-mono text-xs uppercase tracking-[0.14em] text-kino-text"
        >
          Order confirmed. Opening receipt...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
          <div className="space-y-6 min-w-0">
            <AddressPicker />

            <PaymentTabs
              activeMethod={lastPaymentMethod}
              onSelectMethod={setLastPaymentMethod}
              totals={totals}
              upiId={upiId}
              onUpiIdChange={setUpiId}
              cardForm={cardForm}
              onCardFormChange={setCardForm}
              selectedBankId={selectedBankId}
              onSelectBank={setSelectedBankId}
            />
          </div>

          <OrderSummary
            items={itemsSnapshot}
            totals={totals}
            appliedCouponCode={appliedCoupon?.code}
            payButtonProps={{
              amountPayable: totals.amountPayable,
              canPay: hasValidAddress && isPaymentReady,
              paymentMethod: lastPaymentMethod,
              upiId,
              onSuccessOrder: handlePaymentSuccess,
            }}
          />
        </div>
      )}
    </section>
  );
}
