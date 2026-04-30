/**
 * Real-time filtering on normalized listing data + optional AI/rule metadata.
 */
import type { EnrichedListing, FilterState } from '@/types/listing';
import { normalizeText, parseKeywordTokens } from '@/utils/normalize';

const INTENT_SYNONYMS: Record<string, string[]> = {
  fall: ['autumn', 'sept', 'september', 'oct', 'october', 'nov', 'november'],
  spring: ['jan', 'january', 'feb', 'february', 'mar', 'march', 'apr', 'april', 'may'],
  summer: ['jun', 'june', 'jul', 'july', 'aug', 'august'],
  lease: ['sublet', 'sublease', 'room', 'rooms', 'housing', 'apartment', 'apt'],
  desk: ['table', 'workstation', 'office desk'],
  couch: ['sofa', 'loveseat', 'sectional'],
  bike: ['bicycle', 'road bike', 'mountain bike'],
  used: ['preowned', 'pre-owned', 'secondhand', 'second hand'],
};

function tokenMatchesIntent(haystack: string, token: string, semanticIntent: boolean): boolean {
  if (haystack.includes(token)) return true;
  if (!semanticIntent) return false;
  const aliases = INTENT_SYNONYMS[token] ?? [];
  return aliases.some((alias) => haystack.includes(alias));
}

export function getIntentMatches(haystack: string, includeTokens: string[]): string[] {
  const matched: string[] = [];
  for (const token of includeTokens) {
    if (haystack.includes(token)) {
      matched.push(token);
      continue;
    }
    const aliases = INTENT_SYNONYMS[token] ?? [];
    const aliasMatch = aliases.find((alias) => haystack.includes(alias));
    if (aliasMatch) matched.push(`${token}~${aliasMatch}`);
  }
  return matched;
}

function matchesInclude(haystack: string, includeTokens: string[], semanticIntent: boolean): boolean {
  if (includeTokens.length === 0) return true;
  return includeTokens.every((t) => tokenMatchesIntent(haystack, t, semanticIntent));
}

function matchesExclude(haystack: string, excludeTokens: string[]): boolean {
  if (excludeTokens.length === 0) return false;
  return excludeTokens.some((t) => haystack.includes(t));
}

export function applyFilters(
  listings: EnrichedListing[],
  filters: FilterState,
): EnrichedListing[] {
  const include = parseKeywordTokens(filters.includeKeywords);
  const exclude = parseKeywordTokens(filters.excludeKeywords);
  const maxP = filters.maxPrice.trim() ? Number(filters.maxPrice.replace(/,/g, '')) : NaN;
  const minP = filters.minPrice.trim() ? Number(filters.minPrice.replace(/,/g, '')) : NaN;
  const dealT = filters.dealThreshold.trim() ? Number(filters.dealThreshold.replace(/,/g, '')) : NaN;

  return listings.filter((l) => {
    const blob = l.searchableText || normalizeText(`${l.title} ${l.description}`);
    if (!matchesInclude(blob, include, filters.semanticIntent)) return false;
    if (matchesExclude(blob, exclude)) return false;

    if (filters.hideRuleFlagged && l.ruleTags.length > 0) return false;
    if (filters.hideLowQuality && (l.qualityScore ?? 0) < 0) return false;

    if (!Number.isNaN(maxP) && l.price !== null && l.price > maxP) return false;
    if (!Number.isNaN(minP) && l.price !== null && l.price < minP) return false;

    if (filters.aiLabelFilter !== 'all') {
      if (!l.aiClassification || l.aiClassification.label !== filters.aiLabelFilter) return false;
    }

    // dealThreshold is only for highlighting in UI, not filtering — unless you want:
    void dealT;

    return true;
  });
}

export function rankListingsForFeed(
  listings: EnrichedListing[],
  filters: FilterState,
  order: 'asc' | 'desc' | 'none',
): EnrichedListing[] {
  const out = [...listings];
  out.sort((a, b) => {
    if (filters.prioritizeNew) {
      const newDelta = Number(Boolean(b.isNew)) - Number(Boolean(a.isNew));
      if (newDelta !== 0) return newDelta;
    }

    const qualityDelta = (b.qualityScore ?? 0) - (a.qualityScore ?? 0);
    if (qualityDelta !== 0) return qualityDelta;

    if (order !== 'none') {
      const ap = a.price ?? (order === 'asc' ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY);
      const bp = b.price ?? (order === 'asc' ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY);
      return order === 'asc' ? ap - bp : bp - ap;
    }
    return 0;
  });
  return out;
}

/** Sort by price ascending; nulls last. */
export function sortByPrice(listings: EnrichedListing[], order: 'asc' | 'desc'): EnrichedListing[] {
  const copy = [...listings];
  copy.sort((a, b) => {
    const ap = a.price ?? (order === 'asc' ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY);
    const bp = b.price ?? (order === 'asc' ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY);
    return order === 'asc' ? ap - bp : bp - ap;
  });
  return copy;
}
