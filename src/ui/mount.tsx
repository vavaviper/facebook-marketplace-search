/**
 * Mounts the React panel inside a closed Shadow DOM boundary so Tailwind
 * preflight does not clash with Facebook’s global styles.
 */
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/ui/App';
import panelCss from '@/ui/panel.css?inline';

const HOST_ID = 'fmp-unified-search-root';

export function mountPanel(): void {
  if (document.getElementById(HOST_ID)) return;

  const host = document.createElement('div');
  host.id = HOST_ID;
  host.style.position = 'fixed';
  host.style.bottom = '16px';
  host.style.right = '16px';
  host.style.zIndex = '2147483647';
  host.style.pointerEvents = 'auto';
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = panelCss;
  shadow.appendChild(style);

  const rootEl = document.createElement('div');
  rootEl.className = 'fmp-panel-root';
  shadow.appendChild(rootEl);

  const root = createRoot(rootEl);
  root.render(createElement(App));
}
