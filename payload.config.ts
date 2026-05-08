import { buildConfig } from "payload";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { seoPlugin } from "@payloadcms/plugin-seo";
import { formBuilderPlugin } from "@payloadcms/plugin-form-builder";
import { ecommercePlugin } from "@payloadcms/plugin-ecommerce";
import { stripeAdapter } from "@payloadcms/plugin-ecommerce/payments/stripe";
import sharp from "sharp";
import { Users } from "./collections/Users.ts";
import { Media } from "./collections/Media.ts";
import { Pages } from "./collections/Pages.ts";
import { Blogs } from "./collections/Blogs.ts";
import { Categories } from "./collections/Categories.ts";
import { Header } from "./globals/Header.ts";
import { Footer } from "./globals/Footer.ts";
import { Homepage } from "./globals/Homepage.ts";
import { siteConfig, adminTitleSuffix } from "./lib/site.ts";
import { isAdmin, isAdminField } from "./lib/access/isAdmin.ts";

export default buildConfig({
  sharp,
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URL || "file:./payload.db",
    },
  }),
  // For Postgres, swap the adapter:
  //   import { postgresAdapter } from "@payloadcms/db-postgres";
  //   db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL } }),
  secret: process.env.PAYLOAD_SECRET || "dev-secret-change-in-production",
  collections: [Users, Media, Categories, Pages, Blogs],
  globals: [Homepage, Header, Footer],
  admin: {
    user: "users",
    meta: {
      titleSuffix: adminTitleSuffix,
    },
    livePreview: {
      breakpoints: [
        { label: "Mobile", name: "mobile", width: 375, height: 667 },
        { label: "Tablet", name: "tablet", width: 768, height: 1024 },
        { label: "Desktop", name: "desktop", width: 1440, height: 900 },
      ],
    },
  },
  editor: lexicalEditor(),
  plugins: [
    seoPlugin({
      collections: ["pages", "blogs", "products"],
      globals: ["homepage"],
      uploadsCollection: "media",
      tabbedUI: true,
      generateTitle: ({ doc }: { doc: { title?: string } }) =>
        `${doc?.title || siteConfig.name}${adminTitleSuffix}`,
      generateDescription: ({ doc }: { doc: { description?: string; excerpt?: string } }) =>
        doc?.description || doc?.excerpt || siteConfig.description,
    }),
    ecommercePlugin({
      products: {
        variants: true,
        // Add content fields (title, slug, description, images) to the commerce Product
        productsCollectionOverride: async ({ defaultCollection }) => ({
          ...defaultCollection,
          admin: {
            ...defaultCollection.admin,
            useAsTitle: "title",
            defaultColumns: ["title", "slug", "priceInUSD", "_status"],
            livePreview: {
              url: ({ data }: { data: { slug?: string } }) =>
                `${process.env.NEXT_PUBLIC_SERVER_URL ?? "http://localhost:3000"}/shop/${data?.slug ?? ""}`,
            },
          },
          fields: [
            { name: "title", type: "text" as const, required: true },
            {
              name: "slug",
              type: "text" as const,
              required: true,
              unique: true,
              index: true,
              admin: { position: "sidebar" as const },
            },
            {
              name: "excerpt",
              type: "textarea" as const,
              maxLength: 280,
            },
            { name: "description", type: "richText" as const },
            { name: "featuredImage", type: "upload" as const, relationTo: "media" as const },
            {
              name: "images",
              type: "array" as const,
              fields: [
                { name: "image", type: "upload" as const, relationTo: "media" as const, required: true },
              ],
            },
            ...defaultCollection.fields,
          ],
        }),
      },
      carts: {
        allowGuestCarts: true,
      },
      orders: true,
      addresses: true,
      customers: {
        slug: "users",
      },
      access: {
        isAdmin,
        adminOrPublishedStatus: ({ req: { user } }) => {
          if (user?.role === "admin") return true;
          return { _status: { equals: "published" } };
        },
        isDocumentOwner: ({ req: { user } }) => {
          if (!user) return false;
          if (user.role === "admin") return true;
          return { customer: { equals: user.id } };
        },
        adminOnlyFieldAccess: isAdminField,
        customerOnlyFieldAccess: isAdminField,
      },
      payments: {
        paymentMethods: [
          stripeAdapter({
            secretKey: process.env.STRIPE_SECRET_KEY || "",
            webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "",
          }),
        ],
      },
    }),
    formBuilderPlugin({
      fields: {
        text: true,
        textarea: true,
        select: true,
        email: true,
        message: true,
        number: true,
        checkbox: true,
        country: true,
        state: true,
        date: true,
        upload: true,
        payment: false,
      },
      uploadCollections: ["media"],
      formOverrides: {
        access: {
          read: () => true,
        },
      },
    }),
  ],
  serverURL: siteConfig.url,
  typescript: {
    outputFile: "./payload-types.ts",
  },
});
