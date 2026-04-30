/**
 * Shared domain types for scraped listings and classification.
 */

export type ListingSource = 'marketplace' | 'group';

/** Normalized listing shape used across extraction, filters, and UI. */
export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number | null;
  location: string | null;
  link: string;
  source: ListingSource;
}

/** Rule-based tags from phrase matching (reseller / suspicious). */
export type RuleTag = 'reseller' | 'suspicious';

export interface AIClassification {
  label: 'legit' | 'reseller' | 'scam';
  confidence: number;
}

/** Listing enriched with optional rule + AI metadata for the panel. */
export interface EnrichedListing extends Listing {
  ruleTags: RuleTag[];
  aiClassification: AIClassification | null;
  /** Pre-normalized text used to avoid repeated normalization at filter time. */
  searchableText: string;
  /** True if this id was not in storage on last visit (optional feature). */
  isNew?: boolean;
  /** Lightweight quality score used for ranking/filtering noisy listings. */
  qualityScore?: number;
  /** Why this listing matched the user's intent (for trust/UX). */
  intentMatches?: string[];
}

export interface FilterState {
  /** Space or comma separated — all tokens must appear (after normalize). */
  includeKeywords: string;
  /** Any token match excludes the listing. */
  excludeKeywords: string;
  maxPrice: string;
  /** Hide listings unless price is at or below this (empty = no cap). */
  minPrice: string;
  /** Filter by AI label when AI has run. */
  aiLabelFilter: 'all' | 'legit' | 'reseller' | 'scam';
  /** Hide listings flagged by rules as suspicious/reseller. */
  hideRuleFlagged: boolean;
  /** Highlight deals at or below this price (optional UX). */
  dealThreshold: string;
  /** Enable meaning-based expansion for include keywords. */
  semanticIntent: boolean;
  /** Hide listings that look low quality or likely misleading. */
  hideLowQuality: boolean;
  /** Put newly discovered relevant listings first. */
  prioritizeNew: boolean;
}

export const defaultFilters: FilterState = {
  includeKeywords: '',
  excludeKeywords: '',
  maxPrice: '',
  minPrice: '',
  aiLabelFilter: 'all',
  hideRuleFlagged: false,
  dealThreshold: '',
  semanticIntent: true,
  hideLowQuality: false,
  prioritizeNew: true,
};
