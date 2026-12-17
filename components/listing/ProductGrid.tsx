import { ProductCard } from "@/components/listing/ProductCard";
import type { Product } from "@/types";

export interface ProductGridProps {
  products: readonly Product[];
  onSelectProduct: (product: Product) => void;
}

export function ProductGrid({ products, onSelectProduct }: ProductGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          priority={index < 3}
          onAddClick={onSelectProduct}
        />
      ))}
    </div>
  );
}
