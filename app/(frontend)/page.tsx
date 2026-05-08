import Image from "next/image";
import Link from "next/link";
import { RichText } from "@payloadcms/richtext-lexical/react";
import { getPayloadClient } from "../../lib/payload.ts";
import type { Media } from "../../payload-types.ts";

export default async function Home() {
  const payload = await getPayloadClient();
  const homepage = await payload.findGlobal({ slug: "homepage", depth: 1 });

  const heroImage = homepage.hero?.image as Media | null | undefined;

  return (
    <div className="mx-auto max-w-3xl px-4">
      <section className="py-12 text-center">
        {heroImage?.url && heroImage.width && heroImage.height && (
          <Image
            src={heroImage.url}
            alt={heroImage.alt ?? ""}
            width={heroImage.width}
            height={heroImage.height}
            className="mx-auto mb-6 h-auto w-full max-w-full"
            priority
          />
        )}
        {homepage.hero?.heading && (
          <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
            {homepage.hero.heading}
          </h1>
        )}
        {homepage.hero?.subheading && (
          <p className="mt-3 text-lg text-black/70 dark:text-white/70">
            {homepage.hero.subheading}
          </p>
        )}
        {homepage.hero?.ctaLabel && homepage.hero?.ctaLink && (
          <p className="mt-6">
            <Link
              href={homepage.hero.ctaLink}
              className="inline-block rounded bg-black px-5 py-2 text-sm text-white dark:bg-white dark:text-black"
            >
              {homepage.hero.ctaLabel}
            </Link>
          </p>
        )}
      </section>

      {homepage.intro && (
        <section className="prose dark:prose-invert max-w-none py-8">
          <RichText data={homepage.intro} />
        </section>
      )}
    </div>
  );
}

export async function generateMetadata() {
  const payload = await getPayloadClient();
  const homepage = await payload.findGlobal({ slug: "homepage", depth: 0 });
  const ogImage =
    homepage.meta?.image && typeof homepage.meta.image !== "number"
      ? (homepage.meta.image as Media)
      : null;
  return {
    title: homepage.meta?.title,
    description: homepage.meta?.description,
    openGraph: {
      title: homepage.meta?.title ?? undefined,
      description: homepage.meta?.description ?? undefined,
      images: ogImage?.url ? [{ url: ogImage.url }] : undefined,
    },
  };
}
