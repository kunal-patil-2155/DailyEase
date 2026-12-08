# Data Contracts & Central Tool Registry — DailyEase 2.0

## 1. Single Source of Truth

All navigation cards, category pages, search index entries, related tools, and sitemaps derive from `src/data/tools.js` and `src/data/categories.js`. No tool metadata is hardcoded in templates.

---

## 2. Category Schema (`src/data/categories.js`)

```js
/**
 * @typedef {Object} Category
 * @property {string} id - Unique slug (e.g., 'money-finance')
 * @property {string} name - Display name (e.g., 'Money & Finance')
 * @property {string} description - Short SEO & card description
 * @property {string} icon - Inline SVG icon identifier
 * @property {number} order - Display order on homepage
 */
```

---

## 3. Tool Registry Schema (`src/data/tools.js`)

```js
/**
 * @typedef {'P0' | 'P1' | 'P2' | 'P3'} Priority
 * @typedef {'live' | 'beta' | 'coming-soon'} ToolStatus
 *
 * @typedef {Object} ToolEntry
 * @property {string} id - Unique identifier & URL slug (e.g., 'emi-calculator')
 * @property {string} name - Display title (e.g., 'EMI Calculator')
 * @property {string} categoryId - Foreign key to Category.id
 * @property {string} shortDescription - 1-2 line card summary
 * @property {string[]} keywords - Search keywords (e.g., ['loan', 'home loan', 'interest', 'bank'])
 * @property {string[]} relatedToolIds - Array of 2-4 related ToolEntry.id values
 * @property {Priority} priority - P0..P3 classification
 * @property {ToolStatus} status - Only 'live' tools are rendered in production routes/search
 * @property {boolean} featured - Whether shown on homepage featured grid
 * @property {Object} seo
 * @property {string} seo.title - Page <title>
 * @property {string} seo.description - Meta description (140-160 chars)
 */
```

---

## 4. Registry Integrity & Build-Time Validation

To prevent broken links or accidental exposure of unfinished tools:
- Every `ToolEntry.id` must be unique.
- Every `categoryId` must exist in `src/data/categories.js`.
- Every `relatedToolIds` entry must reference a valid `ToolEntry.id`.
- **Live-Only Filter:** Only tools with `status === 'live'` appear in production navigation, homepage grids, category pages, and `search-index.json`. `coming-soon` tools are excluded from interactive routes.
- **Validation Script:** A lightweight registry validation check runs during unit tests / pre-build to verify these invariants without adding runtime overhead.

---

## 5. Workflow & Guide Frontmatter Schema (`src/content.config.ts`)

- **Guides (`src/content/guides/*.md`):** `title`, `description`, `publishedAt`, `updatedAt`, `categoryId`, `relatedToolIds[]`.
- **Workflows (`src/content/workflows/*.md`):** `title`, `description`, `steps[]` (each step: `title`, `toolId`, `note`).
