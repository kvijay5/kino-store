"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { DevelopingPrint } from "@/components/success/DevelopingPrint";
import { ReceiptCard } from "@/components/success/ReceiptCard";
import { useStore } from "@/context/StoreContext";

function SuccessSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading order receipt"
      aria-busy="true"
      className="space-y-6 max-w-3xl"
    >
      <div className="h-52 max-w-sm border border-kino-border bg-kino-surface animate-pulse motion-reduce:animate-none" />
      <div className="h-64 border border-kino-border bg-kino-surface animate-pulse motion-reduce:animate-none" />
      <div className="h-44 border border-kino-border bg-kino-surface animate-pulse motion-reduce:animate-none" />
    </div>
  );
}

export default function SuccessPage() {
  const router = useRouter();
  const {
    state: { hydrated, lastOrder },
    clearBagAndCoupon,
  } = useStore();

  useEffect(() => {
    if (hydrated && !lastOrder) {
      router.replace("/");
    }
  }, [hydrated, lastOrder, router]);

  const handleContinueShopping = () => {
    clearBagAndCoupon();
    router.push("/");
  };

  return (
    <section aria-labelledby="success-heading" className="space-y-6 max-w-3xl">
      <header className="border-b border-kino-border pb-5 space-y-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-kino-muted">
          FRAME 05 / 05 · ARCHIVAL RECEIPT
        </p>
        <h1
          id="success-heading"
          className="kino-display text-3xl sm:text-5xl leading-[0.94] text-kino-text"
        >
          ORDER{" "}
          <span className="kino-serif-accent lowercase font-normal tracking-normal text-kino-text">
            confirmed
          </span>
        </h1>
      </header>

      {!hydrated || !lastOrder ? (
        <SuccessSkeleton />
      ) : (
        <div className="space-y-6">
          <DevelopingPrint orderNumber={lastOrder.orderNumber} />
          <ReceiptCard
            order={lastOrder}
            onContinueShopping={handleContinueShopping}
          />
        </div>
      )}
    </section>
  );
}
