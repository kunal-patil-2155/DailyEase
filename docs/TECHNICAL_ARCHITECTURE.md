# Technical Architecture — DailyEase 2.0

## 1. Architecture Overview

DailyEase 2.0 is a **Static Site Generated (SSG)** web application built with **Astro**, **Vanilla JavaScript (ES Modules)**, and **Modern CSS**.

- **Zero-Backend:** All pages are pre-rendered to static HTML/CSS at build time.
- **Islands of Interactivity (Vanilla JS):** Astro ships zero JavaScript by default. Interactive tools load lightweight, page-specific vanilla JS modules (`<script>` in Astro components) that bind to DOM elements, call pure calculation functions, and update the UI.

---

## 2. Astro Configuration & Build

- **Output Mode:** `output: 'static'` (default in Astro).
- **Integrations:** `@astrojs/sitemap` for automatic `sitemap-index.xml` generation. No React/Vue/Tailwind integrations.
- **TypeScript:** Optional JSDoc or TypeScript for `.ts` calculation modules (Astro supports `.ts` natively without extra setup, or pure `.js` with JSDoc for beginner friendliness). *Recommendation:* Use clean `.js` with JSDoc types so a beginner developer needs zero TypeScript build debugging.

---

## 3. Component & Layout Architecture

Astro layouts use **component composition** (importing and wrapping with `BaseLayout.astro` via `<slot />`), not class-style inheritance.

- **Layouts (`src/layouts/`):**
  - `BaseLayout.astro`: Global HTML5 shell, `<head>` SEO/meta tags, inline theme-init script (prevents FOUC), Header, Footer, SearchModal, and `<slot />`.
  - `ToolLayout.astro`: Imports and wraps `BaseLayout.astro`. Provides breadcrumbs, tool header, `<slot />` for the interactive tool, worked examples, formula/FAQ section, related tools grid, and `AdSlot`.
  - `GuideLayout.astro`: Imports and wraps `BaseLayout.astro`. Provides article typography, table of contents, `<slot />` for markdown content, and related tools.
- **Content Collections (`src/content.config.ts`):**
  - Configured at `src/content.config.ts` (Astro Content Layer API) with simple Zod schemas for `guides` and `workflows` markdown collections. No complex CMS.
- **Components (`src/components/`):**
  - UI primitives (`Button.astro`, `Card.astro`, `Breadcrumb.astro`, `AdSlot.astro`, `ThemeToggle.astro`, `SearchModal.astro`).
  - Tool-specific UI (`src/components/tools/EmiCalculator.astro`, etc.) containing semantic HTML forms and a `<script>` tag importing the corresponding controller/engine.

---

## 4. JavaScript Module Structure

1. **Pure Calculation Engines (`src/lib/calculators/*.js`):**
   - Zero DOM dependencies.
   - Export pure functions: `calculateEmi(input) -> { ok, data, error }`.
   - Independently unit-testable in Node.js (`node:test` or Vitest).
2. **Shared Utilities (`src/lib/utils/`):**
   - `format.js`: `formatINR()`, `formatNumber()`, `formatPercent()`.
   - `validate.js`: `isPositiveNumber()`, `inRange()`, `sanitizeText()`.
   - `storage.js`: Safe `localStorage` wrapper with `try/catch` (handles private browsing/quota errors).
3. **DOM Controllers (`src/scripts/tools/*.js` or inline `<script>` in tool `.astro` files):**
   - Read form inputs, call pure calculation engine, render results or inline errors, handle Copy/Reset buttons.

---

## 5. CSS Organization

- `src/styles/tokens.css`: Color palette (light/dark), typography scale, spacing, radii, shadows.
- `src/styles/reset.css`: Modern minimal CSS reset.
- `src/styles/global.css`: Base typography, layout containers, utility classes.
- `src/styles/components.css`: Reusable form, button, card, and result-panel styles.
- Component-scoped `<style>` blocks in `.astro` files for layout-specific rules.

---

## 6. Search Architecture

- At build time, Astro generates a static JSON endpoint (`src/pages/search-index.json.js`) from `src/data/tools.js`, including **only** tools with `status: 'live'`.
- **Lazy Fetch & Cache:** Fetch `${import.meta.env.BASE_URL}search-index.json` only when the user first opens Search, then cache the parsed array in memory.
- **Resilience & UX:**
  - Respect Astro's configured `base` path.
  - Handle network/JSON failures gracefully (show a friendly fallback message; never break the page).
  - Support keyboard navigation (Up/Down arrows, Enter to open, `Escape` to close).
  - Display a clear empty-results state when no tools match.

---

## 7. Local Storage Architecture

- **Namespaced Keys:** All keys prefixed with `de_` (e.g., `de_theme`, `de_recent_tools`, `de_todo_items`).
- **Graceful Degradation:** `src/lib/utils/storage.js` wraps `localStorage` in `try/catch` to handle:
  - Storage unavailable (e.g., private browsing / disabled storage).
  - Invalid stored JSON (`JSON.parse` fallback to default).
  - Quota exceeded errors.
  - Missing or outdated stored data (schema/version check or safe defaults).
- **No IndexedDB:** Not used in Phase 1–2; reserved only if a future feature genuinely requires large local datasets.

---

## 8. Error Handling & Data Flow

```
User Input (DOM) 
  -> Input Sanitization & Validation (validate.js)
  -> Pure Calculation Engine (calculators/*.js)
  -> Structured Result { ok: true, data } OR { ok: false, error }
  -> DOM Renderer (updates result panel or inline error message)
```
