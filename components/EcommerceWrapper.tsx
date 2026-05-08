"use client";

import { EcommerceProvider } from "@payloadcms/plugin-ecommerce/client/react";
import { stripeAdapterClient } from "@payloadcms/plugin-ecommerce/payments/stripe";

// Blueprint: customize slugs, currencies, and payment methods here.
// This wrapper exists because EcommerceProvider is a client component and
// cannot be used directly in a server layout.
export function EcommerceWrapper({ children }: { children: React.ReactNode }) {
  return (
    <EcommerceProvider
      addressesSlug="addresses"
      cartsSlug="carts"
      customersSlug="users"
      enableVariants
      currenciesConfig={{
        defaultCurrency: "USD",
        supportedCurrencies: [
          { code: "USD", decimals: 2, label: "US Dollar", symbol: "$" },
        ],
      }}
      paymentMethods={[
        stripeAdapterClient({
          // Blueprint: set NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY in .env
          publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "",
        }),
      ]}
    >
      {children}
    </EcommerceProvider>
  );
}
