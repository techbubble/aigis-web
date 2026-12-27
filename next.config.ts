import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The investor folder moved from /investors; keep old links working.
  async redirects() {
    return [
      { source: "/investors/:path*", destination: "/investor/:path*", permanent: true },
      { source: "/investor/saft", destination: "/investor/safe", permanent: true },
    ];
  },
  // Cover images of public stories are stored in Blob.
  images: { remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }] },
  serverExternalPackages: ["unpdf", "xlsx", "exifr", "sharp", "@react-pdf/renderer"],
  // Bundled sample datasets are read from disk by the store at runtime.
  outputFileTracingIncludes: {
    "/explore/[id]": ["./public/samples/**/dataset.json"],
    "/api/datasets/[id]": ["./public/samples/**/dataset.json"],
    "/api/datasets/[id]/sources": ["./public/samples/**/dataset.json"],
    "/api/datasets/[id]/cover": ["./public/samples/**/dataset.json"],
    "/api/datasets/[id]/brief-pdf": ["./public/samples/**/dataset.json"],
    "/api/datasets": ["./public/samples/**/dataset.json"],
    "/studio/[id]": ["./public/samples/**/dataset.json"],
    "/api/chat": ["./public/samples/**/dataset.json"],
    "/api/samples/[id]": ["./public/samples/**/dataset.json"],
    "/api/analyze": ["./public/samples/**/dataset.json"],
    "/api/views": ["./public/samples/**/dataset.json"],
    "/view/[id]": ["./public/samples/**/dataset.json"],
    "/s/[id]": ["./public/samples/**/dataset.json"],
    "/s/[id]/image": ["./public/samples/**/dataset.json", "./assets/fonts/*.ttf"],
  },
};

export default nextConfig;
