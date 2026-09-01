import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "nvs.tn-cdn.net",
      },
    ],
  },
}

export default nextConfig
