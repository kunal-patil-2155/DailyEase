# Phase 1 Implementation Checklist — DailyEase 2.0

## Objective
Build the Astro foundation, design system, layouts, central registry, navigation, search, theme toggle, and static/legal pages.

## Completed Files & Components
- [x] `package.json`, `astro.config.mjs` (`output: 'static'`, `@astrojs/sitemap`), `.gitignore`, `.env.example`
- [x] `src/styles/`: `reset.css`, `tokens.css`, `global.css`, `components.css`
- [x] `src/layouts/`: `BaseLayout.astro`, `ToolLayout.astro`, `GuideLayout.astro`
- [x] `src/components/common/`: `Header.astro`, `Footer.astro`, `Button.astro`, `Card.astro`, `ToolCard.astro`, `Breadcrumb.astro`, `ThemeToggle.astro`, `SearchModal.astro`
- [x] `src/components/monetization/`: `AdSlot.astro` (disabled by default via `PUBLIC_ENABLE_ADS=false`)
- [x] `src/data/`: `categories.js`, `tools.js` (with `validateToolRegistry()`)
- [x] `src/lib/utils/`: `storage.js`, `format.js`, `validate.js`
- [x] `src/pages/`: `index.astro`, `tools/index.astro`, `category/[slug].astro`, `about.astro`, `contact.astro`, `privacy-policy.astro`, `terms.astro`, `affiliate-disclosure.astro`, `search-index.json.js`, `404.astro`
- [x] `public/`: `robots.txt`, `favicon.svg`

## Acceptance Criteria & Verification
- [x] `npm run build` (`astro build`) completes with 0 errors (14 pages + sitemap built).
- [x] Light/dark theme toggles and persists in `localStorage` without FOUC.
- [x] `SearchModal` lazy-fetches `search-index.json`, supports keyboard nav + `Escape`, and handles empty/error states.
- [x] Preview server returns 200 for all routes and 404 for unknown routes.
- [ ] Automated Playwright/Axe-core browser audit (deferred to Phase 2/3 when test runner is installed).

## Explicit Exclusions (Preserved)
- P0 calculators and `/tools/[slug]/` routes (Phase 2).
- Ads, analytics, and affiliate links (disabled).
- Vercel/GitHub production deployment (deferred).
