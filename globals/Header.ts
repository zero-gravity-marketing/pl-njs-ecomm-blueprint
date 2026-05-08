import type { GlobalConfig } from "payload";
import { isAdmin } from "../lib/access/isAdmin.ts";
import { revalidateLayoutHook } from "../lib/revalidate.ts";

export const Header: GlobalConfig = {
  slug: "header",
  access: {
    read: () => true,
    update: isAdmin,
  },
  hooks: {
    afterChange: [revalidateLayoutHook],
  },
  fields: [
    {
      name: "logo",
      type: "upload",
      relationTo: "media",
    },
    {
      name: "navItems",
      type: "array",
      labels: {
        singular: "Nav Item",
        plural: "Nav Items",
      },
      fields: [
        {
          name: "label",
          type: "text",
          required: true,
        },
        {
          name: "link",
          type: "text",
          required: true,
        },
      ],
    },
  ],
};
