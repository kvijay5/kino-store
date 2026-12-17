import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { ToastRegion } from "@/components/layout/ToastRegion";
import { StoreProvider, useStore } from "@/context/StoreContext";
import { STORAGE_KEY } from "@/lib/storage";

function StoreTestHarness() {
  const {
    state,
    totals,
    addToBag,
    updateQuantity,
    changeVariant,
    removeFromBag,
    applyCoupon,
    placeOrder,
  } = useStore();

  return (
    <div>
      <div data-testid="hydrated">{String(state.hydrated)}</div>
      <div data-testid="flash-tick">{state.shutterFlashTick}</div>
      <div data-testid="bag-json">{JSON.stringify(state.bag)}</div>
      <div data-testid="coupon-code">{state.appliedCouponCode ?? "NONE"}</div>
      <div data-testid="subtotal">{totals.subtotal}</div>

      <button
        type="button"
        onClick={() => addToBag("halide-amber-400", "halide-amber-iso400", 1)}
      >
        Add Amber 400
      </button>
      <button
        type="button"
        onClick={() => addToBag("halide-amber-400", "halide-amber-iso200", 1)}
      >
        Add Amber 200
      </button>
      <button
        type="button"
        onClick={() =>
          changeVariant(
            "halide-amber-400",
            "halide-amber-iso400",
            "halide-amber-iso200"
          )
        }
      >
        Merge Variant To 200
      </button>
      <button type="button" onClick={() => applyCoupon("KINO200")}>
        Apply KINO200
      </button>
      <button
        type="button"
        onClick={() =>
          updateQuantity("halide-amber-400", "halide-amber-iso200", 1)
        }
      >
        Drop Variant 200 Qty To 1
      </button>
      <button
        type="button"
        onClick={() =>
          removeFromBag("halide-amber-400", "halide-amber-iso200")
        }
      >
        Remove Variant 200
      </button>
      <button
        type="button"
        onClick={() =>
          placeOrder({
            paymentMethod: "card",
            paymentDetail: "Card ending in 1111",
          })
        }
      >
        Place Card Order
      </button>
    </div>
  );
}

describe("StoreContext", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("hydrates from localStorage kino:v1:state and syncs across tabs via storage event", () => {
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
        appliedCouponCode: "KINO200",
      })
    );

    render(
      <StoreProvider>
        <StoreTestHarness />
      </StoreProvider>
    );

    expect(screen.getByTestId("hydrated")).toHaveTextContent("true");
    expect(screen.getByTestId("subtotal")).toHaveTextContent("1598");
    expect(screen.getByTestId("coupon-code")).toHaveTextContent("KINO200");

    // Cross-tab storage update
    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: STORAGE_KEY,
          newValue: JSON.stringify({
            bag: [
              {
                productId: "silvertooth-mono-400",
                variantId: "silvertooth-iso400",
                quantity: 1,
              },
            ],
            appliedCouponCode: null,
          }),
        })
      );
    });

    expect(screen.getByTestId("subtotal")).toHaveTextContent("649");
    expect(screen.getByTestId("coupon-code")).toHaveTextContent("NONE");
  });

  it("merges quantities when changing to an existing variant and increments shutterFlashTick on add", () => {
    render(
      <StoreProvider>
        <StoreTestHarness />
        <ToastRegion />
      </StoreProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Add Amber 400" }));
    fireEvent.click(screen.getByRole("button", { name: "Add Amber 200" }));
    expect(screen.getByTestId("flash-tick")).toHaveTextContent("2");
    expect(screen.getByTestId("subtotal")).toHaveTextContent("1598");

    fireEvent.click(
      screen.getByRole("button", { name: "Merge Variant To 200" })
    );

    expect(JSON.parse(screen.getByTestId("bag-json").textContent ?? "[]")).toEqual([
      {
        productId: "halide-amber-400",
        variantId: "halide-amber-iso200",
        quantity: 2,
      },
    ]);
  });

  it("auto-removes applied coupon with explanation toast when bag subtotal drops below minOrder", () => {
    render(
      <StoreProvider>
        <StoreTestHarness />
        <ToastRegion />
      </StoreProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Add Amber 200" }));
    fireEvent.click(screen.getByRole("button", { name: "Add Amber 200" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply KINO200" }));
    expect(screen.getByTestId("coupon-code")).toHaveTextContent("KINO200");

    // Drop qty from 2 (₹1,598) to 1 (₹799 < ₹1,200 minOrder)
    fireEvent.click(
      screen.getByRole("button", { name: "Drop Variant 200 Qty To 1" })
    );

    expect(screen.getByTestId("coupon-code")).toHaveTextContent("NONE");
    expect(screen.getByText("KINO200 removed")).toBeInTheDocument();
  });

  it("fires an Undo toast on item removal that restores the exact line and never persists card details", () => {
    render(
      <StoreProvider>
        <StoreTestHarness />
        <ToastRegion />
      </StoreProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Add Amber 200" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove Variant 200" }));

    expect(screen.getByTestId("subtotal")).toHaveTextContent("0");
    const undoBtn = screen.getByRole("button", { name: "Undo" });
    fireEvent.click(undoBtn);

    expect(screen.getByTestId("subtotal")).toHaveTextContent("799");
    expect(JSON.parse(screen.getByTestId("bag-json").textContent ?? "[]")).toEqual([
      {
        productId: "halide-amber-400",
        variantId: "halide-amber-iso200",
        quantity: 1,
      },
    ]);

    fireEvent.click(screen.getByRole("button", { name: "Place Card Order" }));
    const savedRaw = window.localStorage.getItem(STORAGE_KEY) ?? "";
    expect(savedRaw).toContain("Card ending in 1111");
    expect(savedRaw).not.toContain("cvv");
    expect(savedRaw).not.toContain("4111");
  });
});
