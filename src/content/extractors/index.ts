/**
 * Aggregates extractors by page context (pathname).
 */
import type { Listing } from '@/types/listing';
import { extractGroupListings } from '@/content/extractors/groups';
import { extractMarketplaceListings } from '@/content/extractors/marketplace';

export function isMarketplaceContext(): boolean {
  return location.pathname.includes('/marketplace');
}

export function isGroupContext(): boolean {
  return location.pathname.includes('/groups/');
}

/** Extract listings relevant to the current URL (Marketplace, Groups, or both when applicable). */
export function extractListingsForPage(root: ParentNode = document): Listing[] {
  const out: Listing[] = [];
  if (isMarketplaceContext()) {
    out.push(...extractMarketplaceListings(root));
  }
  if (isGroupContext()) {
    out.push(...extractGroupListings(root));
  }
  return out;
}
