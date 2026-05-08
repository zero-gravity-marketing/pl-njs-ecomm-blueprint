import Image from "next/image";
import Link from "next/link";
import { getPayloadClient } from "../lib/payload.ts";
import type { Media } from "../payload-types.ts";

const SOCIAL_LABELS: Record<string, string> = {
  twitter: "Twitter / X",
  instagram: "Instagram",
  facebook: "Facebook",
  tiktok: "TikTok",
  youtube: "YouTube",
  linkedin: "LinkedIn",
  github: "GitHub",
};

export async function Footer() {
  const payload = await getPayloadClient();
  const footer = await payload.findGlobal({ slug: "footer", depth: 1 });

  const logo = footer.logo as Media | null | undefined;

  return (
    <footer className="mt-auto border-t border-black/10 dark:border-white/10">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6 text-sm">
        {logo?.url && logo.width && logo.height && (
          <Image
            src={logo.url}
            alt={logo.alt ?? ""}
            width={logo.width}
            height={logo.height}
            className="h-10 w-auto"
          />
        )}
        {footer.navItems && footer.navItems.length > 0 && (
          <nav>
            <ul className="flex flex-wrap gap-4">
              {footer.navItems.map((item, i) => (
                <li key={item.id ?? i}>
                  <Link href={item.link} className="hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {footer.socialLinks && footer.socialLinks.length > 0 && (
          <ul className="flex flex-wrap gap-4">
            {footer.socialLinks.map((social, i) => (
              <li key={social.id ?? i}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  {SOCIAL_LABELS[social.platform] ?? social.platform}
                </a>
              </li>
            ))}
          </ul>
        )}
        {footer.copyright && (
          <small className="text-black/60 dark:text-white/60">{footer.copyright}</small>
        )}
      </div>
    </footer>
  );
}
