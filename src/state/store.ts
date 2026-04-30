/**
 * Zustand store: listings, filters, AI results, seen ids, UI sort order.
 */
import { create } from 'zustand';
import type { AIClassification, EnrichedListing, FilterState, Listing } from '@/types/listing';
import { defaultFilters } from '@/types/listing';
import { applyFilters, getIntentMatches, rankListingsForFeed } from '@/utils/filters';
import { listingIdFromLink } from '@/utils/id';
import { mockClassifyListing } from '@/utils/ai';
import { classifyByRules, scoreListingQuality } from '@/utils/scamDetection';
import { normalizeText, parseKeywordTokens } from '@/utils/normalize';
import { loadFilters, loadSeenIds, saveFilters, saveSeenIds } from '@/utils/storage';

export type SortOrder = 'price_asc' | 'price_desc' | 'none';

function enrichListing(raw: Listing, existingAi: AIClassification | null | undefined): EnrichedListing {
  const combined = `${raw.title} ${raw.description}`;
  const searchableText = normalizeText(combined);
  const ruleTags = classifyByRules(combined);
  const qualityScore = scoreListingQuality(combined, raw.price, ruleTags);
  return {
    ...raw,
    searchableText,
    ruleTags,
    qualityScore,
    aiClassification: existingAi ?? null,
  };
}

interface AppState {
  listings: EnrichedListing[];
  filters: FilterState;
  sortOrder: SortOrder;
  seenIds: Set<string>;
  highlightNew: boolean;
  aiRunning: boolean;
  /** Merge extracted raw listings with enrichment + existing AI cache. */
  mergeExtracted: (raw: Listing[]) => void;
  setFilters: (partial: Partial<FilterState>) => void;
  resetFilters: () => void;
  setSortOrder: (s: SortOrder) => void;
  setHighlightNew: (v: boolean) => void;
  /** Run mock (or real) AI on all current listings. */
  runAiBatch: () => Promise<void>;
  /** Persist filters + seen ids. */
  hydrateFromStorage: () => Promise<void>;
  markAllSeen: () => Promise<void>;
  getFilteredListings: () => EnrichedListing[];
}

const aiCache = new Map<string, AIClassification>();
let persistFiltersTimer: ReturnType<typeof setTimeout> | null = null;

function persistFiltersSoon(filters: FilterState): void {
  if (persistFiltersTimer) clearTimeout(persistFiltersTimer);
  persistFiltersTimer = setTimeout(() => {
    persistFiltersTimer = null;
    void saveFilters(filters);
  }, 250);
}

export const useAppStore = create<AppState>((set, get) => ({
  listings: [],
  filters: { ...defaultFilters },
  sortOrder: 'none',
  seenIds: new Set(),
  highlightNew: true,
  aiRunning: false,

  mergeExtracted: (raw) => {
    set((state) => {
      const byId = new Map(state.listings.map((l) => [l.id, l]));
      const { seenIds, highlightNew } = state;
      for (const r of raw) {
        const id = r.id || listingIdFromLink(r.link, r.source);
        const prev = byId.get(id);
        const mergedRaw: Listing = { ...r, id };
        const ai = prev?.aiClassification ?? aiCache.get(id) ?? null;
        const enriched = enrichListing(mergedRaw, ai);
        const isNew = highlightNew && !seenIds.has(id);
        byId.set(id, { ...enriched, isNew });
      }
      return { listings: [...byId.values()] };
    });
  },

  setFilters: (partial) => {
    set((s) => {
      const filters = { ...s.filters, ...partial };
      persistFiltersSoon(filters);
      return { filters };
    });
  },

  resetFilters: () => {
    const filters = { ...defaultFilters };
    persistFiltersSoon(filters);
    set({ filters });
  },

  setSortOrder: (sortOrder) => set({ sortOrder }),

  setHighlightNew: (highlightNew) =>
    set((state) => ({
      highlightNew,
      listings: state.listings.map((l) => ({
        ...l,
        isNew: highlightNew && !state.seenIds.has(l.id),
      })),
    })),

  runAiBatch: async () => {
    if (get().aiRunning) return;
    set({ aiRunning: true });
    try {
      const listings = get().listings;
      for (const l of listings) {
        const result = await mockClassifyListing({
          title: l.title,
          description: l.description,
          price: l.price,
          source: l.source,
        });
        aiCache.set(l.id, result);
        set((state) => ({
          listings: state.listings.map((x) =>
            x.id === l.id ? { ...x, aiClassification: result } : x,
          ),
        }));
      }
    } finally {
      set({ aiRunning: false });
    }
  },

  hydrateFromStorage: async () => {
    const [filters, seenIds] = await Promise.all([loadFilters(), loadSeenIds()]);
    set({ filters: { ...defaultFilters, ...filters }, seenIds });
  },

  markAllSeen: async () => {
    const ids = new Set(get().listings.map((l) => l.id));
    const merged = new Set([...get().seenIds, ...ids]);
    await saveSeenIds(merged);
    set((state) => ({
      seenIds: merged,
      listings: state.listings.map((l) => ({ ...l, isNew: false })),
    }));
  },

  getFilteredListings: () => {
    const { listings, filters, sortOrder } = get();
    const includeTokens = parseKeywordTokens(filters.includeKeywords);
    const out = applyFilters(listings, filters).map((listing) => ({
      ...listing,
      intentMatches: getIntentMatches(listing.searchableText, includeTokens),
    }));
    const order = sortOrder === 'price_asc' ? 'asc' : sortOrder === 'price_desc' ? 'desc' : 'none';
    return rankListingsForFeed(out, filters, order);
  },
}));
