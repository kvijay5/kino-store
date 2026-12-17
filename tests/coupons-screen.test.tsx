import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import CouponsPage from "@/app/coupons/page";
import { StoreProvider } from "@/context/StoreContext";
import { STORAGE_KEY } from "@/lib/storage";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

describe("Screen 03 Coupons page", () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockPush.mockReset();
  });

  it("renders skeleton on initial SSR before hydration", () => {
    const ssrHtml = renderToString(
      <StoreProvider>
        <CouponsPage />
      </StoreProvider>
    );
    expect(ssrHtml).toContain('aria-label="Loading lab coupons"');
    expect(ssrHtml).toContain('aria-busy="true"');
  });

  it("splits Available vs Unavailable sections, highlights BEST OFFER, and toggles Terms & Copy", async () => {
    vi.useFakeTimers();

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        bag: [
          {
            productId: "halide-amber-400",
            variantId: "halide-amber-iso400",
            quantity: 2,
          },
        ], // subtotal = ₹1,598
        appliedCouponCode: "FIRST100",
      })
    );

    render(
      <StoreProvider>
        <CouponsPage />
      </StoreProvider>
    );

    expect(screen.getByTestId("coupons-subtotal-readout")).toHaveTextContent(
      "BAG SUBTOTAL: ₹1,598"
    );
    expect(
      screen.getByRole("heading", { name: "Available for your bag (3)" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Unavailable (3)" })
    ).toBeInTheDocument();

    // BEST OFFER badge appears on ROLL15 (₹240 > ₹200 > ₹100)
    const bestOfferBadge = screen.getByText("BEST OFFER");
    expect(bestOfferBadge.className).toContain("kino-best-offer-tag");
    const bestCard = bestOfferBadge.closest("article")!;
    expect(within(bestCard).getByText("ROLL15")).toBeInTheDocument();

    // Applied badge appears on FIRST100
    expect(screen.getByText("Applied")).toBeInTheDocument();

    // Copy button copies code and shows Copied feedback
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy ROLL15" }));
    });
    expect(writeText).toHaveBeenCalledWith("ROLL15");
    expect(
      screen.getByRole("button", { name: "Copied ROLL15" })
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1900);
    });
    expect(
      screen.getByRole("button", { name: "Copy ROLL15" })
    ).toBeInTheDocument();

    // Terms toggle expands and collapses
    const termsBtn = within(bestCard).getByRole("button", { name: /terms/i });
    expect(termsBtn).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(termsBtn);
    expect(termsBtn).toHaveAttribute("aria-expanded", "true");
    expect(
      within(bestCard).getByText(/maximum instant discount capped at ₹300/i)
    ).toBeInTheDocument();

    // Unavailable cards show unlock reason and disabled Apply button
    expect(
      screen.getByRole("button", { name: "Apply coupon ANALOG20 unavailable" })
    ).toBeDisabled();
    expect(screen.getByText("Add ₹1,902 more to unlock")).toBeInTheDocument();

    // Applying ROLL15 replaces FIRST100 and routes back to /bag
    fireEvent.click(screen.getByRole("button", { name: "Apply coupon ROLL15" }));
    expect(mockPush).toHaveBeenCalledWith("/bag");
    const persisted = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? "{}"
    );
    expect(persisted.appliedCouponCode).toBe("ROLL15");

    vi.useRealTimers();
  });

  it("auto-uppercases manual entry, shows inline errors, and redirects to /bag when valid", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        bag: [
          {
            productId: "halide-amber-400",
            variantId: "halide-amber-iso400",
            quantity: 1,
          },
        ], // subtotal = ₹799
      })
    );

    render(
      <StoreProvider>
        <CouponsPage />
      </StoreProvider>
    );

    const input = screen.getByLabelText(/have a darkroom promo code/i);
    const applyBtn = screen.getByRole("button", { name: "Apply" });

    // Empty input error
    fireEvent.click(applyBtn);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Enter a coupon code before applying."
    );

    // Auto-uppercase + unknown code error
    fireEvent.change(input, { target: { value: "invalid99" } });
    expect(input).toHaveValue("INVALID99");
    fireEvent.click(applyBtn);
    expect(screen.getByRole("alert")).toHaveTextContent(
      'Coupon "INVALID99" was not found'
    );

    // Unmet min order error
    fireEvent.change(input, { target: { value: "kino200" } });
    fireEvent.click(applyBtn);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Add ₹401 more to unlock KINO200 (minimum order ₹1,200)."
    );

    // Valid code FIRST100 applies and redirects to /bag
    fireEvent.change(input, { target: { value: "first100" } });
    fireEvent.click(applyBtn);
    expect(mockPush).toHaveBeenCalledWith("/bag");
    const persisted = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? "{}"
    );
    expect(persisted.appliedCouponCode).toBe("FIRST100");
  });
});
