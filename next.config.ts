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
  // Cover images of public stories are stored in Blob.
  images: { remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }] },
  serverExternalPackages: ["unpdf", "xlsx", "exifr", "sharp", "@react-pdf/renderer", "@napi-rs/canvas"],
  // Shared-view preview images load Geist from assets/fonts.
  outputFileTracingIncludes: {
    "/s/[id]/image": ["./assets/fonts/*.ttf"],
  },
};

export default nextConfig;
