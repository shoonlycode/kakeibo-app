import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  // cacheComponents と partialPrefetching は、Cloudflare（OpenNext）ではまだ正しく動かず、
  // ページが固まる原因になるのでオフにしている（sally-style-question-formと同じ）
  cacheComponents: false,
  partialPrefetching: false,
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

// npm run dev のときも、ローカルのD1（データベース）を使えるようにする
initOpenNextCloudflareForDev();
