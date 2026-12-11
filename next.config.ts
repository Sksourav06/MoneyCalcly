import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import { GA_ID } from "./lib/analytics";

// Static App Router pages use inline bootstrap scripts. Everything else is same-origin, except the
// Google tag hosts, allowed only when GA4 is on (GA_ID passes the gate in lib/analytics.ts).
// Hosts: https://developers.google.com/tag-platform/security/guides/csp
const gaScript = GA_ID ? " https://*.googletagmanager.com" : "";
const gaImg = GA_ID ? " https://*.google-analytics.com https://*.googletagmanager.com" : "";
const gaConnect = GA_ID
  ? " https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com"
  : "";
const firstPartyPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${gaScript}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${gaImg}`,
  "font-src 'self'",
  `connect-src 'self'${gaConnect}`,
  "frame-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Off on purpose: with it on, the first request to an unknown /[category] or /[category]/[tool]
  // streams the fallback shell with HTTP 200 before notFound() runs (a soft 404 for SEO).
  partialPrefetching: false,
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  // proxy.ts handles trailing slashes together with lowercasing, so /Loans/ reaches /loans in one
  // 308 redirect instead of two.
  skipTrailingSlashRedirect: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          ...(process.env.NODE_ENV === "production"
            ? [{ key: "Content-Security-Policy", value: firstPartyPolicy }]
            : []),
        ],
      },
    ];
  },
  // Footer copyright year, fixed per build so every page stays fully static (no revalidate).
  env: { BUILD_YEAR: String(new Date().getFullYear()) },
  experimental: { agentUpgrade: "security" },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Turbopack needs plugin names as strings. remark-gfm adds tables to the guides.
const withMDX = createMDX({
  options: { remarkPlugins: ["remark-gfm", "remark-frontmatter"] },
});

export default withMDX(nextConfig);
