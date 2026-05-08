import { loadStripe } from "@stripe/stripe-js";

// Blueprint: set NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY in .env
export const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!,
);
