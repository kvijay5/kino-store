"use client";

import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  CATEGORY_OPTIONS,
  hasActiveFilters,
  PRICE_RANGE_OPTIONS,
  SORT_OPTIONS,
  type CatalogFilterState,
  type CategoryFilter,
  type PriceRangeFilter,
  type SortOption,
} from "@/lib/catalog-filter";

export interface ToolbarProps {
  filters: CatalogFilterState;
  totalCount: number;
  visibleCount: number;
  onChange: (next: CatalogFilterState) => void;
  onReset: () => void;
}

export function Toolbar({
  filters,
  totalCount,
  visibleCount,
  onChange,
  onReset,
}: ToolbarProps) {
  const filtersActive = hasActiveFilters(filters);

  const handleCategoryChange = (category: CategoryFilter) => {
    onChange({ ...filters, category });
  };

  return (
    <section
      aria-label="Filter and sort catalog"
      className="border border-kino-border bg-kino-surface p-4 space-y-4"
    >
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-3 items-end">
        <div className="space-y-1.5 min-w-0">
          <label
            htmlFor="catalog-search"
            className="block font-mono text-[10px] uppercase tracking-[0.16em] text-kino-muted"
          >
            SEARCH FILM / CAMERA / SPEC
          </label>
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3 h-4 w-4 text-kino-muted"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="search"
              value={filters.search}
              onChange={(event) =>
                onChange({ ...filters, search: event.target.value })
              }
              placeholder="Search ISO 400, Rangefinder, Halide..."
              className="w-full min-h-[44px] bg-kino-bg border border-kino-border pl-9 pr-11 py-2 font-mono text-xs text-kino-text placeholder:text-kino-muted/70 kino-transition focus:border-kino-text"
            />
            {filters.search.length > 0 ? (
              <button
                type="button"
                onClick={() => onChange({ ...filters, search: "" })}
                aria-label="Clear search query"
                className="absolute right-0 min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-kino-muted hover:text-kino-text kino-transition"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="catalog-price-filter"
            className="block font-mono text-[10px] uppercase tracking-[0.16em] text-kino-muted"
          >
            PRICE RANGE
          </label>
          <select
            id="catalog-price-filter"
            value={filters.priceRange}
            onChange={(event) =>
              onChange({
                ...filters,
                priceRange: event.target.value as PriceRangeFilter,
              })
            }
            className="w-full md:w-44 min-h-[44px] bg-kino-bg border border-kino-border px-3 py-2 font-mono text-xs text-kino-text kino-transition focus:border-kino-text"
          >
            {PRICE_RANGE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="catalog-sort"
            className="block font-mono text-[10px] uppercase tracking-[0.16em] text-kino-muted"
          >
            SORT BY
          </label>
          <select
            id="catalog-sort"
            value={filters.sort}
            onChange={(event) =>
              onChange({
                ...filters,
                sort: event.target.value as SortOption,
              })
            }
            className="w-full md:w-48 min-h-[44px] bg-kino-bg border border-kino-border px-3 py-2 font-mono text-xs text-kino-text kino-transition focus:border-kino-text"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-kino-border">
        <div
          role="group"
          aria-label="Category filter"
          className="flex flex-wrap items-center gap-2 pt-2"
        >
          {CATEGORY_OPTIONS.map((category) => {
            const isSelected = filters.category === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleCategoryChange(category)}
                className={[
                  "min-h-[44px] min-w-[44px] px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.1em] border kino-transition cursor-pointer",
                  isSelected
                    ? "kino-on-safelight border-transparent font-semibold"
                    : "bg-kino-bg text-kino-muted border-kino-border hover:border-kino-text hover:text-kino-text",
                ].join(" ")}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <span
            data-testid="catalog-count"
            className="font-mono text-[11px] uppercase tracking-[0.14em] text-kino-muted tabular-nums"
          >
            {String(visibleCount).padStart(2, "0")} /{" "}
            {String(totalCount).padStart(2, "0")} FRAMES
          </span>

          {filtersActive ? (
            <Button variant="ghost" size="sm" onClick={onReset}>
              Clear filters
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
