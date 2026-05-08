import Image from "next/image";
import Link from "next/link";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { RichText } from "@payloadcms/richtext-lexical/react";
import { getPayloadClient } from "../../../../lib/payload.ts";
import type { Category, Media, User } from "../../../../payload-types.ts";

type Params = { slug: string };

async function getPost(slug: string, draft: boolean) {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "blogs",
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    draft,
    overrideAccess: draft,
  });
  return docs[0];
}

export default async function PostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const { isEnabled: draft } = await draftMode();
  const post = await getPost(slug, draft);
  if (!post) notFound();

  const image =
    post.featuredImage && typeof post.featuredImage !== "number"
      ? (post.featuredImage as Media)
      : null;
  const author = post.author && typeof post.author !== "number" ? (post.author as User) : null;
  const cats = post.categories?.filter((c): c is Category => typeof c !== "number") ?? [];

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <p className="mb-4 text-sm text-black/60 dark:text-white/60">
        <Link href="/blogs" className="hover:underline">
          ← All blogs
        </Link>
      </p>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{post.title}</h1>
      <p className="mt-2 text-sm text-black/60 dark:text-white/60">
        {post.publishedAt && (
          <time dateTime={post.publishedAt}>
            {new Date(post.publishedAt).toLocaleDateString(undefined, {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </time>
        )}
        {author?.name && <> · by {author.name}</>}
        {cats.length > 0 && <> · {cats.map((c) => c.title).join(", ")}</>}
      </p>
      {image?.url && image.width && image.height && (
        <Image
          src={image.url}
          alt={image.alt ?? ""}
          width={image.width}
          height={image.height}
          className="mt-6 h-auto w-full rounded"
          priority
        />
      )}
      {post.excerpt && (
        <p className="mt-6 text-lg text-black/80 dark:text-white/80">{post.excerpt}</p>
      )}
      {post.body && (
        <div className="prose dark:prose-invert mt-8 max-w-none">
          <RichText data={post.body} />
        </div>
      )}
    </article>
  );
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const { isEnabled: draft } = await draftMode();
  const post = await getPost(slug, draft);
  if (!post) return {};

  const ogImage =
    post.meta?.image && typeof post.meta.image !== "number" ? (post.meta.image as Media) : null;
  const featured =
    post.featuredImage && typeof post.featuredImage !== "number"
      ? (post.featuredImage as Media)
      : null;
  const image = ogImage ?? featured;

  return {
    title: post.meta?.title ?? post.title,
    description: post.meta?.description ?? post.excerpt ?? undefined,
    openGraph: {
      title: post.meta?.title ?? post.title,
      description: post.meta?.description ?? post.excerpt ?? undefined,
      type: "article",
      publishedTime: post.publishedAt ?? undefined,
      images: image?.url ? [{ url: image.url }] : undefined,
    },
  };
}
