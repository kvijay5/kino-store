import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ShopPage from "@/app/page";
import { Header } from "@/components/layout/Header";
import { ToastRegion } from "@/components/layout/ToastRegion";
import { ProductCard } from "@/components/listing/ProductCard";
import { Sheet } from "@/components/ui/Sheet";
import { StoreProvider } from "@/context/StoreContext";
import { PRODUCTS } from "@/data/products";
import {
  DEFAULT_FILTER_STATE,
  filterAndSortProducts,
  hasActiveFilters,
} from "@/lib/catalog-filter";
import { STORAGE_KEY } from "@/lib/storage";

describe("catalog filtering and sorting", () => {
  it("filters by search across name, brand, and spec, category, and price range", () => {
    expect(hasActiveFilters(DEFAULT_FILTER_STATE)).toBe(false);

    const bySpec = filterAndSortProducts(PRODUCTS, {
      ...DEFAULT_FILTER_STATE,
      search: "ECN-2",
    });
    expect(bySpec.map((p) => p.id)).toEqual(["lumen-tungsten-800"]);

    const byBrand = filterAndSortProducts(PRODUCTS, {
      ...DEFAULT_FILTER_STATE,
      search: "bellows",
    });
    expect(byBrand.every((p) => p.brand === "Bellows & Co.")).toBe(true);

    const under1000 = filterAndSortProducts(PRODUCTS, {
      ...DEFAULT_FILTER_STATE,
      priceRange: "under-1000",
    });
    expect(under1000.every((p) => p.price < 1000)).toBe(true);
    expect(under1000.length).toBeGreaterThanOrEqual(5);

    const highEnd = filterAndSortProducts(PRODUCTS, {
      ...DEFAULT_FILTER_STATE,
      category: "Cameras",
      priceRange: "5000-plus",
      sort: "price-desc",
    });
    expect(highEnd.map((p) => p.price)).toEqual([18999, 11499, 6499]);
  });

  it("sorts by price ascending and highest discount", () => {
    const asc = filterAndSortProducts(PRODUCTS, {
      ...DEFAULT_FILTER_STATE,
      sort: "price-asc",
    });
    for (let i = 1; i < asc.length; i++) {
      expect(asc[i].price).toBeGreaterThanOrEqual(asc[i - 1].price);
    }

    const byDiscount = filterAndSortProducts(PRODUCTS, {
      ...DEFAULT_FILTER_STATE,
      sort: "discount-desc",
    });
    expect(byDiscount[0].id).toBe("emulsion-braided-strap"); // 749 vs 999 = 25%
  });
});

describe("Sheet and ProductCard primitives", () => {
  it("closes native dialog Sheet on Escape key and backdrop click, not inner click", () => {
    const onClose = vi.fn();
    render(
      <Sheet open onClose={onClose} title="Select Film Stock">
        <button type="button">Inner Button</button>
      </Sheet>
    );

    const dialog = screen.getByRole("dialog", { name: /select film stock/i });
    fireEvent.click(screen.getByRole("button", { name: "Inner Button" }));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("renders a tinted darkroom fallback when a product image fails to load", () => {
    const product = PRODUCTS[0];
    render(<ProductCard product={product} onAddClick={() => {}} />);

    const img = screen.getByAltText(product.imageAlt);
    fireEvent.error(img);

    expect(
      screen.getByTestId(`fallback-image-${product.id}`)
    ).toBeInTheDocument();
  });
});

describe("Screen 01 Product Listing integration", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders skeleton on initial SSR before hydration and all 14 products once hydrated", () => {
    const ssrHtml = renderToString(
      <StoreProvider>
        <ShopPage />
      </StoreProvider>
    );
    expect(ssrHtml).toContain('aria-label="Loading catalog"');
    expect(ssrHtml).toContain('aria-busy="true"');

    render(
      <StoreProvider>
        <ShopPage />
      </StoreProvider>
    );
    expect(screen.getByTestId("catalog-count")).toHaveTextContent("14 / 14 FRAMES");
  });

  it("shows EmptyState and resets filters when no products match", () => {
    render(
      <StoreProvider>
        <ShopPage />
      </StoreProvider>
    );

    const searchInput = screen.getByLabelText(/search film \/ camera \/ spec/i);
    fireEvent.change(searchInput, { target: { value: "nonexistent-stock-xyz" } });

    expect(screen.getByText(/no stocks match those filters/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset filters" }));

    expect(screen.getByTestId("catalog-count")).toHaveTextContent("14 / 14 FRAMES");
  });

  it("opens VariantPicker, adds chosen variant to bag, flashes Header, and survives reload", () => {
    vi.useFakeTimers();

    const { unmount } = render(
      <StoreProvider>
        <Header />
        <ShopPage />
        <ToastRegion />
      </StoreProvider>
    );

    fireEvent.click(
      screen.getByRole("button", { name: /add amber 400 daylight roll to bag/i })
    );

    const dialog = screen.getByRole("dialog", { name: /amber 400 daylight roll/i });
    const iso800 = within(dialog).getByRole("button", { name: /iso 800/i });
    fireEvent.click(iso800);

    fireEvent.click(
      within(dialog).getByRole("button", { name: /add to bag · ₹799/i })
    );

    expect(screen.getByTestId("bag-count-badge")).toHaveTextContent("1");
    expect(screen.getByText("Added Amber 400 Daylight Roll")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(25);
    });
    expect(screen.getByRole("link", { name: /bag \(1 item\)/i })).toHaveAttribute(
      "data-shutter-flashing",
      "true"
    );

    act(() => {
      vi.advanceTimersByTime(450);
    });

    const persisted = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? "{}"
    );
    expect(persisted.bag).toEqual([
      {
        productId: "halide-amber-400",
        variantId: "halide-amber-iso800",
        quantity: 1,
      },
    ]);

    // Simulate page reload by unmounting and mounting fresh StoreProvider
    unmount();
    vi.useRealTimers();

    render(
      <StoreProvider>
        <Header />
        <ShopPage />
      </StoreProvider>
    );

    expect(screen.getByTestId("bag-count-badge")).toHaveTextContent("1");
  });
});
