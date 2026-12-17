"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { useStore } from "@/context/StoreContext";

export function CouponEntry() {
  const router = useRouter();
  const { applyCoupon } = useStore();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputId = useId();
  const errorId = useId();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = applyCoupon(code);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setError(null);
    router.push("/bag");
  };

  return (
    <section
      aria-label="Enter coupon code"
      className="border border-kino-border bg-kino-surface p-5 space-y-3"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-2">
        <label
          htmlFor={inputId}
          className="block font-mono text-[11px] uppercase tracking-[0.14em] text-kino-muted"
        >
          HAVE A DARKROOM PROMO CODE?
        </label>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            id={inputId}
            type="text"
            value={code}
            onChange={(event) => {
              setCode(event.target.value.toUpperCase());
              if (error) {
                setError(null);
              }
            }}
            placeholder="ENTER CODE (E.G. KINO200)"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={error ? "true" : "false"}
            aria-describedby={error ? errorId : undefined}
            className="flex-1 min-h-[44px] bg-kino-bg border border-kino-border px-3.5 py-2 font-mono text-xs uppercase tracking-[0.12em] text-kino-text placeholder:text-kino-muted/70 kino-transition focus:border-kino-text"
          />

          <Button type="submit" variant="primary">
            Apply
          </Button>
        </div>

        {error ? (
          <p
            id={errorId}
            role="alert"
            className="pt-1 font-mono text-xs text-[#FF4A1C]"
          >
            {error}
          </p>
        ) : null}
      </form>
    </section>
  );
}
