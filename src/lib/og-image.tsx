import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

interface OgImageProps {
  title: string;
  subtitle: string;
  /** Small line at the bottom, e.g. the site address. */
  footer: string;
}

/** The picture shown when a page is shared on WhatsApp, LinkedIn and the like. */
export function renderOgImage({ title, subtitle, footer }: OgImageProps) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          backgroundColor: "#08090a",
          color: "#fafafa",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: title.length > 45 ? 64 : 80,
              lineHeight: 1.15,
              letterSpacing: "-0.03em",
            }}
          >
            {title}
          </div>
          <div
            style={{
              marginTop: 32,
              fontSize: 32,
              lineHeight: 1.4,
              color: "#a3a3a3",
            }}
          >
            {subtitle}
          </div>
        </div>
        <div style={{ fontSize: 28, color: "#a3a3a3" }}>{footer}</div>
      </div>
    ),
    {
      ...OG_SIZE,
      headers: {
        // The default is "immutable" for a year, which would freeze the picture
        // after the content in the vault changes.
        "cache-control": "public, max-age=0, s-maxage=600, stale-while-revalidate=86400",
      },
    }
  );
}
