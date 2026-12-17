import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FlowRail } from "@/components/layout/FlowRail";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ThemeWrapper } from "@/components/layout/ThemeWrapper";
import { Ticker } from "@/components/layout/Ticker";
import { ToastRegion } from "@/components/layout/ToastRegion";
import { StoreProvider, useStore } from "@/context/StoreContext";

let mockPathname = "/";

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));

function ShellActionHarness() {
  const { addToBag, pushToast } = useStore();

  return (
    <div>
      <button
        type="button"
        onClick={() => addToBag("halide-amber-400", "halide-amber-iso400", 2)}
      >
        Add Film Roll
      </button>
      <button
        type="button"
        onClick={() =>
          pushToast({
            title: "Added Amber 400",
            description: "1 roll moved into your darkroom bag",
          })
        }
      >
        Push Toast
      </button>
    </div>
  );
}

describe("KINO persistent layout shell", () => {
  beforeEach(() => {
    mockPathname = "/";
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
  });

  it("applies darkroom theme on /, /bag, /coupons and paper theme on /checkout, /success", () => {
    const { container, rerender } = render(
      <ThemeWrapper>
        <div>Content</div>
      </ThemeWrapper>
    );

    expect(container.firstElementChild).toHaveAttribute("data-theme", "darkroom");
    expect(document.documentElement).toHaveAttribute("data-theme", "darkroom");

    mockPathname = "/checkout";
    rerender(
      <ThemeWrapper>
        <div>Content</div>
      </ThemeWrapper>
    );
    expect(container.firstElementChild).toHaveAttribute("data-theme", "paper");
    expect(document.documentElement).toHaveAttribute("data-theme", "paper");

    mockPathname = "/success";
    rerender(
      <ThemeWrapper>
        <div>Content</div>
      </ThemeWrapper>
    );
    expect(container.firstElementChild).toHaveAttribute("data-theme", "paper");

    mockPathname = "/coupons";
    rerender(
      <ThemeWrapper>
        <div>Content</div>
      </ThemeWrapper>
    );
    expect(container.firstElementChild).toHaveAttribute("data-theme", "darkroom");
  });

  it("renders Ticker with exact free-shipping copy and aria-hidden clones", () => {
    render(<Ticker />);

    const matches = screen.getAllByText(
      "FREE DELIVERY ABOVE ₹999 · 35MM FILM & ANALOG CAMERAS · SHIPPED FROM JAIPUR"
    );
    const accessibleItems = matches.filter(
      (node) => node.getAttribute("aria-hidden") !== "true"
    );
    const cloneItems = matches.filter(
      (node) => node.getAttribute("aria-hidden") === "true"
    );

    expect(accessibleItems).toHaveLength(1);
    expect(cloneItems.length).toBeGreaterThan(0);
  });

  it("renders Header connected to StoreContext bag count and shutterFlashTick", () => {
    vi.useFakeTimers();

    render(
      <StoreProvider
        initialState={{
          hydrated: true,
          bag: [
            {
              productId: "halide-amber-400",
              variantId: "halide-amber-iso400",
              quantity: 1,
            },
          ],
        }}
      >
        <Header />
        <ShellActionHarness />
      </StoreProvider>
    );

    const homeLink = screen.getByRole("link", { name: /kino home/i });
    const bagLink = screen.getByRole("link", { name: /bag \(1 item\)/i });

    expect(homeLink.className).toContain("min-h-[44px]");
    expect(bagLink.className).toContain("min-h-[44px]");
    expect(bagLink.className).toContain("min-w-[44px]");
    expect(screen.getByTestId("bag-count-badge")).toHaveTextContent("1");

    fireEvent.click(screen.getByRole("button", { name: "Add Film Roll" }));
    expect(screen.getByTestId("bag-count-badge")).toHaveTextContent("3");

    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(bagLink).toHaveAttribute("data-shutter-flashing", "true");
    expect(bagLink.className).toContain("kino-shutter-flash");

    act(() => {
      vi.advanceTimersByTime(450);
    });
    expect(bagLink).toHaveAttribute("data-shutter-flashing", "false");

    vi.useRealTimers();
  });

  it("renders FlowRail highlighting the active step for the current route", () => {
    mockPathname = "/coupons";
    render(<FlowRail />);

    const nav = screen.getByRole("navigation", { name: /order progress/i });
    expect(nav).toBeInTheDocument();

    const offersLink = screen.getByRole("link", { name: /03\s*offers/i });
    expect(offersLink).toHaveAttribute("aria-current", "step");

    const shopLink = screen.getByRole("link", { name: /01\s*shop/i });
    expect(shopLink).not.toHaveAttribute("aria-current");
  });

  it("renders fixed Footer with exact credit and KINO · 35MM mark", () => {
    render(<Footer />);

    const footer = screen.getByRole("contentinfo");
    expect(footer.className).toContain("fixed");
    expect(footer.className).toContain("bottom-0");
    expect(footer).toHaveTextContent("Made with ❤️ by Kruti Vijay");
    expect(screen.getByText("KINO · 35MM")).toBeInTheDocument();
  });

  it("renders aria-live polite ToastRegion connected to StoreContext and supports dismissal", () => {
    render(
      <StoreProvider initialState={{ hydrated: true }}>
        <ToastRegion />
        <ShellActionHarness />
      </StoreProvider>
    );

    const region = screen.getByTestId("toast-region");
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region.className).toContain("bottom-[calc(var(--kino-footer-height)+0.75rem)]");

    fireEvent.click(screen.getByRole("button", { name: "Push Toast" }));
    expect(screen.getByText("Added Amber 400")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /dismiss notification: added amber 400/i })
    );
    expect(screen.queryByText("Added Amber 400")).not.toBeInTheDocument();
  });
});
