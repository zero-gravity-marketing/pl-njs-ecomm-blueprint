import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { getPayloadClient } from "../../../../lib/payload.ts";

const ALLOWED_COLLECTIONS = ["pages", "blogs"] as const;
type AllowedCollection = (typeof ALLOWED_COLLECTIONS)[number];

function isAllowed(c: string): c is AllowedCollection {
  return (ALLOWED_COLLECTIONS as readonly string[]).includes(c);
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const slug = url.searchParams.get("slug");
  const collection = url.searchParams.get("collection") ?? "pages";
  const secret = url.searchParams.get("secret");

  if (secret !== process.env.PAYLOAD_DRAFT_SECRET) {
    return new Response("Invalid token", { status: 401 });
  }
  if (!slug || !isAllowed(collection)) {
    return new Response("Missing slug or invalid collection", { status: 400 });
  }

  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection,
    where: { slug: { equals: slug } },
    limit: 1,
    draft: true,
    overrideAccess: true,
  });
  if (!docs[0]) return new Response("Not found", { status: 404 });

  (await draftMode()).enable();
  redirect(collection === "blogs" ? `/blogs/${slug}` : `/${slug}`);
}
