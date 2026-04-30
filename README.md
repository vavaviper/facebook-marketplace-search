# Facebook Marketplace + Groups — Unified Search (Chrome MV3)

React + TypeScript + Vite + Tailwind + Zustand content script that scrapes Marketplace and Group feeds from the DOM (no Facebook API), normalizes listings, applies keyword/price filters and rule-based flags, and optionally runs a mock AI classifier.

## Setup

```bash
npm install
npm run build
```

Output loads from `dist/` (manifest + `content.js` + `background.js`).

## Load in Chrome

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. **Load unpacked** → select the `dist` folder

## How to use

1. Open Facebook Marketplace (or a buy/sell Group feed) in Chrome.
2. The floating **Marketplace companion** panel appears on the page.
3. Enter your intent in **Include** (example: `fall lease` or `used couch`).
4. Use filters for:
   - **Exclude** terms (remove unwanted listings)
   - **Min/Max price**
   - **Deal highlight**
   - **Hide rule-flagged** and **Hide low-quality listings**
5. Turn on:
   - **Intent matching (meaning-aware search)** to match related language (like `fall` with `September` or `4-month lease`).
   - **Prioritize what is new since your last visit** to surface fresh matches first.
6. Click **Mark all seen** when you finish reviewing results; new items on later visits are highlighted.
7. Optional: run **Run AI (mock)** to add AI labels (`legit`, `reseller`, `scam`) and filter by label.

## What this extension improves

- Treats search as ongoing intent, not a one-time query, so Marketplace feels more like a personalized feed.
- Improves relevance beyond exact keywords by handling meaning-level variations in phrasing.
- Filters or downranks likely low-quality / misleading posts with lightweight heuristics.
- Adds a "what's new since last visit" layer so you can quickly scan fresh, relevant listings.

## Dev

- `npm run build` — production bundles
- `npm run dev` — two watch processes (content + background); restart if one fails
- `npm run typecheck` — TypeScript

## Notes

- Selectors avoid brittle class names: links containing `/marketplace/item/` and `/groups/…/posts/…` (see `src/content/extractors/`).
- The floating panel mounts in a **Shadow DOM** (`src/ui/mount.tsx`) so Tailwind preflight stays isolated.
- Replace `mockClassifyListing` in `src/utils/ai.ts` with your API call; keep the same JSON shape.
- Filters and seen IDs persist via `chrome.storage.local` with a `localStorage` fallback (`src/utils/storage.ts`).
