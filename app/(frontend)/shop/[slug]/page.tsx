import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText } from "@payloadcms/richtext-lexical/react";
import { getPayloadClient } from "../../../../lib/payload.ts";
import type { Media, Product, Variant, VariantOption, VariantType } from "../../../../payload-types.ts";
import { ProductActions } from "./ProductActions.tsx";

// Types that match ProductActions' expected props (populated relations)
type VariantTypePopulated = Omit<VariantType, "options"> & {
  options?: { docs?: VariantOption[]; hasNextPage?: boolean; totalDocs?: number };
};
type VariantPopulated = Omit<Variant, "options"> & { options: VariantOption[] };
type ProductForActions = Omit<Product, "variantTypes" | "variants"> & {
  variantTypes?: (number | VariantTypePopulated)[] | null;
  variants?: { docs?: (number | VariantPopulated)[] };
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "products",
    where: { slug: { equals: slug }, _status: { equals: "published" } },
    limit: 1,
    depth: 0,
  });
  const product = docs[0];
  if (!product) return {};
  return {
    title: product.title,
    description: product.excerpt ?? undefined,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const payload = await getPayloadClient();

  const { docs } = await payload.find({
    collection: "products",
    where: { slug: { equals: slug }, _status: { equals: "published" } },
    depth: 2, // populate featuredImage, images, variantTypes, variants.options
    limit: 1,
  });

  const product = docs[0];
  if (!product) notFound();

  const featuredImage =
    product.featuredImage && typeof product.featuredImage !== "number"
      ? (product.featuredImage as Media)
      : null;

  // Additional gallery images (after featured)
  const galleryImages = (product.images ?? [])
    .map((img) =>
      typeof img.image !== "number" ? (img.image as Media) : null,
    )
    .filter(Boolean) as Media[];

  // Combine featured + gallery for display
  const allImages = [
    ...(featuredImage ? [featuredImage] : []),
    ...galleryImages,
  ];

  // Cast to populated types for ProductActions
  const populatedProduct = product as unknown as ProductForActions;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link
        href="/shop"
        className="mb-6 inline-block text-sm text-black/60 hover:underline dark:text-white/60"
      >
        ← Back to shop
      </Link>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        {/* Image gallery */}
        <div className="flex flex-col gap-3">
          {allImages.length > 0 ? (
            allImages.map((img, i) => (
              <div
                key={img.id ?? i}
                className="overflow-hidden rounded bg-black/5 dark:bg-white/5"
              >
                {img.url && img.width && img.height && (
                  <Image
                    src={img.url}
                    alt={img.alt ?? product.title}
                    width={img.width}
                    height={img.height}
                    className="h-auto w-full object-cover"
                    priority={i === 0}
                  />
                )}
              </div>
            ))
          ) : (
            // Blueprint: replace with a proper placeholder
            <div className="flex aspect-square items-center justify-center rounded bg-black/5 text-sm text-black/20 dark:bg-white/5 dark:text-white/20">
              No image
            </div>
          )}
        </div>

        {/* Product info + actions */}
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              {product.title}
            </h1>
            {product.excerpt && (
              <p className="mt-2 text-black/70 dark:text-white/70">
                {product.excerpt}
              </p>
            )}
          </div>

          {/* Variant selector + add-to-cart (client component) */}
          <ProductActions product={populatedProduct} />

          {/* Rich text description */}
          {product.description && (
            <div className="prose prose-sm dark:prose-invert max-w-none border-t border-black/10 pt-6 dark:border-white/10">
              {/* Blueprint: style the RichText output with CSS or Tailwind Typography */}
              <RichText data={product.description} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
