import type { NextConfig } from "next";
const config: NextConfig = {
  outputFileTracingExcludes:
    process.env.PREVIEW_CONTENT === "true" ? {} : { "/*": ["./fixtures/**/*"] },
  serverExternalPackages: [
    "shiki",
    "@shikijs/rehype",
    "@mdx-js/mdx",
    "remark-math",
    "remark-gfm",
    "rehype-slug",
    "rehype-katex",
  ],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value: "base-uri 'self'; object-src 'none'; frame-ancestors 'none'",
          },
        ],
      },
      ...["/study/:file*", "/sounds/:file*", "/paper.webp"].map((source) => ({
        source,
        headers: [
          {
            key: "Cache-Control",
            value:
              "public, max-age=3600, stale-while-revalidate=86400, stale-if-error=604800",
          },
        ],
      })),
      ...["/admin/:path*", "/api/admin/:path*", "/preview/:path*"].map(
        (source) => ({
          source,
          headers: [
            { key: "Cache-Control", value: "private, no-store" },
            { key: "Referrer-Policy", value: "no-referrer" },
            { key: "X-Robots-Tag", value: "noindex, nofollow" },
            {
              key: "Content-Security-Policy",
              value:
                "base-uri 'self'; object-src 'none'; frame-ancestors " +
                (source.startsWith("/preview") ? "'self'" : "'none'"),
            },
          ],
        }),
      ),
    ];
  },
  devIndicators: false,
  poweredByHeader: false,
  experimental: { cpus: 3 },
};
export default config;
