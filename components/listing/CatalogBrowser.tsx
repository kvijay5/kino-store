"use client";

import { useMemo, useState } from "react";
import { ProductGrid } from "@/components/listing/ProductGrid";
import { Toolbar } from "@/components/listing/Toolbar";
import { VariantPicker } from "@/components/listing/VariantPicker";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useStore } from "@/context/StoreContext";
import { PRODUCTS } from "@/data/products";
import {
  DEFAULT_FILTER_STATE,
  filterAndSortProducts,
  type CatalogFilterState,
} from "@/lib/catalog-filter";
import type { Product } from "@/types";

export function CatalogBrowser() {
  const {
    state: { hydrated },
  } = useStore();

  const [filters, setFilters] = useState<CatalogFilterState>(DEFAULT_FILTER_STATE);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(PRODUCTS, filters),
    [filters]
  );

  const handleReset = () => {
    setFilters(DEFAULT_FILTER_STATE);
  };

  return (
    <div className="space-y-6">
      <Toolbar
        filters={filters}
        totalCount={PRODUCTS.length}
        visibleCount={filteredProducts.length}
        onChange={setFilters}
        onReset={handleReset}
      />

      {!hydrated ? (
        <Skeleton count={6} />
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          frameCode="FRAME 00 / NO MATCH"
          title="No stocks match those filters"
          description="Try clearing your search query or switching category and price filters to inspect all 14 cold-stored releases."
          actionLabel="Reset filters"
          onAction={handleReset}
        />
      ) : (
        <ProductGrid
          products={filteredProducts}
          onSelectProduct={setSelectedProduct}
        />
      )}

      <VariantPicker
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
