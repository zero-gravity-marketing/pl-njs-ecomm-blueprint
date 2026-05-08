export default function Loading() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="h-8 w-2/3 animate-pulse rounded bg-black/10 dark:bg-white/10" />
      <div className="mt-4 h-4 w-full animate-pulse rounded bg-black/10 dark:bg-white/10" />
      <div className="mt-2 h-4 w-5/6 animate-pulse rounded bg-black/10 dark:bg-white/10" />
    </div>
  );
}
