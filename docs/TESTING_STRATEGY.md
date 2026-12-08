# Testing Strategy — DailyEase 2.0

## 1. Test Stack Used
- **Unit Tests:** Node built-in `node:test` (`npm test` -> `tests/unit/calculators.test.js`, 13/13 passing) — zero extra dependencies required.
- **Browser Verification:** Headless Chrome CDP script verifying all 8 calculators, search, theme persistence, mobile menu, 5 viewports, and console errors.
- **Future Optional Expansion:** `@playwright/test` + `@axe-core/playwright` may be added in Phase 4+ if CI browser regression is needed.

---

## 2. Test Layers

### Unit Tests (`tests/unit/`)
- Pure calculation correctness against known hand-verified values.
- Boundary & edge cases: `0`, negative numbers, `NaN`, empty strings, `0%` interest, `100%` attendance.
- Rounding & Indian number formatting (`en-IN`).

### Integration Tests
- Form input -> calculation -> DOM result update.
- Reset button clears inputs and restores empty state.
- Copy button writes expected text.
- `localStorage` theme persistence and graceful fallback when storage is unavailable.

### End-to-End (E2E) Tests (`tests/e2e/`)
- Homepage loads with zero console errors.
- Navigation across categories, tools directory, and individual tool pages.
- Search modal filters and navigates to tools.
- Mobile viewport (375x812) layout has no horizontal overflow.
- Axe-core accessibility scan passes with 0 critical/serious violations.

---

## 3. Release Acceptance Criteria
- 100% unit test pass rate for all P0 calculators.
- `astro build` completes with 0 errors.
- E2E suite passes on desktop and mobile viewports with 0 console errors and 0 broken internal links.
