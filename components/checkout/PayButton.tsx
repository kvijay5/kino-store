"use client";

import { useEffect, useRef, useState } from "react";
import { formatINR } from "@/lib/format";
import type { PaymentMethod } from "@/types";

export interface PayButtonProps {
  amountPayable: number;
  canPay: boolean;
  paymentMethod: PaymentMethod;
  upiId: string;
  onSuccessOrder: () => void;
}

const PAYMENT_PROCESSING_MS = 1600;

export function PayButton({
  amountPayable,
  canPay,
  paymentMethod,
  upiId,
  onSuccessOrder,
}: PayButtonProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [failureMessage, setFailureMessage] = useState<string | null>(null);
  const processingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const prevInputsRef = useRef({ paymentMethod, upiId });
  useEffect(() => {
    if (
      prevInputsRef.current.paymentMethod !== paymentMethod ||
      prevInputsRef.current.upiId !== upiId
    ) {
      prevInputsRef.current = { paymentMethod, upiId };
      setFailureMessage(null);
    }
  }, [paymentMethod, upiId]);

  const startPayment = () => {
    if (processingRef.current || !canPay) {
      return;
    }

    processingRef.current = true;
    setIsProcessing(true);
    setFailureMessage(null);

    const normalizedUpi = upiId.trim().toLowerCase();
    const shouldFailUpi =
      paymentMethod === "upi" && normalizedUpi === "fail@upi";

    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      processingRef.current = false;
      setIsProcessing(false);

      if (shouldFailUpi) {
        setFailureMessage(
          `Payment declined by UPI handle ${upiId.trim()}. No amount was deducted.`
        );
        return;
      }

      onSuccessOrder();
    }, PAYMENT_PROCESSING_MS);
  };

  return (
    <div className="space-y-3">
      {failureMessage ? (
        <div
          role="alert"
          data-testid="payment-failure-alert"
          className="border border-[#991B1B] bg-kino-surface p-3.5 space-y-2.5"
        >
          <p className="font-mono text-xs text-[#991B1B] leading-snug">
            {failureMessage}
          </p>
          <button
            type="button"
            onClick={startPayment}
            disabled={!canPay || isProcessing}
            className="min-h-[44px] min-w-[44px] w-full px-4 py-2 border border-kino-text bg-kino-bg font-mono text-xs font-semibold uppercase tracking-[0.1em] text-kino-text hover:bg-kino-active-bg hover:text-kino-active-ink kino-transition cursor-pointer disabled:opacity-50"
          >
            Retry Payment
          </button>
        </div>
      ) : null}

      <button
        type="button"
        data-pay-button="true"
        disabled={!canPay || isProcessing}
        aria-busy={isProcessing ? "true" : "false"}
        onClick={startPayment}
        className="kino-pay-button w-full min-h-[48px] min-w-[44px] px-6 py-3 font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.12em] kino-transition hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
      >
        {isProcessing
          ? "Processing payment..."
          : `Pay ${formatINR(amountPayable)}`}
      </button>
    </div>
  );
}
