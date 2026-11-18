import os from "os"
import type { NextConfig } from "next"

const lanHosts = Object.values(os.networkInterfaces())
  .flat()
  .filter((iface): iface is os.NetworkInterfaceInfo =>
    Boolean(iface && iface.family === "IPv4" && !iface.internal)
  )
  .map((iface) => iface.address)

const nextConfig: NextConfig = {
  allowedDevOrigins: lanHosts,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "nvs.tn-cdn.net",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "lottie.host",
      },
    ],
  },
}

export default nextConfig
