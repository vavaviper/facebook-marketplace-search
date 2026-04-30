/**
 * Persist filters + seen listing ids via chrome.storage.local (with localStorage fallback).
 */
import type { FilterState } from '@/types/listing';
import { defaultFilters } from '@/types/listing';

const KEY_FILTERS = 'fmp_filters_v1';
const KEY_SEEN = 'fmp_seen_ids_v1';

function hasChromeStorage(): boolean {
  return typeof chrome !== 'undefined' && !!chrome.storage?.local;
}

export async function loadFilters(): Promise<FilterState> {
  try {
    if (hasChromeStorage()) {
      const data = await chrome.storage.local.get(KEY_FILTERS);
      const raw = data[KEY_FILTERS] as FilterState | undefined;
      return raw ? { ...defaultFilters, ...raw } : { ...defaultFilters };
    }
  } catch {
    /* fall through */
  }
  try {
    const raw = localStorage.getItem(KEY_FILTERS);
    if (raw) return { ...defaultFilters, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return { ...defaultFilters };
}

export async function saveFilters(filters: FilterState): Promise<void> {
  const payload = JSON.stringify(filters);
  if (hasChromeStorage()) {
    await chrome.storage.local.set({ [KEY_FILTERS]: filters });
    return;
  }
  localStorage.setItem(KEY_FILTERS, payload);
}

export async function loadSeenIds(): Promise<Set<string>> {
  try {
    if (hasChromeStorage()) {
      const data = await chrome.storage.local.get(KEY_SEEN);
      const arr = data[KEY_SEEN] as string[] | undefined;
      return new Set(arr ?? []);
    }
  } catch {
    /* fall through */
  }
  try {
    const raw = localStorage.getItem(KEY_SEEN);
    if (raw) return new Set(JSON.parse(raw) as string[]);
  } catch {
    /* ignore */
  }
  return new Set();
}

export async function saveSeenIds(ids: Set<string>): Promise<void> {
  const arr = [...ids];
  if (hasChromeStorage()) {
    await chrome.storage.local.set({ [KEY_SEEN]: arr });
    return;
  }
  localStorage.setItem(KEY_SEEN, JSON.stringify(arr));
}
