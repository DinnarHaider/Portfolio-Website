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
  devIndicators: false,
  poweredByHeader: false,
  experimental: { cpus: 3 },
};
export default config;
