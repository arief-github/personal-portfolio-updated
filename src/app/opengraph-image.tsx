import { getPortfolio } from "@/data/portfolio";
import { OG_SIZE, renderOgImage } from "@/lib/og-image";

export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const { profile } = await getPortfolio();
  return renderOgImage({
    title: profile.name,
    subtitle: profile.description,
    footer: new URL(profile.url).host,
  });
}
