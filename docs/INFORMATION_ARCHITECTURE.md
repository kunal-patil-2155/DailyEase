# Information Architecture — DailyEase 2.0

## 1. Navigation & Hierarchy

The site uses a shallow, predictable, SEO-friendly hierarchy:
- **Top-Level Navigation:** Home, Tools (`/tools/`), Categories dropdown/links, Guides (`/guides/`), About (`/about/`).
- **Utility Navigation:** Search trigger (Cmd/Ctrl+K or `/`), Theme Toggle (Light/Dark).
- **Footer Navigation:** Categories, Legal (Privacy Policy, Terms, Affiliate Disclosure), About, Contact.

---

## 2. Route Inventory

| Route Path | Page Type | Purpose |
|---|---|---|
| `/` | Homepage | Hero, instant search, featured P0 tools, 6 category cards, trust/privacy highlights. |
| `/tools/` | Tools Directory | Filterable/searchable directory of all active tools grouped by category. |
| `/category/[slug]/` | Category Page | Dedicated landing page for each of the 6 categories (e.g., `/category/money-finance/`). |
| `/tools/[slug]/` | Individual Tool Page | Interactive calculator/utility, worked examples, formula explanation, FAQs, related tools, ad slot. |
| `/workflows/` | Workflow Index | Curated multi-tool workflows (e.g., "Planning a Road Trip", "Semester Prep"). |
| `/workflows/[slug]/` | Workflow Page | Step-by-step guide linking relevant DailyEase tools in sequence. |
| `/guides/` | Guides Index | Educational articles explaining concepts behind tools (e.g., "How EMI Works in India"). |
| `/guides/[slug]/` | Educational Guide | Long-form, original educational content with internal links to relevant tools. |
| `/about/` | Static Page | Mission, local-first philosophy, team/creator info. |
| `/contact/` | Static Page | Contact email / feedback instructions (static, no backend form initially; or mailto/external form link). |
| `/privacy-policy/` | Legal Page | Local-first data handling, `localStorage` disclosure, DPDP Act alignment, future ad/analytics notice. |
| `/terms/` | Legal Page | Disclaimer (calculations are for informational purposes only), acceptable use. |
| `/affiliate-disclosure/` | Legal Page | Clear disclosure of affiliate links and editorial independence. |
| `/404` | Error Page | Helpful 404 with search bar and links to popular tools. |

---

## 3. Category Slugs
1. `money-finance` — Money & Finance
2. `student-life` — Student Life
3. `travel-vehicle` — Travel & Vehicle
4. `home-daily-life` — Home & Daily Life
5. `create-convert` — Create & Convert
6. `personal-productivity` — Personal Productivity
