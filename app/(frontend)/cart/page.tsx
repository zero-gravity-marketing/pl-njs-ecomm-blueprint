"use client";

import Link from "next/link";
import { useCart } from "@payloadcms/plugin-ecommerce/client/react";
import type { Cart, Media, Product, Variant } from "../../../payload-types.ts";

// Blueprint: customize cart layout and item display

function formatUSD(cents: number | null | undefined): string {
  if (cents == null) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export default function CartPage() {
  const { cart: rawCart, isLoading, removeItem, incrementItem, decrementItem, clearCart } =
    useCart();
  // Cast to our generated Cart type (plugin uses a looser internal type)
  const cart = rawCart as Cart | undefined;

  const items = cart?.items ?? [];

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-black/60 dark:text-white/60">Loading cart…</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="mb-4 text-3xl font-semibold tracking-tight">Your Cart</h1>
        <p className="text-black/60 dark:text-white/60">Your cart is empty.</p>
        <Link href="/shop" className="mt-4 inline-block hover:underline">
          ← Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight">Your Cart</h1>

      <ul className="flex flex-col divide-y divide-black/10 dark:divide-white/10">
        {items.map((item) => {
          const product =
            item.product && typeof item.product !== "number"
              ? (item.product as Product)
              : null;

          const variant =
            item.variant && typeof item.variant !== "number"
              ? (item.variant as Variant)
              : null;

          // Line total: prefer variant price, fall back to product price
          const unitPrice = variant?.priceInUSD ?? product?.priceInUSD;
          const lineTotal = unitPrice != null ? unitPrice * item.quantity : null;

          // Blueprint: show product image thumbnail here
          return (
            <li key={item.id} className="flex items-start gap-4 py-4">
              <div className="flex-1">
                <p className="font-medium">{product?.title ?? "Product"}</p>
                {variant?.title && (
                  <p className="text-sm text-black/60 dark:text-white/60">
                    {variant.title}
                  </p>
                )}
                <p className="text-sm">{formatUSD(unitPrice)} each</p>
              </div>

              {/* Quantity controls */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => item.id && decrementItem(item.id)}
                  disabled={item.quantity <= 1}
                  className="flex h-7 w-7 items-center justify-center rounded border border-black/20 text-sm hover:border-black/60 disabled:opacity-30 dark:border-white/20 dark:hover:border-white/60"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-5 text-center text-sm">{item.quantity}</span>
                <button
                  type="button"
                  onClick={() => item.id && incrementItem(item.id)}
                  className="flex h-7 w-7 items-center justify-center rounded border border-black/20 text-sm hover:border-black/60 dark:border-white/20 dark:hover:border-white/60"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              {/* Line total */}
              <p className="w-20 text-right text-sm font-semibold">
                {formatUSD(lineTotal)}
              </p>

              {/* Remove */}
              <button
                type="button"
                onClick={() => item.id && removeItem(item.id)}
                className="ml-2 text-sm text-black/40 hover:text-black dark:text-white/40 dark:hover:text-white"
                aria-label="Remove item"
              >
                ✕
              </button>
            </li>
          );
        })}
      </ul>

      {/* Subtotal */}
      <div className="mt-6 flex items-center justify-between border-t border-black/10 pt-4 dark:border-white/10">
        <span className="font-medium">Subtotal</span>
        {/* Blueprint: cart.subtotal is set by the plugin's beforeChange hook */}
        <span className="font-semibold">{formatUSD(cart?.subtotal)}</span>
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={clearCart}
          className="text-sm text-black/50 hover:underline dark:text-white/50"
        >
          Clear cart
        </button>
        <Link
          href="/checkout"
          className="rounded bg-black px-6 py-3 text-center font-medium text-white transition-opacity hover:opacity-80 dark:bg-white dark:text-black"
        >
          Proceed to Checkout →
        </Link>
      </div>
    </div>
  );
}
