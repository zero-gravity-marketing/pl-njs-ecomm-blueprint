import Image from "next/image";
import Link from "next/link";
import { RichText } from "@payloadcms/richtext-lexical/react";
import type { Page, Form, Media } from "../payload-types.ts";
import { FormRenderer } from "./FormRenderer.tsx";

type Block = NonNullable<Page["layout"]>[number];

const buttonClass = (style: "primary" | "secondary" | null | undefined) =>
  style === "secondary"
    ? "inline-block rounded border border-black px-5 py-2 text-sm dark:border-white"
    : "inline-block rounded bg-black px-5 py-2 text-sm text-white dark:bg-white dark:text-black";

export function RenderBlocks({ blocks }: { blocks: Block[] | null | undefined }) {
  if (!blocks || blocks.length === 0) return null;

  return (
    <>
      {blocks.map((block, i) => {
        const key = block.id ?? i;
        switch (block.blockType) {
          case "hero": {
            const image = block.image as Media | number | null | undefined;
            const isImageObject = image && typeof image !== "number";
            const align = block.alignment === "left" ? "text-left" : "text-center";
            return (
              <section key={key} className={`py-12 ${align}`}>
                {isImageObject && image.url && image.width && image.height && (
                  <Image
                    src={image.url}
                    alt={image.alt ?? ""}
                    width={image.width}
                    height={image.height}
                    className={`mb-6 h-auto w-full max-w-full ${block.alignment === "center" ? "mx-auto" : ""}`}
                    priority
                  />
                )}
                <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">
                  {block.heading}
                </h2>
                {block.subheading && (
                  <p className="mt-3 text-lg text-black/70 dark:text-white/70">
                    {block.subheading}
                  </p>
                )}
                {block.ctas && block.ctas.length > 0 && (
                  <div
                    className={`mt-6 flex flex-wrap gap-3 ${block.alignment === "center" ? "justify-center" : ""}`}
                  >
                    {block.ctas.map((cta, j) => (
                      <Link key={cta.id ?? j} href={cta.url} className={buttonClass(cta.style)}>
                        {cta.label}
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            );
          }

          case "content":
            return (
              <section key={key} className="prose dark:prose-invert max-w-none py-4">
                <RichText data={block.richText} />
              </section>
            );

          case "mediaBlock": {
            const media = block.media as Media | number | null | undefined;
            if (
              !media ||
              typeof media === "number" ||
              !media.url ||
              !media.width ||
              !media.height
            ) {
              return null;
            }
            return (
              <figure key={key} className="py-6">
                <Image
                  src={media.url}
                  alt={media.alt ?? block.caption ?? ""}
                  width={media.width}
                  height={media.height}
                  className="h-auto w-full"
                />
                {block.caption && (
                  <figcaption className="mt-2 text-sm text-black/60 dark:text-white/60">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            );
          }

          case "cta":
            return (
              <section
                key={key}
                className="my-8 rounded-lg border border-black/10 p-8 text-center dark:border-white/10"
              >
                <h2 className="text-2xl font-semibold tracking-tight">{block.heading}</h2>
                {block.description && (
                  <p className="mt-2 text-black/70 dark:text-white/70">{block.description}</p>
                )}
                {block.links && block.links.length > 0 && (
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    {block.links.map((link, j) => (
                      <Link key={link.id ?? j} href={link.url} className={buttonClass(link.style)}>
                        {link.label}
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            );

          case "formBlock": {
            const form = block.form;
            if (!form || typeof form === "number") {
              return (
                <p key={key} className="text-black/50 dark:text-white/50">
                  [form not loaded — increase query depth]
                </p>
              );
            }
            return (
              <section key={key} className="py-4">
                <FormRenderer form={form as Form} />
              </section>
            );
          }

          default:
            return null;
        }
      })}
    </>
  );
}
