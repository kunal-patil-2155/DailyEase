# SEO & Content Strategy — DailyEase 2.0

## 1. Technical SEO

- **URL Strategy:** Clean, lowercase, hyphenated, trailing-slash URLs (`/tools/emi-calculator/`, `/category/money-finance/`).
- **Metadata & Canonical URLs:** Every page renders unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, and Open Graph tags via `BaseLayout.astro`.
- **Sitemap & Robots:** `@astrojs/sitemap` generates `sitemap-index.xml` automatically; `public/robots.txt` allows indexing and points to the sitemap.
- **Structured Data (JSON-LD):**
  - `WebApplication` / `SoftwareApplication` schema on tool pages.
  - `BreadcrumbList` schema on all nested pages.
  - `FAQPage` schema on tool pages with genuine FAQs.

---

## 2. Content Quality Standards (Anti-Thin-Content)

Every P0 tool page must include **original, genuinely useful** supporting content below the calculator:
1. **Plain-English Explanation:** What the calculation does and when to use it in India.
2. **Formula & Assumptions:** Transparent math (e.g., reducing balance for EMI, 75% UGC norm for Attendance).
3. **Worked Example:** A concrete, realistic Indian example (e.g., ₹10,00,000 loan at 8.5% for 20 years).
4. **3–4 Focused FAQs:** Answering real user questions, not keyword-stuffed filler.

---

## 3. Educational Guides (`/guides/`)
- Long-form, evergreen guides (e.g., *"Understanding GST Slabs in India"*, *"How College Attendance Percentages Work"*) that link naturally to the corresponding calculators.
