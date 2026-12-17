import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FlowRail } from "@/components/layout/FlowRail";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import {
  KinoShellProvider,
  useKinoShell,
  useShutterFlash,
} from "@/components/layout/KinoShellProvider";
import { ThemeWrapper } from "@/components/layout/ThemeWrapper";
import { Ticker } from "@/components/layout/Ticker";
import { ToastRegion } from "@/components/layout/ToastRegion";

let mockPathname = "/";

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));

function ShellActionHarness() {
  const { setBagCount, pushToast } = useKinoShell();
  const { triggerShutterFlash } = useShutterFlash();

  return (
    <div>
      <button type="button" onClick={() => setBagCount(3)}>
        Set Bag 3
      </button>
      <button type="button" onClick={triggerShutterFlash}>
        Flash Shutter
      </button>
      <button
        type="button"
        onClick={() =>
          pushToast({
            title: "Added Portra 400",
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
      "FREE DELIVERY ON ORDERS ABOVE ₹999 · 35MM STOCK FRESH FROM COLD STORAGE"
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

  it("renders Header with KINO wordmark, 44px tap targets, live bag count, and shutter-flash hook", () => {
    vi.useFakeTimers();

    render(
      <KinoShellProvider initialBagCount={1}>
        <Header />
        <ShellActionHarness />
      </KinoShellProvider>
    );

    const homeLink = screen.getByRole("link", { name: /kino home/i });
    const bagLink = screen.getByRole("link", { name: /bag \(1 item\)/i });

    expect(homeLink.className).toContain("min-h-[44px]");
    expect(bagLink.className).toContain("min-h-[44px]");
    expect(bagLink.className).toContain("min-w-[44px]");
    expect(screen.getByTestId("bag-count-badge")).toHaveTextContent("1");

    fireEvent.click(screen.getByRole("button", { name: "Set Bag 3" }));
    expect(screen.getByTestId("bag-count-badge")).toHaveTextContent("3");

    fireEvent.click(screen.getByRole("button", { name: "Flash Shutter" }));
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

  it("renders aria-live polite ToastRegion positioned safely above the footer and supports dismissal", () => {
    render(
      <KinoShellProvider>
        <ToastRegion />
        <ShellActionHarness />
      </KinoShellProvider>
    );

    const region = screen.getByTestId("toast-region");
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region.className).toContain("bottom-[calc(var(--kino-footer-height)+0.75rem)]");

    fireEvent.click(screen.getByRole("button", { name: "Push Toast" }));
    expect(screen.getByText("Added Portra 400")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /dismiss notification: added portra 400/i })
    );
    expect(screen.queryByText("Added Portra 400")).not.toBeInTheDocument();
  });
});
