"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useCart, usePayments } from "@payloadcms/plugin-ecommerce/client/react";
import { stripePromise } from "../../../lib/stripe.ts";
import type { Cart } from "../../../payload-types.ts";

// Blueprint: add address collection, login UX, order summary, etc.

// Return type from initiatePayment when using the Stripe adapter
type InitiatePaymentResult = {
  clientSecret: string;
  paymentIntentID: string;
  message: string;
};

// ── Inner form rendered inside <Elements> ─────────────────────────────────────
function StripePaymentForm({ onSuccess }: { onSuccess: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const { confirmOrder, isLoading } = usePayments();
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setPaying(true);
    setError(null);

    // Confirm payment with Stripe
    const { error: stripeError } = await stripe.confirmPayment({
      elements,
      // Blueprint: set return_url to your hosted domain for redirect-based flows
      confirmParams: { return_url: `${window.location.origin}/checkout/success` },
      redirect: "if_required",
    });

    if (stripeError) {
      setError(stripeError.message ?? "Payment failed. Please try again.");
      setPaying(false);
      return;
    }

    // Notify the plugin that the order is confirmed
    // Blueprint: pass additionalData if your backend needs extra context
    await confirmOrder("stripe");
    onSuccess();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <PaymentElement />
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      <button
        type="submit"
        disabled={!stripe || paying || isLoading}
        className="rounded bg-black px-6 py-3 font-medium text-white transition-opacity hover:opacity-80 disabled:opacity-40 dark:bg-white dark:text-black"
      >
        {paying ? "Processing…" : "Pay Now"}
      </button>
    </form>
  );
}

// ── Main checkout page ────────────────────────────────────────────────────────
export default function CheckoutPage() {
  const router = useRouter();
  const { cart: rawCart, isLoading: cartLoading } = useCart();
  const cart = rawCart as Cart | undefined;
  const { initiatePayment, isLoading: paymentLoading } = usePayments();

  const [email, setEmail] = useState("");
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const items = cart?.items ?? [];

  if (cartLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-black/60 dark:text-white/60">Loading…</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="mb-4 text-3xl font-semibold">Checkout</h1>
        <p className="text-black/60 dark:text-white/60">
          Your cart is empty.{" "}
          <a href="/shop" className="underline">
            Go shopping
          </a>
          .
        </p>
      </div>
    );
  }

  async function handleInitiatePayment() {
    if (!email) return;
    setError(null);
    try {
      // Blueprint: add additionalData for shipping address, coupon codes, etc.
      const result = (await initiatePayment("stripe", {
        additionalData: { customerEmail: email },
      })) as InitiatePaymentResult;
      setClientSecret(result.clientSecret);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to initiate payment.");
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight">Checkout</h1>

      {!clientSecret ? (
        // Step 1: collect email
        <div className="flex flex-col gap-4">
          <p className="text-sm text-black/60 dark:text-white/60">
            {/* Blueprint: add login check and skip email input for logged-in users */}
            Enter your email to continue as a guest.
          </p>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              className="rounded border border-black/20 bg-transparent px-3 py-2 outline-none focus:border-black dark:border-white/20 dark:focus:border-white"
            />
          </label>
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          <button
            type="button"
            onClick={handleInitiatePayment}
            disabled={!email || paymentLoading}
            className="self-start rounded bg-black px-6 py-3 font-medium text-white transition-opacity hover:opacity-80 disabled:opacity-40 dark:bg-white dark:text-black"
          >
            {paymentLoading ? "Starting…" : "Continue to Payment"}
          </button>
        </div>
      ) : (
        // Step 2: Stripe payment form
        <Elements
          stripe={stripePromise}
          options={{
            clientSecret,
            // Blueprint: customize Stripe Elements appearance
            appearance: { theme: "stripe" },
          }}
        >
          <StripePaymentForm onSuccess={() => router.push("/checkout/success")} />
        </Elements>
      )}
    </div>
  );
}
