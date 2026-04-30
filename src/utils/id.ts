/**
 * Stable id from URL + source (dedupes same link seen multiple times in DOM).
 */
import type { ListingSource } from '@/types/listing';

export function listingIdFromLink(link: string, source: ListingSource): string {
  try {
    const u = new URL(link, 'https://www.facebook.com');
    return `${source}:${u.pathname}${u.search}`;
  } catch {
    return `${source}:${link}`;
  }
}
