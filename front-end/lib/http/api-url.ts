const DEFAULT_API_URL = "http://localhost:3001"

/**
 * Resolve the backend API base URL for both SSR and browser clients.
 * When accessed from another device on the LAN (e.g. http://192.168.x.x:3000),
 * a localhost-configured NEXT_PUBLIC_API_URL is rewritten to the browser's current
 * hostname so LAN clients reach the host machine's backend instead of their own localhost.
 */
export function getApiUrl(): string {
  const configured = (
    process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL
  ).replace(/\/$/, "")

  if (typeof window === "undefined") {
    return configured
  }

  try {
    const url = new URL(configured)
    if (
      (url.hostname === "localhost" || url.hostname === "127.0.0.1") &&
      window.location.hostname !== "localhost" &&
      window.location.hostname !== "127.0.0.1"
    ) {
      url.hostname = window.location.hostname
      return url.toString().replace(/\/$/, "")
    }
  } catch {
    return configured
  }

  return configured
}
