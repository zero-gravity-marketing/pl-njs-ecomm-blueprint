import { buildConfig } from "payload";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { seoPlugin } from "@payloadcms/plugin-seo";
import sharp from "sharp";
import { Users } from "./collections/Users.ts";
import { Media } from "./collections/Media.ts";
import { Pages } from "./collections/Pages.ts";

export default buildConfig({
  sharp,
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URL || "file:./payload.db",
    },
  }),
  secret: process.env.PAYLOAD_SECRET || "dev-secret-change-in-production",
  collections: [Users, Media, Pages],
  admin: {
    user: "users",
    meta: {
      titleSuffix: " - Cake Commerce",
    },
  },
  editor: lexicalEditor(),
  plugins: [
    seoPlugin({
      collections: ["pages"],
      uploadsCollection: "media",
      tabbedUI: true,
      generateTitle: ({ doc }: { doc: any }) =>
        `${doc?.title || "Untitled"} — Cake Commerce`,
      generateDescription: ({ doc }: { doc: any }) =>
        doc?.description || doc?.excerpt || "",
    }),
  ],
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000",
  typescript: {
    outputFile: "./payload-types.ts",
  },
});
