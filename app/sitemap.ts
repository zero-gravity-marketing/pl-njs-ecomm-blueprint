import type { MetadataRoute } from "next";
import { getPayloadClient } from "../lib/payload.ts";
import { siteConfig } from "../lib/site.ts";

// Querying the DB at build time would fail before first boot. Render at request time.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayloadClient();

  const [pagesRes, postsRes] = await Promise.all([
    payload.find({
      collection: "pages",
      limit: 1000,
      depth: 0,
      where: { _status: { equals: "published" } },
    }),
    payload.find({
      collection: "blogs",
      limit: 1000,
      depth: 0,
      where: { _status: { equals: "published" } },
    }),
  ]);

  const pages: MetadataRoute.Sitemap = pagesRes.docs
    .filter((p): p is typeof p & { slug: string } => Boolean(p.slug))
    .map((p) => ({
      url: `${siteConfig.url}/${p.slug}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
    }));

  const posts: MetadataRoute.Sitemap = postsRes.docs
    .filter((p): p is typeof p & { slug: string } => Boolean(p.slug))
    .map((p) => ({
      url: `${siteConfig.url}/blogs/${p.slug}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
    }));

  return [
    { url: siteConfig.url, lastModified: new Date() },
    { url: `${siteConfig.url}/blogs`, lastModified: new Date() },
    ...pages,
    ...posts,
  ];
}
