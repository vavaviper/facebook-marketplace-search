/**
 * Rule-based heuristics for reseller / suspicious listings.
 * Extend RESELLER_OR_SUSPICIOUS as you learn patterns from real feeds.
 */
import type { RuleTag } from '@/types/listing';
import { normalizeText } from '@/utils/normalize';

const RESELLER_OR_SUSPICIOUS: { phrase: string; tag: RuleTag }[] = [
  { phrase: 'brand new', tag: 'reseller' },
  { phrase: 'multiple available', tag: 'reseller' },
  { phrase: 'firm price', tag: 'suspicious' },
  { phrase: 'not used', tag: 'reseller' },
  { phrase: 'bulk', tag: 'reseller' },
  { phrase: 'cash only', tag: 'suspicious' },
  { phrase: 'wiring', tag: 'suspicious' },
];

export function classifyByRules(combinedText: string): RuleTag[] {
  const n = normalizeText(combinedText);
  const tags = new Set<RuleTag>();
  for (const { phrase, tag } of RESELLER_OR_SUSPICIOUS) {
    if (n.includes(phrase)) tags.add(tag);
  }
  return [...tags];
}

/**
 * Lightweight quality score for filtering/downranking noisy or misleading posts.
 * Positive means likely useful; negative means likely low quality.
 */
export function scoreListingQuality(
  combinedText: string,
  price: number | null,
  ruleTags: RuleTag[],
): number {
  const n = normalizeText(combinedText);
  let score = 0;

  if (price !== null && price > 0 && price < 1000) score += 1;
  if (price !== null && price >= 4000) score -= 1;

  if (n.includes('used') || n.includes('second hand') || n.includes('secondhand')) score += 1;
  if (n.includes('pickup') || n.includes('negotiable') || n.includes('obo')) score += 1;
  if (n.includes('brand new') || n.includes('sealed') || n.includes('retail')) score -= 1;
  if (n.includes('deposit only') || n.includes('dm for price') || n.includes('message for price')) {
    score -= 1;
  }
  if (n.length < 30) score -= 1;

  if (ruleTags.includes('reseller')) score -= 1;
  if (ruleTags.includes('suspicious')) score -= 2;

  return score;
}
