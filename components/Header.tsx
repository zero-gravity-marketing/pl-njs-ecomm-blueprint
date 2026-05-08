import Image from "next/image";
import Link from "next/link";
import { getPayloadClient } from "../lib/payload.ts";
import { siteConfig } from "../lib/site.ts";
import { CartButton } from "./CartButton.tsx";
import type { Media } from "../payload-types.ts";

export async function Header() {
  const payload = await getPayloadClient();
  const header = await payload.findGlobal({ slug: "header", depth: 1 });

  const logo = header.logo as Media | null | undefined;

  return (
    <header className="border-b border-black/10 dark:border-white/10">
      <div className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3">
        <Link href="/" className="font-semibold">
          {logo?.url && logo.width && logo.height ? (
            <Image
              src={logo.url}
              alt={logo.alt ?? ""}
              width={logo.width}
              height={logo.height}
              className="h-10 w-auto"
              priority
            />
          ) : (
            <span>{siteConfig.name}</span>
          )}
        </Link>
        <nav className="flex-1">
          <ul className="flex gap-4 text-sm">
            {header.navItems?.map((item, i) => (
              <li key={item.id ?? i}>
                <Link href={item.link} className="hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {/* Blueprint: CartButton renders a live cart count badge */}
        <CartButton />
      </div>
    </header>
  );
}
