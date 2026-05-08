import Image from "next/image";
import Link from "next/link";
import { getPayloadClient } from "../../../lib/payload.ts";
import type { Category, Media } from "../../../payload-types.ts";

export const metadata = {
  title: "Blogs",
};

const POSTS_PER_PAGE = 10;

export default async function BlogsIndex({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Number.parseInt(pageParam ?? "1", 10) || 1;

  const payload = await getPayloadClient();
  const { docs, totalPages, hasNextPage, hasPrevPage } = await payload.find({
    collection: "blogs",
    where: { _status: { equals: "published" } },
    sort: "-publishedAt",
    page,
    limit: POSTS_PER_PAGE,
    depth: 1,
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight sm:text-4xl">Blogs</h1>

      {docs.length === 0 ? (
        <p className="text-black/60 dark:text-white/60">No blogs yet.</p>
      ) : (
        <ul className="flex flex-col gap-8">
          {docs.map((post) => {
            const image =
              post.featuredImage && typeof post.featuredImage !== "number"
                ? (post.featuredImage as Media)
                : null;
            const cats = post.categories?.filter((c): c is Category => typeof c !== "number") ?? [];
            return (
              <li
                key={post.id}
                className="flex flex-col gap-4 border-b border-black/10 pb-8 last:border-0 dark:border-white/10"
              >
                {image?.url && image.width && image.height && (
                  <Link href={`/blogs/${post.slug}`}>
                    <Image
                      src={image.url}
                      alt={image.alt ?? ""}
                      width={image.width}
                      height={image.height}
                      className="h-auto w-full rounded"
                    />
                  </Link>
                )}
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight">
                    <Link href={`/blogs/${post.slug}`} className="hover:underline">
                      {post.title}
                    </Link>
                  </h2>
                  <PostMeta publishedAt={post.publishedAt} categories={cats} />
                  {post.excerpt && (
                    <p className="mt-2 text-black/70 dark:text-white/70">{post.excerpt}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {totalPages > 1 && (
        <nav className="mt-10 flex items-center justify-between text-sm">
          {hasPrevPage ? (
            <Link href={`/blogs?page=${page - 1}`} className="hover:underline">
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-black/60 dark:text-white/60">
            Page {page} of {totalPages}
          </span>
          {hasNextPage ? (
            <Link href={`/blogs?page=${page + 1}`} className="hover:underline">
              Next →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}

function PostMeta({
  publishedAt,
  categories,
}: {
  publishedAt: string | null | undefined;
  categories: Category[];
}) {
  if (!publishedAt && categories.length === 0) return null;
  return (
    <p className="mt-1 text-sm text-black/60 dark:text-white/60">
      {publishedAt && (
        <time dateTime={publishedAt}>
          {new Date(publishedAt).toLocaleDateString(undefined, {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </time>
      )}
      {publishedAt && categories.length > 0 && " · "}
      {categories.map((c) => c.title).join(", ")}
    </p>
  );
}
