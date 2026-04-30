/**
 * Content script entry: injects the React panel (Shadow DOM) and starts extraction + observer.
 */
import { startDomObserver } from '@/content/observer';
import { mountPanel } from '@/ui/mount';
import { useAppStore } from '@/state/store';

async function init(): Promise<void> {
  await useAppStore.getState().hydrateFromStorage();
  mountPanel();
  startDomObserver();
}

void init();
