import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";
import { getBlobOrigin } from "./src/payload/blob-store";

const isDev = process.env.NODE_ENV === "development";
const blobOrigin = getBlobOrigin();

/**
 * CSP is intentionally strict for a static portfolio.
 * Relax frame-src / media-src later only if you embed Figma, video, etc.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  `img-src 'self' data: blob: https://i.ytimg.com https://img.youtube.com${blobOrigin ? ` ${blobOrigin}` : ""}`,
  "media-src 'self' blob:",
  "font-src 'self'",
  // Next.js injects inline scripts/styles; nonces can tighten this later
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "connect-src 'self'",
  "frame-src https://www.youtube.com https://youtube.com https://www.youtube-nocookie.com",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  {
    key: "Cross-Origin-Opener-Policy",
    value: "same-origin",
  },
  {
    key: "Cross-Origin-Resource-Policy",
    value: "same-origin",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    // Prefer local assets under /public; remote patterns only if needed later
    remotePatterns: [],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        source: "/admin/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: contentSecurityPolicy.replace(
              "connect-src 'self'",
              "connect-src 'self' https://vercel.com/api/blob https://vercel.com/api/blob/",
            ),
          },
        ],
      },
    ];
  },
};

export default withPayload(nextConfig);
