import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-2 text-black/70 dark:text-white/70">
        The page you’re looking for doesn’t exist or has moved.
      </p>
      <p className="mt-6">
        <Link href="/" className="underline">
          Go home
        </Link>
      </p>
    </div>
  );
}
