import type { GlobalConfig } from "payload";
import { isAdmin } from "../lib/access/isAdmin.ts";
import { revalidateHomeHook } from "../lib/revalidate.ts";

export const Homepage: GlobalConfig = {
  slug: "homepage",
  access: {
    read: () => true,
    update: isAdmin,
  },
  hooks: {
    afterChange: [revalidateHomeHook],
  },
  fields: [
    {
      name: "hero",
      type: "group",
      fields: [
        {
          name: "heading",
          type: "text",
          required: true,
        },
        {
          name: "subheading",
          type: "text",
        },
        {
          name: "image",
          type: "upload",
          relationTo: "media",
        },
        {
          name: "ctaLabel",
          type: "text",
        },
        {
          name: "ctaLink",
          type: "text",
        },
      ],
    },
    {
      name: "intro",
      type: "richText",
    },
  ],
};
