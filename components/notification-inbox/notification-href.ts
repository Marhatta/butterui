// Addresses that run code in your app instead of going somewhere.
const RUNS_CODE = ["javascript:", "vbscript:", "data:"];

/**
 * The address for a row's link, or undefined if it isn't safe. Notifications
 * often hold what other people wrote, and React 18 doesn't stop these links.
 */
export function safeHref(href: string | undefined) {
  if (!href) return;
  try {
    // Reads it the way a browser does, which skips spaces and line breaks. The
    // second address is only there for links such as "/inbox".
    const { protocol } = new URL(href, "https://example.com");
    return RUNS_CODE.includes(protocol) ? undefined : href;
  } catch {
    // Not a real address, so the browser can't open it either.
    return;
  }
}
