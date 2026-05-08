import type { CollectionConfig } from "payload";
import { CallToAction } from "../blocks/CallToAction.ts";
import { Content } from "../blocks/Content.ts";
import { FormBlock } from "../blocks/FormBlock.ts";
import { Hero } from "../blocks/Hero.ts";
import { MediaBlock } from "../blocks/MediaBlock.ts";
import { isAdmin } from "../lib/access/isAdmin.ts";
import { slugFromField } from "../lib/fields/slugify.ts";
import { revalidatePageHook, revalidatePageDeleteHook } from "../lib/revalidate.ts";

export const Pages: CollectionConfig = {
  slug: "pages",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "_status", "updatedAt"],
    livePreview: {
      url: ({ data }) =>
        `${process.env.NEXT_PUBLIC_SERVER_URL ?? "http://localhost:3000"}/${
          (data as { slug?: string })?.slug ?? ""
        }`,
    },
    preview: (data) => {
      const params = new URLSearchParams({
        slug: String((data as { slug?: string })?.slug ?? ""),
        collection: "pages",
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
    afterChange: [revalidatePageHook],
    afterDelete: [revalidatePageDeleteHook],
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "layout",
      type: "blocks",
      blocks: [Hero, Content, MediaBlock, CallToAction, FormBlock],
    },
  ],
};
