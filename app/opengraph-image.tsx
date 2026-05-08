import { ImageResponse } from "next/og";
import { siteConfig } from "../lib/site.ts";

export const runtime = "nodejs";
export const alt = siteConfig.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        justifyContent: "flex-end",
        padding: "80px",
        background: "linear-gradient(135deg, #0a0a0a 0%, #1f2937 100%)",
        color: "white",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div style={{ fontSize: 72, fontWeight: 600, letterSpacing: "-0.02em" }}>
        {siteConfig.name}
      </div>
      <div style={{ marginTop: 24, fontSize: 32, opacity: 0.7 }}>{siteConfig.description}</div>
    </div>,
    { ...size },
  );
}
