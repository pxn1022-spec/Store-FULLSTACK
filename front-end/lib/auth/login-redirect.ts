export function getSafeLoginRedirect(
  destination: string | null | undefined,
  origin: string
): string {
  if (
    !destination ||
    !destination.startsWith("/") ||
    destination.startsWith("//") ||
    destination.includes("\\")
  ) {
    return "/"
  }

  try {
    const resolved = new URL(destination, origin)
    const expectedOrigin = new URL(origin).origin

    if (resolved.origin !== expectedOrigin) {
      return "/"
    }

    return `${resolved.pathname}${resolved.search}${resolved.hash}`
  } catch {
    return "/"
  }
}
