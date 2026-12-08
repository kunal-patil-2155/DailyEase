# Phase 0.1 Changelog — DailyEase 2.0

| Document | Correction | Reason |
|---|---|---|
| `TECHNICAL_ARCHITECTURE.md` | Replaced "extends BaseLayout" with Astro component composition (`<slot />`). | Astro layouts compose via component imports, not class inheritance. |
| `TECHNICAL_ARCHITECTURE.md` | Updated content config path to `src/content.config.ts`. | Matches Astro's Content Layer API convention. |
| `TECHNICAL_ARCHITECTURE.md` | Added lazy-fetch, in-memory caching, `BASE_URL` respect, keyboard nav, `Escape` close, and failure fallback to Search. | Prevents wasted bandwidth and ensures search never breaks the site. |
| `TECHNICAL_ARCHITECTURE.md` | Documented `localStorage` error cases (unavailable, invalid JSON, quota, outdated data) and confirmed no IndexedDB. | Ensures graceful degradation in private/restricted browsers. |
| `REPOSITORY_STRUCTURE.md` | Updated `src/content/config.ts` to `src/content.config.ts`. | Consistency with `TECHNICAL_ARCHITECTURE.md`. |
| `TOOL_SPECIFICATIONS.md` | Added missing P0 specs: Discount Calculator, CGPA Calculator, Unit Converter. | All 8 P0 tools now have complete 10-part specifications. |
| `TOOL_SPECIFICATIONS.md` | Added GST `supplyType` (Intra-state CGST+SGST / Inter-state IGST) and legal-rate disclaimer. | Essential for Indian GST accuracy and liability clarity. |
| `TOOL_SPECIFICATIONS.md` | Standardized result envelope, 6 error codes, numeric validation rules, and no-intermediate-rounding rule. | Ensures consistent, testable, beginner-friendly calculation modules. |
| `DATA_CONTRACTS.md` | Added registry integrity rules, live-only filtering, and `src/content.config.ts` reference. | Prevents broken links or unfinished tools leaking into production. |
| `UI_UX_SPECIFICATION.md` | Added semantic HTML, label association, non-color error/success indicators, and mobile overflow prevention. | Strengthens WCAG 2.2 AA compliance. |
| `TESTING_STRATEGY.md` | Standardized on `vitest` + `@playwright/test` + `@axe-core/playwright`; dropped 100% coverage target. | Keeps testing lightweight and focused on correctness. |
| `IMPLEMENTATION_ROADMAP.md` | Clarified Phase 1 scope and explicit exclusion of P0 calculators. | Prevents Phase 1 scope creep. |
