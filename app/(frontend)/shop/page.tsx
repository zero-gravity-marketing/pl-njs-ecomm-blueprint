import Image from "next/image";
import Link from "next/link";
import { getPayloadClient } from "../../../lib/payload.ts";
import type { Media, Product } from "../../../payload-types.ts";

export const metadata = { title: "Shop" };

// Blueprint: customize items per page and sort order
const PRODUCTS_PER_PAGE = 12;

function formatUSD(cents: number | null | undefined): string {
  if (cents == null) return "—";
  // Blueprint: priceInUSD is stored in cents
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export default async function ShopPage() {
  const payload = await getPayloadClient();

  const { docs } = await payload.find({
    collection: "products",
    where: { _status: { equals: "published" } },
    depth: 1,
    limit: PRODUCTS_PER_PAGE,
    sort: "-createdAt",
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight sm:text-4xl">
        Shop
      </h1>

      {docs.length === 0 ? (
        <p className="text-black/60 dark:text-white/60">
          No products yet. Add some in the admin.
        </p>
      ) : (
        // Blueprint: customize grid columns and card layout
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {docs.map((product) => {
            const image =
              product.featuredImage &&
              typeof product.featuredImage !== "number"
                ? (product.featuredImage as Media)
                : null;

            return (
              <li key={product.id}>
                <Link
                  href={`/shop/${product.slug}`}
                  className="group flex flex-col gap-3"
                >
                  {/* Featured image */}
                  <div className="aspect-square overflow-hidden rounded bg-black/5 dark:bg-white/5">
                    {image?.url && image.width && image.height ? (
                      <Image
                        src={image.url}
                        alt={image.alt ?? product.title}
                        width={image.width}
                        height={image.height}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      // Blueprint: swap with a real placeholder image
                      <div className="flex h-full items-center justify-center text-sm text-black/20 dark:text-white/20">
                        No image
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex flex-col gap-1">
                    <h2 className="font-medium group-hover:underline">
                      {product.title}
                    </h2>
                    {product.excerpt && (
                      <p className="line-clamp-2 text-sm text-black/60 dark:text-white/60">
                        {product.excerpt}
                      </p>
                    )}
                    <p className="text-sm font-semibold">
                      {formatUSD(product.priceInUSD)}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
