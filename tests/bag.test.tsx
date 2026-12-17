import { fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it } from "vitest";
import BagPage from "@/app/bag/page";
import { FreeDeliveryStrip } from "@/components/bag/FreeDeliveryStrip";
import { ToastRegion } from "@/components/layout/ToastRegion";
import { StoreProvider } from "@/context/StoreContext";
import { STORAGE_KEY } from "@/lib/storage";

describe("FreeDeliveryStrip", () => {
  it("shows remaining rupee prompt at or below ₹999 and unlocked state above ₹999", () => {
    const { rerender } = render(
      <FreeDeliveryStrip subtotal={799} amountForFreeDelivery={201} />
    );

    expect(
      screen.getByText("Add ₹201 more for free delivery")
    ).toBeInTheDocument();
    expect(screen.getByTestId("free-delivery-fill").style.width).toBe("80%");

    rerender(<FreeDeliveryStrip subtotal={1000} amountForFreeDelivery={0} />);
    expect(
      screen.getByText("Free delivery unlocked (above ₹999)")
    ).toBeInTheDocument();
    expect(screen.getByTestId("free-delivery-fill").style.width).toBe("100%");
  });
});

describe("Screen 02 Bag page", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders skeleton before hydration on SSR and empty state when bag is empty", () => {
    const ssrHtml = renderToString(
      <StoreProvider>
        <BagPage />
      </StoreProvider>
    );
    expect(ssrHtml).toContain('aria-label="Loading film bag"');
    expect(ssrHtml).toContain('aria-busy="true"');

    render(
      <StoreProvider>
        <BagPage />
      </StoreProvider>
    );

    expect(screen.getByText("Your film bag is empty")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /browse film & gear/i })
    ).toHaveAttribute("href", "/");
  });

  it("renders film-frame lines, updates quantity/delivery, handles image fallback, and merges duplicate variants", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        bag: [
          {
            productId: "halide-amber-400",
            variantId: "halide-amber-iso400",
            quantity: 1,
          },
          {
            productId: "halide-amber-400",
            variantId: "halide-amber-iso200",
            quantity: 1,
          },
        ],
        appliedCouponCode: "KINO200",
      })
    );

    render(
      <StoreProvider>
        <BagPage />
        <ToastRegion />
      </StoreProvider>
    );

    expect(screen.getByText("No. 01 / 36")).toBeInTheDocument();
    expect(screen.getByText("No. 02 / 36")).toBeInTheDocument();
    expect(
      screen.getByText("Free delivery unlocked (above ₹999)")
    ).toBeInTheDocument();
    expect(screen.getByTestId("amount-payable")).toHaveTextContent("₹1,398"); // 1598 - 200
    expect(screen.getByTestId("total-savings-banner")).toHaveTextContent(
      "You're saving ₹502"
    ); // 302 product + 200 coupon

    // Applied coupon module shows code, Remove, and Change link
    expect(screen.getByRole("link", { name: "Change" })).toHaveAttribute(
      "href",
      "/coupons"
    );
    expect(
      screen.getByRole("link", { name: /proceed to checkout/i })
    ).toHaveAttribute("href", "/checkout");

    // Image onError fallback
    const images = screen.getAllByAltText(/35mm color negative 400 ISO/i);
    fireEvent.error(images[0]);
    expect(
      screen.getByTestId("bag-fallback-image-halide-amber-400-halide-amber-iso400")
    ).toBeInTheDocument();

    // Change variant of line 1 (ISO 400) -> ISO 200 merges quantities to 2
    const variantSelects = screen.getAllByLabelText("ISO Stock");
    fireEvent.change(variantSelects[0], {
      target: { value: "halide-amber-iso200" },
    });
    expect(screen.queryByText("No. 02 / 36")).not.toBeInTheDocument();
    expect(
      screen.getByTestId("line-qty-halide-amber-400-halide-amber-iso200")
    ).toHaveTextContent("2");

    // Decrement from 2 -> 1 drops subtotal to ₹799 (auto-removes KINO200 and flips delivery to ₹49)
    fireEvent.click(
      screen.getByRole("button", {
        name: /decrease quantity of amber 400 daylight roll \(iso 200\)/i,
      })
    );
    expect(
      screen.getByText("Add ₹201 more for free delivery")
    ).toBeInTheDocument();
    expect(screen.getByTestId("amount-payable")).toHaveTextContent("₹848"); // 799 + 49
    expect(
      screen.getByRole("link", { name: /apply \/ browse coupons/i })
    ).toHaveAttribute("href", "/coupons");
  });

  it("removes a line and restores the exact line via Undo toast", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        bag: [
          {
            productId: "silvertooth-mono-400",
            variantId: "silvertooth-iso400",
            quantity: 2,
          },
        ],
      })
    );

    render(
      <StoreProvider>
        <BagPage />
        <ToastRegion />
      </StoreProvider>
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /remove mono 400 panchromatic \(iso 400\)/i,
      })
    );

    expect(screen.getByText("Your film bag is empty")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));

    expect(screen.getByText("No. 01 / 36")).toBeInTheDocument();
    expect(
      screen.getByTestId("line-qty-silvertooth-mono-400-silvertooth-iso400")
    ).toHaveTextContent("2");
  });
});
