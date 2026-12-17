import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import CheckoutPage from "@/app/checkout/page";
import { StoreProvider } from "@/context/StoreContext";
import { STORAGE_KEY } from "@/lib/storage";

const mockPush = vi.fn();
const mockReplace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
}));

describe("Screen 04 Checkout & Payment page", () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockPush.mockReset();
    mockReplace.mockReset();
  });

  it("renders skeleton on SSR and redirects to /bag when hydrated bag is empty", () => {
    const ssrHtml = renderToString(
      <StoreProvider>
        <CheckoutPage />
      </StoreProvider>
    );
    expect(ssrHtml).toContain('aria-label="Loading checkout"');

    render(
      <StoreProvider>
        <CheckoutPage />
      </StoreProvider>
    );

    expect(mockReplace).toHaveBeenCalledWith("/bag");
  });

  it("renders pre-selected Jaipur address, validates and saves a new address", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        bag: [
          {
            productId: "halide-amber-400",
            variantId: "halide-amber-iso400",
            quantity: 2,
          },
        ],
      })
    );

    render(
      <StoreProvider>
        <CheckoutPage />
      </StoreProvider>
    );

    const jaipurCard = screen.getByRole("radio", { name: /studio · default/i });
    expect(jaipurCard).toHaveAttribute("aria-checked", "true");

    fireEvent.click(screen.getByRole("button", { name: /\+ add new address/i }));

    // Submit empty form shows validation errors
    fireEvent.click(screen.getByRole("button", { name: "Save Address" }));
    expect(
      screen.getByText("Enter the recipient's full name.")
    ).toBeInTheDocument();

    // Fill valid new address
    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: "Aarav Mehta" },
    });
    fireEvent.change(screen.getByLabelText(/10-digit mobile/i), {
      target: { value: "9876543210" },
    });
    fireEvent.change(screen.getByLabelText(/pin code/i), {
      target: { value: "302017" },
    });
    fireEvent.change(screen.getByLabelText(/address line 1/i), {
      target: { value: "18, Malviya Industrial Area" },
    });
    fireEvent.change(screen.getByLabelText(/^city/i), {
      target: { value: "Jaipur" },
    });
    fireEvent.change(screen.getByLabelText(/^state/i), {
      target: { value: "Rajasthan" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Save Address" }));

    expect(screen.getByText(/Aarav Mehta/)).toBeInTheDocument();
    const persisted = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? "{}"
    );
    expect(persisted.addresses).toHaveLength(3);
  });

  it("handles UPI failure with fail@upi, retry, double-tap block, and order recording on success", () => {
    vi.useFakeTimers();

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        bag: [
          {
            productId: "halide-amber-400",
            variantId: "halide-amber-iso400",
            quantity: 2,
          },
        ], // ₹1,598
        lastPaymentMethod: "upi",
      })
    );

    render(
      <StoreProvider>
        <CheckoutPage />
      </StoreProvider>
    );

    const payBtn = screen.getByRole("button", { name: /pay ₹1,598/i });
    expect(payBtn).toBeDisabled();

    // Enter fail@upi to test decline flow
    const upiInput = screen.getByLabelText(/enter upi id/i);
    fireEvent.change(upiInput, { target: { value: "fail@upi" } });
    expect(payBtn).toBeEnabled();

    // Tap Pay and attempt double-tap while processing
    fireEvent.click(payBtn);
    expect(
      screen.getByRole("button", { name: "Processing payment..." })
    ).toBeDisabled();
    fireEvent.click(
      screen.getByRole("button", { name: "Processing payment..." })
    );

    act(() => {
      vi.advanceTimersByTime(1600);
    });

    expect(screen.getByTestId("payment-failure-alert")).toHaveTextContent(
      "Payment declined by UPI handle fail@upi. No amount was deducted."
    );
    expect(
      screen.getByRole("button", { name: "Retry Payment" })
    ).toBeInTheDocument();
    expect(mockPush).not.toHaveBeenCalled();

    // Quick-pick Google Pay replaces fail@upi with valid handle & clears alert
    fireEvent.click(screen.getByRole("button", { name: /google pay/i }));
    expect(screen.queryByTestId("payment-failure-alert")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /pay ₹1,598/i }));
    act(() => {
      vi.advanceTimersByTime(1600);
    });

    expect(mockReplace).not.toHaveBeenCalled();
    expect(mockPush).toHaveBeenCalledWith("/success");

    const persisted = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? "{}"
    );
    expect(persisted.bag).toEqual([]);
    expect(persisted.lastOrder.orderNumber).toMatch(/^KINO-\d{4}-\d{4}$/);
    expect(persisted.lastOrder.totals.amountPayable).toBe(1598);

    vi.useRealTimers();
  });

  it("keeps Card details out of StoreContext/localStorage, supports NetBanking search, and blocks COD >= ₹5,000", () => {
    vi.useFakeTimers();

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        bag: [
          {
            productId: "bellows-m35-compact",
            variantId: "m35-charcoal",
            quantity: 1,
          },
        ], // ₹6,499 >= 5000
        lastPaymentMethod: "card",
      })
    );

    render(
      <StoreProvider>
        <CheckoutPage />
      </StoreProvider>
    );

    // Card tab selected by default from lastPaymentMethod
    const cardTab = screen.getByRole("tab", { name: "Card" });
    expect(cardTab).toHaveAttribute("aria-selected", "true");

    const numberInput = screen.getByLabelText(/card number/i);
    fireEvent.change(numberInput, {
      target: { value: "5123456789012345" },
    });
    expect(numberInput).toHaveValue("5123 4567 8901 2345");
    expect(screen.getByTestId("card-network-badge")).toHaveTextContent(
      "Mastercard"
    );

    fireEvent.change(screen.getByLabelText(/expiry/i), {
      target: { value: "0828" },
    });
    expect(screen.getByLabelText(/expiry/i)).toHaveValue("08/28");
    fireEvent.change(screen.getByLabelText(/cvv/i), {
      target: { value: "424" },
    });
    fireEvent.change(screen.getByLabelText(/name on card/i), {
      target: { value: "Kruti Vijay" },
    });

    // Ensure card details NEVER leaked to localStorage
    const beforePayRaw = window.localStorage.getItem(STORAGE_KEY) ?? "";
    expect(beforePayRaw).not.toContain("5123");
    expect(beforePayRaw).not.toContain("424");

    // Switch to NetBanking and search for Kotak
    fireEvent.click(screen.getByRole("tab", { name: "NetBanking" }));
    fireEvent.change(screen.getByLabelText(/all banks/i), {
      target: { value: "Kotak" },
    });
    fireEvent.click(screen.getByRole("radio", { name: /kotak mahindra bank/i }));

    // Switch to COD -> disabled at ₹6,499 with exact explanation
    fireEvent.click(screen.getByRole("tab", { name: /cash on delivery/i }));
    expect(screen.getByTestId("cod-disabled-notice")).toHaveTextContent(
      "Cash on Delivery is available only for orders under ₹5,000. Your current payable amount is ₹6,499."
    );
    expect(screen.getByRole("button", { name: /pay ₹6,499/i })).toBeDisabled();

    vi.useRealTimers();
  });
});
