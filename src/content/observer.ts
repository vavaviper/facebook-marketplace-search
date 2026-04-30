/**
 * Watches DOM mutations (infinite scroll / feed updates) and triggers extraction.
 */
import { extractListingsForPage } from '@/content/extractors';
import { useAppStore } from '@/state/store';

const DEBOUNCE_MS = 400;

export function startDomObserver(): () => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  const pendingRoots = new Set<ParentNode>();

  const run = (roots: ParentNode[]) => {
    const merged = new Map<string, ReturnType<typeof extractListingsForPage>[number]>();
    for (const root of roots) {
      const raw = extractListingsForPage(root);
      for (const listing of raw) merged.set(listing.id, listing);
    }
    if (merged.size > 0) {
      useAppStore.getState().mergeExtracted([...merged.values()]);
    }
  };

  const schedule = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      const roots = pendingRoots.size > 0 ? [...pendingRoots] : [document];
      pendingRoots.clear();
      run(roots);
    }, DEBOUNCE_MS);
  };

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.target instanceof Element) pendingRoots.add(m.target);
      m.addedNodes.forEach((n) => {
        if (n instanceof Element) pendingRoots.add(n);
      });
    }
    schedule();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  // Initial pass after paint
  pendingRoots.add(document);
  schedule();

  return () => {
    if (timer) clearTimeout(timer);
    observer.disconnect();
  };
}
