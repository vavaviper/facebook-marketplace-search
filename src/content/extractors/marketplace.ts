/**
 * Marketplace listing extraction via stable link pattern /marketplace/item/
 */
import type { Listing } from '@/types/listing';
import { listingIdFromLink } from '@/utils/id';
import { parsePriceFromText } from '@/utils/normalize';
import { absoluteUrl, extractLocationHint, findCardRoot, getVisibleText } from '@/content/extractors/common';

export function extractMarketplaceListings(root: ParentNode = document): Listing[] {
  const anchors = root.querySelectorAll<HTMLAnchorElement>('a[href*="/marketplace/item/"]');
  const seen = new Set<string>();
  const out: Listing[] = [];

  for (const a of anchors) {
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
      'Marketplace listing';

    const price =
      parsePriceFromText(blob) ??
      parsePriceFromText(anchorText) ??
      parsePriceFromText(a.getAttribute('aria-label') || '');

    const id = listingIdFromLink(link, 'marketplace');

    out.push({
      id,
      title,
      description: blob,
      price,
      location: extractLocationHint(blob),
      link,
      source: 'marketplace',
    });
  }

  return out;
}
