import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 dark:bg-black">
      <div className="flex max-w-xl flex-col gap-6 px-6 py-24 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
          Next.js + Payload starter
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Edit <code className="font-mono text-sm">app/(frontend)/page.tsx</code> to start
          building. Manage content in the admin panel.
        </p>
        <div>
          <Link
            href="/admin"
            className="inline-flex h-11 items-center justify-center rounded-full bg-foreground px-6 text-sm font-medium text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
          >
            Open admin
          </Link>
        </div>
      </div>
    </main>
  );
}
