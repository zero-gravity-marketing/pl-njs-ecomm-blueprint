import type { Block } from "payload";

export const MediaBlock: Block = {
  slug: "mediaBlock",
  labels: { singular: "Media", plural: "Media" },
  fields: [
    { name: "media", type: "upload", relationTo: "media", required: true },
    { name: "caption", type: "text" },
  ],
};
