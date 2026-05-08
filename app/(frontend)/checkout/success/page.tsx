import Link from "next/link";

export const metadata = { title: "Order Confirmed" };

// Blueprint: customize the success page — add order summary, tracking info, etc.
export default function CheckoutSuccessPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center">
      {/* Success icon */}
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-green-600 dark:text-green-400"
          aria-hidden="true"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>

      <h1 className="mb-3 text-3xl font-semibold tracking-tight">
        Order Confirmed!
      </h1>
      <p className="mb-8 text-black/60 dark:text-white/60">
        Thank you for your purchase. You'll receive a confirmation email shortly.
      </p>

      <Link
        href="/shop"
        className="rounded bg-black px-6 py-3 font-medium text-white transition-opacity hover:opacity-80 dark:bg-white dark:text-black"
      >
        Continue Shopping
      </Link>
    </div>
  );
}
