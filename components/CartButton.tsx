"use client";

import Link from "next/link";
import { useCart } from "@payloadcms/plugin-ecommerce/client/react";
import type { Cart } from "../payload-types.ts";

// Blueprint: customize cart icon and badge style

export function CartButton() {
  const { cart: rawCart, isLoading } = useCart();
  // Cast to our generated Cart type (plugin uses a looser internal type)
  const cart = rawCart as Cart | undefined;

  const itemCount =
    cart?.items?.reduce((sum, item) => sum + (item.quantity ?? 0), 0) ?? 0;

  return (
    <Link
      href="/cart"
      className="relative flex items-center gap-1 rounded p-1 hover:opacity-70"
      aria-label={`Cart (${itemCount} items)`}
    >
      {/* Shopping bag icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>

      {/* Badge — hidden when empty or loading */}
      {!isLoading && itemCount > 0 && (
        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-black text-[10px] font-bold text-white dark:bg-white dark:text-black">
          {itemCount > 9 ? "9+" : itemCount}
        </span>
      )}
    </Link>
  );
}
