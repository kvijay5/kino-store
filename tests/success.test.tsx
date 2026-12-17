import { fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SuccessPage from "@/app/success/page";
import { StoreProvider } from "@/context/StoreContext";
import { DEFAULT_ADDRESSES } from "@/data/banks";
import { STORAGE_KEY } from "@/lib/storage";
import type { OrderRecord } from "@/types";

const mockPush = vi.fn();
const mockReplace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
}));

const SAMPLE_ORDER: OrderRecord = {
  id: "ord-1766000000000",
  orderNumber: "KINO-2026-4812",
  createdAt: "2026-12-18T12:00:00.000Z",
  estimatedDelivery: "Tue, 22 Dec 2026",
  lines: [
    {
      productId: "halide-amber-400",
      variantId: "halide-amber-iso400",
      quantity: 2,
    },
  ],
  items: [
    {
      productId: "halide-amber-400",
      variantId: "halide-amber-iso400",
      name: "Amber 400 Daylight Roll",
      brand: "Halide Works",
      variantLabel: "ISO 400",
      spec: "ISO 400 · 36 EXP",
      quantity: 2,
      unitPrice: 799,
      lineTotal: 1598,
    },
  ],
  address: DEFAULT_ADDRESSES[0],
  paymentMethod: "upi",
  paymentDetail: "UPI · kruti@okhdfcbank",
  couponCode: "ROLL15",
  totals: {
    totalMrp: 1900,
    subtotal: 1598,
    productDiscount: 302,
    deliveryFee: 0,
    couponDiscount: 240,
    amountPayable: 1358,
    totalSavings: 542,
    amountForFreeDelivery: 0,
    isCodAllowed: true,
    itemCount: 2,
  },
  status: "confirmed",
};

describe("Screen 05 Payment Success page", () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockPush.mockReset();
    mockReplace.mockReset();
  });

  it("renders skeleton on SSR and redirects to / when hydrated without lastOrder", () => {
    const ssrHtml = renderToString(
      <StoreProvider>
        <SuccessPage />
      </StoreProvider>
    );
    expect(ssrHtml).toContain('aria-label="Loading order receipt"');

    render(
      <StoreProvider>
        <SuccessPage />
      </StoreProvider>
    );

    expect(mockReplace).toHaveBeenCalledWith("/");
  });

  it("renders DevelopingPrint and ReceiptCard matching Checkout totals and clears bag on Continue shopping", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        bag: [
          {
            productId: "halide-amber-400",
            variantId: "halide-amber-iso400",
            quantity: 1,
          },
        ],
        appliedCouponCode: "FIRST100",
        lastOrder: SAMPLE_ORDER,
      })
    );

    render(
      <StoreProvider>
        <SuccessPage />
      </StoreProvider>
    );

    expect(
      screen.getByRole("figure", { name: /confirmed order print KINO-2026-4812/i })
    ).toBeInTheDocument();
    expect(screen.getByTestId("receipt-order-id")).toHaveTextContent(
      "KINO-2026-4812"
    );
    expect(screen.getByTestId("receipt-amount-paid")).toHaveTextContent(
      "₹1,358"
    );
    expect(screen.getByTestId("receipt-payment-method")).toHaveTextContent(
      "UPI · kruti@okhdfcbank"
    );
    expect(screen.getByTestId("receipt-estimated-delivery")).toHaveTextContent(
      "Tue, 22 Dec 2026"
    );
    expect(screen.getByText(/No. 01 \/ 36 · Halide Works/i)).toBeInTheDocument();
    expect(screen.getByTestId("amount-payable")).toHaveTextContent("₹1,358");
    expect(screen.getByTestId("total-savings-banner")).toHaveTextContent(
      "You're saving ₹542"
    );

    fireEvent.click(screen.getByRole("button", { name: "Continue shopping" }));

    expect(mockPush).toHaveBeenCalledWith("/");
    const persisted = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? "{}"
    );
    expect(persisted.bag).toEqual([]);
    expect(persisted.appliedCouponCode).toBeNull();
  });
});
