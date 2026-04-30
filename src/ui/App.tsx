/**
 * Floating unified results panel: filters, sort, listing rows, AI + rule highlights.
 */
import { useMemo } from 'react';
import type { EnrichedListing } from '@/types/listing';
import { useAppStore, type SortOrder } from '@/state/store';

function formatPrice(n: number | null): string {
  if (n === null) return '—';
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(n);
}

function rowStyle(l: EnrichedListing, dealMax: number | null): string {
  const parts = ['rounded-lg', 'border-2', 'p-3', 'mb-2', 'bg-white', 'shadow-sm'];
  if (l.aiClassification?.label === 'scam' || l.ruleTags.includes('suspicious')) {
    parts.push('border-red-500', 'ring-1', 'ring-red-200');
  } else if (l.aiClassification?.label === 'reseller' || l.ruleTags.includes('reseller')) {
    parts.push('border-amber-400', 'ring-1', 'ring-amber-100');
  } else if (dealMax !== null && l.price !== null && l.price <= dealMax) {
    parts.push('border-emerald-500', 'ring-1', 'ring-emerald-100');
  } else {
    parts.push('border-slate-200');
  }
  if (l.isNew) parts.push('ring-2', 'ring-blue-300');
  return parts.join(' ');
}

export function App(): JSX.Element {
  const listings = useAppStore((s) => s.listings);
  const filters = useAppStore((s) => s.filters);
  const sortOrder = useAppStore((s) => s.sortOrder);
  const aiRunning = useAppStore((s) => s.aiRunning);
  const highlightNew = useAppStore((s) => s.highlightNew);

  const setFilters = useAppStore((s) => s.setFilters);
  const resetFilters = useAppStore((s) => s.resetFilters);
  const setSortOrder = useAppStore((s) => s.setSortOrder);
  const setHighlightNew = useAppStore((s) => s.setHighlightNew);
  const runAiBatch = useAppStore((s) => s.runAiBatch);
  const markAllSeen = useAppStore((s) => s.markAllSeen);
  const getFilteredListings = useAppStore((s) => s.getFilteredListings);

  const displayed = useMemo(() => {
    void listings;
    void filters;
    void sortOrder;
    return getFilteredListings();
  }, [getFilteredListings, listings, filters, sortOrder]);

  const dealMax = filters.dealThreshold.trim()
    ? Number(filters.dealThreshold.replace(/,/g, ''))
    : NaN;
  const dealMaxOk = !Number.isNaN(dealMax) ? dealMax : null;

  return (
    <div className="w-[min(100vw-2rem,440px)] max-h-[min(100vh-2rem,620px)] flex flex-col rounded-2xl border border-pink-100 bg-gradient-to-b from-rose-50 via-white to-violet-50 shadow-2xl overflow-hidden">
      <header className="shrink-0 px-4 py-3 border-b border-pink-100 bg-white/80 backdrop-blur">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-base font-semibold text-slate-900">Marketplace companion</h1>
          <span className="text-xs rounded-full bg-violet-100 text-violet-800 px-2 py-0.5">
            {displayed.length} shown
          </span>
        </div>
        <p className="text-xs text-slate-600 mt-1">
          Ongoing intent tracking with new listing highlights.
        </p>
      </header>

      <div className="shrink-0 p-3 space-y-2 border-b border-pink-100 bg-white/70 max-h-[320px] overflow-y-auto">
        <label className="block text-xs font-medium text-slate-700">Include (all tokens)</label>
        <input
          className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
          placeholder="e.g. ikea desk"
          value={filters.includeKeywords}
          onChange={(e) => setFilters({ includeKeywords: e.target.value })}
        />
        <label className="block text-xs font-medium text-slate-700">Exclude (any token)</label>
        <input
          className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
          placeholder='e.g. "girls only", female only'
          value={filters.excludeKeywords}
          onChange={(e) => setFilters({ excludeKeywords: e.target.value })}
        />
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">Max price</label>
            <input
              className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
              inputMode="decimal"
              placeholder="e.g. 200"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ maxPrice: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Min price</label>
            <input
              className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
              inputMode="decimal"
              placeholder="optional"
              value={filters.minPrice}
              onChange={(e) => setFilters({ minPrice: e.target.value })}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">Deal highlight ≤</label>
            <input
              className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
              inputMode="decimal"
              placeholder="e.g. 25"
              value={filters.dealThreshold}
              onChange={(e) => setFilters({ dealThreshold: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">AI filter</label>
            <select
              className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm bg-white"
              value={filters.aiLabelFilter}
              onChange={(e) =>
                setFilters({ aiLabelFilter: e.target.value as typeof filters.aiLabelFilter })
              }
            >
              <option value="all">All</option>
              <option value="legit">Legit</option>
              <option value="reseller">Reseller</option>
              <option value="scam">Scam</option>
            </select>
          </div>
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-700">
          <input
            type="checkbox"
            checked={filters.hideRuleFlagged}
            onChange={(e) => setFilters({ hideRuleFlagged: e.target.checked })}
          />
          Hide rule-flagged (reseller / suspicious)
        </label>
        <label className="flex items-center gap-2 text-xs text-slate-700">
          <input
            type="checkbox"
            checked={highlightNew}
            onChange={(e) => setHighlightNew(e.target.checked)}
          />
          Highlight new (vs saved seen IDs)
        </label>
        <label className="flex items-center gap-2 text-xs text-slate-700">
          <input
            type="checkbox"
            checked={filters.semanticIntent}
            onChange={(e) => setFilters({ semanticIntent: e.target.checked })}
          />
          Intent matching (meaning-aware search)
        </label>
        <label className="flex items-center gap-2 text-xs text-slate-700">
          <input
            type="checkbox"
            checked={filters.hideLowQuality}
            onChange={(e) => setFilters({ hideLowQuality: e.target.checked })}
          />
          Hide low-quality listings
        </label>
        <label className="flex items-center gap-2 text-xs text-slate-700">
          <input
            type="checkbox"
            checked={filters.prioritizeNew}
            onChange={(e) => setFilters({ prioritizeNew: e.target.checked })}
          />
          Prioritize what is new since your last visit
        </label>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            className="rounded-full bg-violet-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-violet-500"
            onClick={() => void runAiBatch()}
            disabled={aiRunning || listings.length === 0}
          >
            {aiRunning ? 'Running AI…' : 'Run AI (mock)'}
          </button>
          <button
            type="button"
            className="rounded-full border border-violet-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-violet-50"
            onClick={() => void markAllSeen()}
          >
            Mark all seen
          </button>
          <button
            type="button"
            className="rounded-full border border-violet-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-violet-50"
            onClick={() => resetFilters()}
          >
            Reset filters
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-600">Sort:</span>
          <select
            className="rounded border border-slate-300 px-2 py-1 text-xs bg-white"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as SortOrder)}
          >
            <option value="none">None</option>
            <option value="price_asc">Price ↑</option>
            <option value="price_desc">Price ↓</option>
          </select>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-3 bg-transparent">
        {displayed.length === 0 ? (
          <p className="text-sm text-slate-500">
            No listings yet. Open Marketplace or a Group feed and scroll — items appear as the page
            loads.
          </p>
        ) : (
          displayed.map((l) => (
            <div key={l.id} className={rowStyle(l, dealMaxOk)}>
              <div className="flex items-start justify-between gap-2">
                <a
                  href={l.link}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-blue-700 hover:underline break-words"
                >
                  {l.title}
                </a>
                <span className="shrink-0 text-sm font-semibold text-slate-900">
                  {formatPrice(l.price)}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span
                  className={`rounded px-1.5 py-0.5 font-medium ${
                    l.source === 'marketplace'
                      ? 'bg-indigo-100 text-indigo-800'
                      : 'bg-violet-100 text-violet-800'
                  }`}
                >
                  {l.source}
                </span>
                {l.location && <span>{l.location}</span>}
                {l.ruleTags.length > 0 && (
                  <span className="text-amber-800">rules: {l.ruleTags.join(', ')}</span>
                )}
                {l.qualityScore !== undefined && (
                  <span className={l.qualityScore < 0 ? 'text-rose-700' : 'text-emerald-700'}>
                    quality: {l.qualityScore < 0 ? 'low' : l.qualityScore > 1 ? 'high' : 'medium'}
                  </span>
                )}
                {l.intentMatches && l.intentMatches.length > 0 && (
                  <span className="rounded bg-fuchsia-100 text-fuchsia-800 px-1.5 py-0.5">
                    intent: {l.intentMatches.slice(0, 2).join(', ')}
                  </span>
                )}
                {l.aiClassification && (
                  <span className="text-slate-700">
                    AI: {l.aiClassification.label} ({Math.round(l.aiClassification.confidence * 100)}
                    %)
                  </span>
                )}
                {l.isNew && <span className="text-blue-700 font-medium">new</span>}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
