"use client";

import { useState } from "react";
import { useCart } from "@payloadcms/plugin-ecommerce/client/react";
import type { Product, Variant, VariantOption, VariantType } from "../../../../payload-types.ts";

// Blueprint: customize variant UI (e.g., color swatches instead of buttons)

// Override joined types so TypeScript knows docs are already populated
type VariantTypePopulated = Omit<VariantType, "options"> & {
  options?: { docs?: VariantOption[]; hasNextPage?: boolean; totalDocs?: number };
};

type VariantPopulated = Omit<Variant, "options"> & {
  options: VariantOption[];
};

interface Props {
  product: Omit<Product, "variantTypes" | "variants"> & {
    variantTypes?: (number | VariantTypePopulated)[] | null;
    variants?: { docs?: (number | VariantPopulated)[] };
  };
}

function formatUSD(cents: number | null | undefined): string {
  if (cents == null) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export function ProductActions({ product }: Props) {
  const { addItem, isLoading } = useCart();

  // Map of variantTypeId → selected variantOptionId
  const [selectedOptions, setSelectedOptions] = useState<Record<number, number>>({});
  const [added, setAdded] = useState(false);

  const variantTypes = (product.variantTypes ?? []).filter(
    (vt): vt is VariantTypePopulated => typeof vt !== "number",
  );

  const variants = (product.variants?.docs ?? []).filter(
    (v): v is VariantPopulated => typeof v !== "number",
  );

  // Find the variant whose options exactly match the current selection
  const selectedVariant = variants.find((variant) => {
    const optionIds = variant.options.map((o) => o.id);
    return (
      optionIds.length === Object.keys(selectedOptions).length &&
      optionIds.every((id) => Object.values(selectedOptions).includes(id))
    );
  });

  const allTypesSelected =
    variantTypes.length === 0 ||
    variantTypes.every((vt) => selectedOptions[vt.id] !== undefined);

  const effectivePrice = selectedVariant?.priceInUSD ?? product.priceInUSD;

  async function handleAddToCart() {
    if (!allTypesSelected) return;
    await addItem(
      {
        product: product.id,
        // Blueprint: pass undefined if no variant selected (no-variant products)
        variant: selectedVariant?.id,
      },
      1,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Price */}
      <p className="text-2xl font-semibold">{formatUSD(effectivePrice)}</p>

      {/* Variant selectors */}
      {variantTypes.map((vt) => {
        const options = vt.options?.docs ?? [];
        return (
          <div key={vt.id} className="flex flex-col gap-2">
            <span className="text-sm font-medium">{vt.label}</span>
            <div className="flex flex-wrap gap-2">
              {options.map((option) => {
                const isSelected = selectedOptions[vt.id] === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() =>
                      setSelectedOptions((prev) => ({ ...prev, [vt.id]: option.id }))
                    }
                    className={`rounded border px-3 py-1.5 text-sm transition-colors ${
                      isSelected
                        ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                        : "border-black/20 hover:border-black/60 dark:border-white/20 dark:hover:border-white/60"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Variant not found warning */}
      {allTypesSelected && variantTypes.length > 0 && !selectedVariant && (
        <p className="text-sm text-red-600 dark:text-red-400">
          This combination is unavailable.
        </p>
      )}

      {/* Add to cart */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={isLoading || !allTypesSelected || (variantTypes.length > 0 && !selectedVariant)}
        className="rounded bg-black px-6 py-3 font-medium text-white transition-opacity hover:opacity-80 disabled:opacity-40 dark:bg-white dark:text-black"
      >
        {/* Blueprint: customize button states */}
        {isLoading ? "Adding…" : added ? "Added ✓" : "Add to Cart"}
      </button>
    </div>
  );
}
