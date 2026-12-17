import { getDiscountPercent } from "@/lib/format";
import type { Product, ProductCategory } from "@/types";

export type CategoryFilter = "All" | ProductCategory;

export type PriceRangeFilter = "all" | "under-1000" | "1000-4999" | "5000-plus";

export type SortOption =
  | "featured"
  | "price-asc"
  | "price-desc"
  | "discount-desc";

export interface CatalogFilterState {
  search: string;
  category: CategoryFilter;
  priceRange: PriceRangeFilter;
  sort: SortOption;
}

export const CATEGORY_OPTIONS: readonly CategoryFilter[] = [
  "All",
  "35mm Film",
  "Cameras",
  "Darkroom & Carry",
] as const;

export const PRICE_RANGE_OPTIONS: readonly {
  value: PriceRangeFilter;
  label: string;
}[] = [
  { value: "all", label: "All Prices" },
  { value: "under-1000", label: "Under ₹1,000" },
  { value: "1000-4999", label: "₹1,000–₹4,999" },
  { value: "5000-plus", label: "₹5,000+" },
] as const;

export const SORT_OPTIONS: readonly {
  value: SortOption;
  label: string;
}[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "discount-desc", label: "Highest Discount" },
] as const;

export const DEFAULT_FILTER_STATE: CatalogFilterState = {
  search: "",
  category: "All",
  priceRange: "all",
  sort: "featured",
};

export function hasActiveFilters(filters: CatalogFilterState): boolean {
  return (
    filters.search.trim().length > 0 ||
    filters.category !== "All" ||
    filters.priceRange !== "all" ||
    filters.sort !== "featured"
  );
}

function matchesPriceRange(price: number, range: PriceRangeFilter): boolean {
  switch (range) {
    case "under-1000":
      return price < 1000;
    case "1000-4999":
      return price >= 1000 && price <= 4999;
    case "5000-plus":
      return price >= 5000;
    case "all":
    default:
      return true;
  }
}

export function filterAndSortProducts(
  products: readonly Product[],
  filters: CatalogFilterState
): Product[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (filters.category !== "All" && product.category !== filters.category) {
      return false;
    }

    if (!matchesPriceRange(product.price, filters.priceRange)) {
      return false;
    }

    if (query.length > 0) {
      const searchable = `${product.name} ${product.brand} ${product.spec}`.toLowerCase();
      if (!searchable.includes(query)) {
        return false;
      }
    }

    return true;
  });

  if (filters.sort === "featured") {
    return filtered;
  }

  return [...filtered].sort((a, b) => {
    switch (filters.sort) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "discount-desc": {
        const discountDiff =
          getDiscountPercent(b.price, b.mrp) -
          getDiscountPercent(a.price, a.mrp);
        if (discountDiff !== 0) {
          return discountDiff;
        }
        return b.mrp - b.price - (a.mrp - a.price);
      }
      default:
        return 0;
    }
  });
}
