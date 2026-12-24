// Same default as src/data/portfolio.ts.
const portfolioContentUrl = new URL(
  process.env.PORTFOLIO_CONTENT_URL ||
    "https://arief-github.github.io/personal-portfolio-updated"
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        // No other site may show the admin pages in a frame and trick the user
        // into clicking there.
        source: "/admin/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
  experimental: {
    // Photos sent from the admin forms. The client shrinks them first, and
    // Vercel refuses larger requests anyway.
    serverActions: { bodySizeLimit: "4mb" },
    // Preview images are drawn on request, and Next.js does not detect on its
    // own that this route reads the local posts.
    outputFileTracingIncludes: {
      "/blog/**": ["./content/*.mdx"],
    },
  },
  images: {
    // Images in the Obsidian vault are served by the content site.
    remotePatterns: [
      {
        protocol: portfolioContentUrl.protocol.replace(":", ""),
        hostname: portfolioContentUrl.hostname,
        port: portfolioContentUrl.port,
        pathname: `${portfolioContentUrl.pathname.replace(/\/$/, "")}/assets/**`,
      },
      // Previews in the admin pages, which also show images not published yet.
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
        pathname: "/arief-github/personal-portfolio-updated/**",
      },
    ],
    // Serve modern formats from the existing PNG/JPG sources — the optimizer
    // re-encodes on demand, so no asset conversion is needed in the repo.
    formats: ["image/avif", "image/webp"],
    // The layout is capped at max-w-2xl (672px), so the huge default candidates
    // only waste optimizer work and cache entries.
    deviceSizes: [384, 640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
};

export default nextConfig;
