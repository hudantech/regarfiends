import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Sembunyikan tombol indikator dev Next.js agar tampilan bersih saat demo/pitching.
  devIndicators: false,
  // Foto/video unggahan disimpan di folder backend, disajikan lewat domain web ini.
  async rewrites() {
    return process.env.API_URL ? [{ source: "/unggahan/:path*", destination: `${process.env.API_URL.replace(/\/$/, "")}/unggahan/:path*` }] : [];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
