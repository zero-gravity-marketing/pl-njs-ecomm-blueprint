import { getPayload } from "payload";
import config from "../payload.config.ts";
import type { Post } from "../payload-types.ts";

type LexicalDoc = NonNullable<Post["body"]>;

const SEED_EMAIL = process.env.PAYLOAD_SEED_EMAIL ?? "admin@example.com";
const SEED_PASSWORD = process.env.PAYLOAD_SEED_PASSWORD ?? "password";

const paragraph = (text: string): LexicalDoc => ({
  root: {
    type: "root",
    format: "",
    indent: 0,
    version: 1,
    direction: "ltr",
    children: [
      {
        type: "paragraph",
        format: "",
        indent: 0,
        version: 1,
        direction: "ltr",
        textFormat: 0,
        textStyle: "",
        children: [
          {
            mode: "normal",
            text,
            type: "text",
            style: "",
            detail: 0,
            format: 0,
            version: 1,
          },
        ],
      },
    ],
  },
});

async function seed() {
  const payload = await getPayload({ config });

  // Admin user
  const { totalDocs: userCount } = await payload.count({ collection: "users" });
  let adminId: number | undefined;
  if (userCount === 0) {
    const admin = await payload.create({
      collection: "users",
      data: {
        email: SEED_EMAIL,
        password: SEED_PASSWORD,
        name: "Admin",
        role: "admin",
      },
    });
    adminId = admin.id;
    payload.logger.info(`Created admin user: ${SEED_EMAIL}`);
  } else {
    const { docs } = await payload.find({ collection: "users", limit: 1 });
    adminId = docs[0]?.id;
    payload.logger.info(`Skipping user seed (${userCount} users already exist)`);
  }

  // Homepage
  await payload.updateGlobal({
    slug: "homepage",
    data: {
      hero: {
        heading: "Welcome",
        subheading: "Edit this content in the Payload admin under Globals → Homepage.",
        ctaLabel: "Read more",
        ctaLink: "/about",
      },
    },
  });
  payload.logger.info("Updated homepage global");

  // Header nav
  await payload.updateGlobal({
    slug: "header",
    data: {
      navItems: [
        { label: "About", link: "/about" },
        { label: "Blogs", link: "/blogs" },
      ],
    },
  });
  payload.logger.info("Updated header global");

  // Footer
  await payload.updateGlobal({
    slug: "footer",
    data: {
      navItems: [
        { label: "About", link: "/about" },
        { label: "Blogs", link: "/blogs" },
      ],
      copyright: `© ${new Date().getFullYear()} My App`,
    },
  });
  payload.logger.info("Updated footer global");

  // Sample page
  const { totalDocs: pageCount } = await payload.count({
    collection: "pages",
    where: { slug: { equals: "about" } },
  });
  if (pageCount === 0) {
    await payload.create({
      collection: "pages",
      data: {
        title: "About",
        slug: "about",
        _status: "published",
        layout: [
          {
            blockType: "content",
            richText: paragraph("This is a seeded page. Edit it in the Payload admin."),
          },
        ],
      },
    });
    payload.logger.info("Created sample page: /about");
  } else {
    payload.logger.info("Skipping sample page (already exists)");
  }

  // Sample category
  const { totalDocs: catCount } = await payload.count({
    collection: "categories",
    where: { slug: { equals: "general" } },
  });
  let categoryId: number | undefined;
  if (catCount === 0) {
    const cat = await payload.create({
      collection: "categories",
      data: { title: "General", slug: "general" },
    });
    categoryId = cat.id;
    payload.logger.info("Created category: General");
  } else {
    const { docs } = await payload.find({
      collection: "categories",
      where: { slug: { equals: "general" } },
      limit: 1,
    });
    categoryId = docs[0]?.id;
  }

  // Sample post
  const { totalDocs: postCount } = await payload.count({
    collection: "blogs",
    where: { slug: { equals: "hello-world" } },
  });
  if (postCount === 0) {
    await payload.create({
      collection: "blogs",
      data: {
        title: "Hello, world",
        slug: "hello-world",
        _status: "published",
        publishedAt: new Date().toISOString(),
        author: adminId,
        categories: categoryId ? [categoryId] : undefined,
        excerpt: "A seeded sample post. Edit or delete it in the admin.",
        body: paragraph(
          "This is the body of the sample post. Replace it with your own content from the Blogs collection.",
        ),
      },
    });
    payload.logger.info("Created sample post: /blogs/hello-world");
  } else {
    payload.logger.info("Skipping sample post (already exists)");
  }

  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
