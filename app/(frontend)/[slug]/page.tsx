import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { getPayloadClient } from "../../../lib/payload.ts";
import { RenderBlocks } from "../../../components/RenderBlocks.tsx";
import type { Media } from "../../../payload-types.ts";

type Params = { slug: string };

async function getPage(slug: string, draft: boolean) {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "pages",
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    draft,
    overrideAccess: draft,
  });
  return docs[0];
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const { isEnabled: draft } = await draftMode();
  const page = await getPage(slug, draft);
  if (!page) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-semibold tracking-tight sm:text-4xl">{page.title}</h1>
      <RenderBlocks blocks={page.layout} />
    </article>
  );
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const { isEnabled: draft } = await draftMode();
  const page = await getPage(slug, draft);
  if (!page) return {};

  const ogImage =
    page.meta?.image && typeof page.meta.image !== "number" ? (page.meta.image as Media) : null;

  return {
    title: page.meta?.title ?? page.title,
    description: page.meta?.description,
    openGraph: {
      title: page.meta?.title ?? page.title,
      description: page.meta?.description ?? undefined,
      images: ogImage?.url ? [{ url: ogImage.url }] : undefined,
    },
  };
}
