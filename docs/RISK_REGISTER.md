# Risk Register — DailyEase 2.0

| Risk | Probability | Impact | Prevention | Detection | Mitigation |
|---|---|---|---|---|---|
| **Calculation inaccuracy** (e.g., EMI/GST rounding) | Medium | High | Document formulas; separate pure math from UI; write unit tests for edge cases. | Automated unit tests + manual spot-checks. | Fix formula in `src/lib/calculators/` and deploy hotfix. |
| **Thin/duplicate SEO content** | Medium | High | Require worked examples, formulas, and unique FAQs on every tool page. | Manual content review before launch. | Expand or consolidate thin pages. |
| **Layout shift (CLS) from future ads** | Medium | Medium | Reserve explicit `min-height` in `AdSlot.astro`; keep ads disabled by default. | Lighthouse / Core Web Vitals audit. | Adjust container CSS dimensions. |
| **XSS via user input** | Low | High | Never use `innerHTML` with user input; use `textContent`; enforce strict CSP. | Code review + security lint. | Patch DOM renderer immediately. |
| **Scope creep (building all 34 tools at once)** | High | High | Strict P0–P3 prioritization; ship 8 P0 tools first. | Phase gate reviews. | Defer P1/P2 tools to post-launch. |
| **Dependency bloat / maintenance burden** | Low | Medium | Use Astro + Vanilla JS + Modern CSS; zero UI frameworks. | `package.json` review on PRs. | Remove unused packages. |
