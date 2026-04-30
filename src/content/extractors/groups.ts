/**
 * Group post extraction — stable href patterns under /groups/.../posts/...
 * Private groups still render in the DOM for members; same selectors apply.
 */
import type { Listing } from '@/types/listing';
import { listingIdFromLink } from '@/utils/id';
import { parsePriceFromText } from '@/utils/normalize';
import { absoluteUrl, extractLocationHint, findCardRoot, getVisibleText } from '@/content/extractors/common';

function isGroupPostOrPermalinkHref(href: string): boolean {
  const h = href.toLowerCase();
  if (!h.includes('/groups/')) return false;
  return (
    h.includes('/posts/') ||
    h.includes('permalink') ||
    h.includes('multi_permalinks') ||
    /\/groups\/[^/]+\/posts\//i.test(href)
  );
}

export function extractGroupListings(root: ParentNode = document): Listing[] {
  const anchors = root.querySelectorAll<HTMLAnchorElement>('a[href*="/groups/"]');
  const seen = new Set<string>();
  const out: Listing[] = [];

  for (const a of anchors) {
    const rawHref = a.getAttribute('href') || '';
    if (!isGroupPostOrPermalinkHref(rawHref)) continue;

    const link = absoluteUrl(a.href);
    if (seen.has(link)) continue;
    seen.add(link);

    const card = findCardRoot(a);
    const blob = getVisibleText(card) || getVisibleText(a);
    const anchorText = (a.textContent || '').trim();
    const title =
      anchorText ||
      blob.split(/[·•\n]/)[0]?.trim() ||
      blob.slice(0, 120) ||
      'Group post';

    const price =
      parsePriceFromText(blob) ??
      parsePriceFromText(anchorText) ??
      parsePriceFromText(a.getAttribute('aria-label') || '');

    const id = listingIdFromLink(link, 'group');

    out.push({
      id,
      title,
      description: blob,
      price,
      location: extractLocationHint(blob),
      link,
      source: 'group',
    });
  }

  return out;
}
