/**
 * DOM helpers that avoid relying on Facebook class names.
 * Prefer roles, href patterns, and stable URL substrings.
 */

export function absoluteUrl(href: string): string {
  try {
    return new URL(href, 'https://www.facebook.com').href;
  } catch {
    return href;
  }
}

/** Flatten visible text from a subtree (best-effort for cards / articles). */
export function getVisibleText(el: Element | null | undefined, maxLen = 4000): string {
  if (!el) return '';
  const t = (el.textContent || '').replace(/\s+/g, ' ').trim();
  return t.length > maxLen ? `${t.slice(0, maxLen)}…` : t;
}

/**
 * Try to find a container that represents one listing/post card.
 * Facebook uses role="article" in many feed surfaces; fall back to a few ancestors.
 */
export function findCardRoot(anchor: HTMLAnchorElement): Element | null {
  return (
    anchor.closest('[role="article"]') ||
    anchor.closest('[data-pagelet]') ||
    anchor.closest('div[aria-labelledby]') ||
    anchor.parentElement?.parentElement?.parentElement ||
    null
  );
}

/** Loose location hints from blob (city, "Located in", etc.). */
export function extractLocationHint(blob: string): string | null {
  const m = blob.match(
    /\b(?:located in|location|pickup in|area)[:\s]+([^·•\n]{3,80})/i,
  );
  if (m?.[1]) return m[1].trim();
  const zip = blob.match(/\b\d{5}(?:-\d{4})?\b/);
  if (zip) return zip[0];
  return null;
}
