# UI/UX Design Specification — DailyEase 2.0

**Design Direction:** *Quiet Premium Utility* — calm, high-clarity, distraction-free, fast, and trustworthy.

---

## 1. Brand Personality & Visual System

- **Personality:** Calm, precise, respectful of user's time, zero visual noise.
- **Typography:**
  - **UI & Headings:** System UI stack (`system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`) or self-hosted `Inter` (variable woff2) for crisp legibility.
  - **Numeric Outputs:** `font-variant-numeric: tabular-nums` so numbers never jitter when typing.
- **Color Palette (CSS Custom Properties):**
  - **Light Theme:** Background `#F8FAFC`, Surface `#FFFFFF`, Border `#E2E8F0`, Text Primary `#0F172A`, Text Secondary `#475569`, Accent `#2563EB` (calm royal blue), Success `#16A34A`, Error `#DC2626`.
  - **Dark Theme:** Background `#0B1120`, Surface `#111827`, Border `#1F2937`, Text Primary `#F8FAFC`, Text Secondary `#94A3B8`, Accent `#3B82F6`.
- **Spacing & Radii:** 4px/8px base grid (`--space-1: 4px` to `--space-12: 48px`). Border radius: `8px` for inputs/buttons, `12px` for cards/result panels.

---

## 2. Core Components

- **Calculator Input:** Clear `<label>`, optional unit prefix/suffix (`₹`, `%`, `km`), `inputmode="decimal"` for mobile numeric keyboards, inline validation message below input.
- **Result Panel:** High-contrast card with primary metric highlighted, secondary breakdown rows, and two clear action buttons: **Copy Result** (with "Copied!" feedback) and **Reset**.
- **Search Interface:** Accessible modal/command bar triggered by header search button or `/` key, showing instant filtered results with keyboard arrow navigation.
- **Empty & Error States:** Helpful, plain-English messages (e.g., *"Enter a loan amount above ₹0 to see your monthly EMI."*).

---

## 3. Page Layouts

- **Homepage (`/`):** Compact hero with tagline + instant search bar -> Featured P0 Tools grid (2x4 on desktop, 1-col on mobile) -> 6 Category cards -> Privacy/Local-first trust strip.
- **Individual Tool Page (`/tools/[slug]/`):** Breadcrumbs -> Tool Title & 1-line summary -> 2-column split on desktop (Inputs left, Result Panel right; stacked on mobile) -> Non-intrusive `AdSlot` below tool -> Worked Examples, Formula & FAQs -> Related Tools.

---

## 4. Accessibility (WCAG 2.2 AA)
- Semantic HTML (`<main>`, `<nav>`, `<form>`, `<label for="...">` associated with every input).
- Minimum 4.5:1 text contrast, 3:1 UI component contrast.
- Visible `:focus-visible` outlines on all interactive elements and full keyboard navigation.
- `aria-live="polite"` on result panels for screen-reader announcements.
- Do not rely solely on color to communicate errors or success (pair with icons/text).
- `@media (prefers-reduced-motion: reduce)` disables transitions; no decorative animations that hurt usability.
- Prevent horizontal overflow on mobile (`320px+`); keep results readable on small screens.
