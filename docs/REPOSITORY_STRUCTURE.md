# Repository Structure — DailyEase 2.0

## Proposed Directory Tree

```text
dailyease-2/
├── docs/                           # Phase 0 & ongoing engineering documentation
├── public/                         # Static assets copied verbatim to dist/
│   ├── favicon.svg
│   ├── robots.txt
│   └── og-default.png
├── src/
│   ├── components/                 # Reusable Astro UI components
│   │   ├── common/                 # Header, Footer, Breadcrumb, SearchModal, ThemeToggle
│   │   ├── monetization/           # AdSlot.astro, AffiliateCard.astro (disabled by default)
│   │   └── tools/                  # Individual tool UI components (e.g., EmiCalculator.astro)
│   ├── content/                    # Markdown content collections (Guides & Workflows)
│   │   ├── guides/                 # Educational guides
│   │   └── workflows/              # Multi-tool workflow guides
│   ├── content.config.ts           # Astro Content Collections configuration
│   ├── data/                       # Central registries (Single Source of Truth)
│   │   ├── categories.js           # 6 core categories metadata
│   │   ├── tools.js                # Master tool registry
│   │   └── affiliates.js           # Structured affiliate records (inactive initially)
│   ├── layouts/                    # Page layouts (BaseLayout, ToolLayout, GuideLayout)
│   ├── lib/                        # Pure, DOM-free JavaScript logic
│   │   ├── calculators/            # Pure calculation modules (emi.js, gst.js, etc.)
│   │   └── utils/                  # format.js, validate.js, storage.js
│   ├── pages/                      # Astro file-based routing
│   │   ├── index.astro             # Homepage
│   │   ├── tools/
│   │   │   ├── index.astro         # Tools directory
│   │   │   └── [slug].astro        # Dynamic route for tool pages
│   │   ├── category/
│   │   │   └── [slug].astro        # Dynamic route for category pages
│   │   ├── guides/
│   │   ├── workflows/
│   │   ├── about.astro
│   │   ├── contact.astro
│   │   ├── privacy-policy.astro
│   │   ├── terms.astro
│   │   ├── affiliate-disclosure.astro
│   │   ├── search-index.json.js    # Build-time search index generator
│   │   └── 404.astro
│   └── styles/                     # Modern CSS design system
│       ├── tokens.css
│       ├── reset.css
│       ├── global.css
│       └── components.css
├── tests/                          # Automated tests
│   ├── unit/                       # Pure calculation & utility tests
│   └── e2e/                        # Playwright E2E & accessibility tests
├── astro.config.mjs                # Astro configuration
├── package.json                    # Dependencies & scripts
└── README.md                       # Project setup & contribution guide
```

---

## Directory Responsibilities & Dependencies

- **`src/lib/calculators/`**: Pure math/logic. Depends on `src/lib/utils/`. Depended on by `src/components/tools/` and `tests/unit/`.
- **`src/data/tools.js`**: Single source of truth for all tools. Depended on by `src/pages/index.astro`, `src/pages/tools/`, `src/pages/category/`, and `src/pages/search-index.json.js`.
- **`src/components/tools/`**: UI + DOM event binding for each tool. Depends on `src/lib/calculators/` and `src/styles/`.
- **`src/layouts/`**: Page shells. Depends on `src/components/common/` and `src/styles/`.
