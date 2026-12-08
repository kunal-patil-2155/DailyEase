# Product Requirements Document (PRD) — DailyEase 2.0

**Version:** 1.0 (Phase 0 Specification)  
**Status:** Draft for Approval  
**Target Market:** India (English, initial release)  

---

## 1. Product Vision

**DailyEase 2.0** (*"Everyday problems. One simple place to solve them."*) is a lightweight, privacy-conscious, local-first web utility platform designed to help people calculate, plan, convert, create, and organize everyday tasks without sign-ups, bloat, or intrusive tracking.

---

## 2. Target Users & User Problems

### Target Users (Initial Market: India)
1. **Salaried Professionals & Freelancers:** Need quick financial calculations (EMI, GST, discounts, percentages) and simple invoicing/date utilities.
2. **College & School Students:** Need academic tracking (CGPA, attendance percentage, marks/grades, exam countdowns).
3. **Commuters & Travelers:** Need fuel cost, mileage, and trip expense splitting.
4. **Homeowners & Everyday Consumers:** Need electricity cost estimates, room/paint calculations, and unit/measurement conversions.

### Core User Problems
- Existing utility sites are cluttered with aggressive pop-ups, heavy JavaScript, and misleading "Calculate" buttons.
- Many tools require unnecessary account creation or send sensitive personal/financial inputs to unknown servers.
- Indian-specific contexts (₹ formatting, Lakh/Crore numbering, GST slabs, 75% attendance rules, Indian CGPA/percentage conventions) are often poorly supported on generic global sites.

---

## 3. Product Objectives

1. **Speed & Simplicity:** Instant, zero-latency client-side calculations with clean, distraction-free UI.
2. **Privacy-First:** 100% local-first execution; no backend database, no user accounts, no server-side storage of user inputs.
3. **Maintainability:** Built with Astro + Vanilla JavaScript + Modern CSS so a beginner-to-intermediate developer can maintain and extend it easily.
4. **Sustainable Monetization Readiness:** Architected for future display ads and affiliate links without compromising core UX or layout stability (CLS).

---

## 4. Approved Requirements vs. Recommendations

| Area | Approved Requirement | Phase 0 Recommendation |
|---|---|---|
| **Framework** | Astro (Static Site Generation) | Use Astro v4/v5 with zero-JS by default; hydrate/load vanilla JS modules only on interactive pages. |
| **Frontend JS** | Vanilla JavaScript | Use ES Modules (`<script type="module">` or Astro bundled scripts) with strict separation between pure calculation logic and DOM manipulation. |
| **Styling** | Modern CSS | Use CSS Custom Properties (design tokens), CSS Grid/Flexbox, and `@layer` / scoped styles. No Tailwind or CSS-in-JS. |
| **Backend / DB** | None initially | All calculations run in-browser. Use `localStorage` for user preferences (theme, recent tools) and optional local persistence (e.g., checklists). |
| **AI Integration** | Excluded | Strictly excluded from Phase 0–2. |
| **Monetization** | Display Ads + Affiliate | Disabled by default in dev/initial build; abstract behind `AdSlot` and `AffiliateCard` components for clean future activation. |

---

## 5. Core User Journeys

1. **Direct Tool Lookup (Search/SEO):** User searches Google for "EMI calculator India" -> lands on `/tools/emi-calculator/` -> enters loan amount, interest rate, tenure -> sees instant monthly EMI, total interest, and amortization summary -> copies or resets.
2. **Category Browsing:** User visits `/` -> clicks "Money & Finance" -> browses finance tools -> selects "GST Calculator".
3. **In-Site Search:** User presses `/` or clicks Search -> types "fuel" -> selects "Fuel Cost Calculator" -> calculates trip fuel cost.
4. **Local Productivity:** User opens "To-do List" or "Travel Checklist" -> adds items -> data persists in `localStorage` across refreshes without login.

---

## 6. Functional & Non-Functional Requirements

### Functional Requirements
- **FR-1:** Central tool registry driving homepage cards, category pages, search index, and related tools.
- **FR-2:** Real-time or instant-submit calculation with clear input validation and inline error messages.
- **FR-3:** Standardized result actions: Copy result, Reset inputs, and (where applicable) Shareable URL parameters or Print-friendly view.
- **FR-4:** Light and Dark theme toggle persisted in `localStorage`.
- **FR-5:** Client-side instant search across tool titles, descriptions, and keywords.

### Non-Functional Requirements
- **NFR-1 (Performance):** Core Web Vitals: LCP < 1.5s, INP < 100ms, CLS < 0.05.
- **NFR-2 (Accessibility):** WCAG 2.2 AA compliance (keyboard navigation, ARIA labels, 4.5:1 contrast, reduced motion support).
- **NFR-3 (Privacy):** Zero PII collected; no third-party tracking scripts without explicit approval.
- **NFR-4 (Responsiveness):** Mobile-first design supporting 320px to 1440px+ viewports.

---

## 7. Feature Prioritization (P0 – P3)

### P0: Initial Release (8 Core Tools — Quality over Quantity)
Selected for high daily utility in India, clear deterministic math, and zero external API dependencies:
1. **EMI Calculator** (Money & Finance) — High search demand in India; demonstrates structured numeric output.
2. **GST Calculator** (Money & Finance) — Essential for Indian freelancers/shoppers (inclusive/exclusive GST).
3. **Percentage Calculator** (Money & Finance) — Universal daily utility.
4. **Discount Calculator** (Money & Finance) — High consumer utility.
5. **Attendance Calculator** (Student Life) — Huge demand among Indian college students (75% rule).
6. **CGPA Calculator** (Student Life) — Core student utility.
7. **Fuel Cost Calculator** (Travel & Vehicle) — High everyday relevance for commuters.
8. **Unit Converter** (Create & Convert) — Essential daily utility (length, weight, temperature, area).

### P1: Next Priority (Fast Follow)
- Compound Interest Calculator, Marks Calculator, Grade Calculator, Exam Countdown, Mileage Calculator, Date Calculator, QR Code Generator (client-side SVG/Canvas), To-do List, Text Utilities.

### P2: Later Expansion
- Budget Planner, Savings Goal Planner, Expense Planner, Study Planner, Trip Budget Calculator, Expense Splitter, Electricity Cost Estimator, Appliance Consumption Calculator, Paint Quantity Calculator, Room Area Calculator, Measurement Converter, Invoice Generator, Travel Checklist, Habit Tracker, Deadline Planner, Personal Checklists.

### P3: Experimental / Optional
- Multi-currency live rates (requires external API — violates no-backend/no-external-API initial constraint unless static/manual), advanced PDF exports.

---

## 8. Out-of-Scope (Initial Release)
- User authentication / accounts / cloud sync.
- Backend APIs or server-side databases.
- AI chatbots or LLM-powered features.
- Multi-language localization (Hindi/regional languages deferred to future phase).
- Live stock/crypto/forex tickers.
