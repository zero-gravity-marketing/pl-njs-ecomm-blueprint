export const siteConfig = {
  name: "My App",
  description: "A Payload + Next.js starter",
  url: process.env.NEXT_PUBLIC_SERVER_URL ?? "http://localhost:3000",
} as const;

export const adminTitleSuffix = ` — ${siteConfig.name}`;
