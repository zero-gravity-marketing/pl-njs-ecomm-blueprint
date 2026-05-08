import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from "payload";

// next/cache is dynamically imported so:
//   1. `payload generate:types --disable-transpile` (raw Node ESM) doesn't fail at config load.
//   2. CLI scripts (`npm run seed`) outside the Next runtime no-op safely.
async function tryNextCache() {
  try {
    return await import("next/cache");
  } catch {
    return null;
  }
}

export const revalidatePageHook: CollectionAfterChangeHook = async ({ doc, previousDoc }) => {
  const cache = await tryNextCache();
  if (!cache) return doc;
  const slug = (doc as { slug?: string }).slug;
  const prevSlug = (previousDoc as { slug?: string } | undefined)?.slug;
  if (slug) cache.revalidatePath(`/${slug}`);
  if (prevSlug && prevSlug !== slug) cache.revalidatePath(`/${prevSlug}`);
  cache.revalidatePath("/sitemap.xml");
  return doc;
};

export const revalidatePageDeleteHook: CollectionAfterDeleteHook = async ({ doc }) => {
  const cache = await tryNextCache();
  if (!cache) return doc;
  const slug = (doc as { slug?: string }).slug;
  if (slug) cache.revalidatePath(`/${slug}`);
  cache.revalidatePath("/sitemap.xml");
  return doc;
};

export const revalidatePostHook: CollectionAfterChangeHook = async ({ doc, previousDoc }) => {
  const cache = await tryNextCache();
  if (!cache) return doc;
  const slug = (doc as { slug?: string }).slug;
  const prevSlug = (previousDoc as { slug?: string } | undefined)?.slug;
  if (slug) cache.revalidatePath(`/blogs/${slug}`);
  if (prevSlug && prevSlug !== slug) cache.revalidatePath(`/blogs/${prevSlug}`);
  cache.revalidatePath("/blogs");
  cache.revalidatePath("/feed.xml");
  cache.revalidatePath("/sitemap.xml");
  return doc;
};

export const revalidatePostDeleteHook: CollectionAfterDeleteHook = async ({ doc }) => {
  const cache = await tryNextCache();
  if (!cache) return doc;
  const slug = (doc as { slug?: string }).slug;
  if (slug) cache.revalidatePath(`/blogs/${slug}`);
  cache.revalidatePath("/blogs");
  cache.revalidatePath("/feed.xml");
  cache.revalidatePath("/sitemap.xml");
  return doc;
};

export const revalidateLayoutHook: GlobalAfterChangeHook = async ({ doc }) => {
  const cache = await tryNextCache();
  if (!cache) return doc;
  cache.revalidatePath("/", "layout");
  return doc;
};

export const revalidateHomeHook: GlobalAfterChangeHook = async ({ doc }) => {
  const cache = await tryNextCache();
  if (!cache) return doc;
  cache.revalidatePath("/");
  return doc;
};
