import type { CollectionConfig } from "payload";
import { isAdmin } from "../lib/access/isAdmin.ts";
import { slugFromField } from "../lib/fields/slugify.ts";
import { revalidatePostHook, revalidatePostDeleteHook } from "../lib/revalidate.ts";

export const Blogs: CollectionConfig = {
  slug: "blogs",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "publishedAt", "_status", "updatedAt"],
    livePreview: {
      url: ({ data }) =>
        `${process.env.NEXT_PUBLIC_SERVER_URL ?? "http://localhost:3000"}/blogs/${
          (data as { slug?: string })?.slug ?? ""
        }`,
    },
    preview: (data) => {
      const params = new URLSearchParams({
        slug: String((data as { slug?: string })?.slug ?? ""),
        collection: "blogs",
        secret: process.env.PAYLOAD_DRAFT_SECRET ?? "",
      });
      return `${process.env.NEXT_PUBLIC_SERVER_URL ?? "http://localhost:3000"}/api/draft?${params.toString()}`;
    },
  },
  access: {
    read: ({ req: { user } }) => {
      if (user) return true;
      return { _status: { equals: "published" } };
    },
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  versions: {
    drafts: {
      autosave: { interval: 375 },
      schedulePublish: true,
    },
    maxPerDoc: 25,
  },
  hooks: {
    beforeValidate: [slugFromField("title")],
    afterChange: [revalidatePostHook],
    afterDelete: [revalidatePostDeleteHook],
  },
  fields: [
    { name: "title", type: "text", required: true },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: { position: "sidebar" },
    },
    {
      name: "publishedAt",
      type: "date",
      admin: {
        position: "sidebar",
        date: { pickerAppearance: "dayAndTime" },
      },
    },
    {
      name: "author",
      type: "relationship",
      relationTo: "users",
      admin: { position: "sidebar" },
    },
    {
      name: "categories",
      type: "relationship",
      relationTo: "categories",
      hasMany: true,
      admin: { position: "sidebar" },
    },
    {
      name: "featuredImage",
      type: "upload",
      relationTo: "media",
    },
    {
      name: "excerpt",
      type: "textarea",
      maxLength: 280,
    },
    {
      name: "body",
      type: "richText",
    },
  ],
};
