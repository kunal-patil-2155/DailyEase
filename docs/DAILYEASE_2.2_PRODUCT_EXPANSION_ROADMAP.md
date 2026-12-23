# DailyEase 2.2 — Product Expansion & Growth Roadmap

**Date:** 2026-12-23  
**Baseline:** DailyEase 2.1 (`feat/dailyease-2.1f-final-quality-assessment`, 39 tools, 6 categories, Astro 5 SSG + Vanilla JS ES Modules + Modern CSS, 100% local processing, ₹0 operating cost)

---

## 1. Existing Product Baseline
- **Live Tools (39):** 25+ calculators (EMI, GST, Percentage, Discount, Attendance, CGPA, Fuel Cost, Unit Converter, SIP, SI, CI, FD, Salary, Marks %, Grade, Exam Countdown, Mileage, Trip Budget, Expense Splitter, Electricity, Appliance, Paint, Room Area, Age, Date Difference), 5 productivity/text tools (Word Counter, Text Utilities, To-Do List, Habit Tracker, Deadline Planner), 2 Image Studio tools (Batch Compressor, Batch Resizer), 1 Exam Document Studio (UPSC CSE, SSC, JEE Main, NEET UG, CUET UG, MHT-CET 2026), 5 PDF Studio tools (Splitter & Page Organizer, Merger, Compressor, PDF to JPG, JPG to PDF), and 1 Advanced QR Studio.
- **Architecture:** Astro 5 SSG, Vanilla JS ES modules, `localStorage` (`de_calc_history`, `de_todo_items`, `de_habits`, `de_deadlines`), `sessionStorage` (`handoff.js`), PWA (`public/sw.js`), monetization disabled (`PUBLIC_ENABLE_ADS=false`, `PUBLIC_ENABLE_AFFILIATES=false`).

---

## 2. Competitor Research & Opportunities
- **India Finance & Tax:** Cleartax, Groww, BankBazaar — strong calculators, but ad-heavy or lead-gen gated (phone/email popups). Opportunity: clean, account-free, instant Indian tax/freelancer tools.
- **Business & Freelancer:** Zoho Invoice, Canva, small PDF sites — often require sign-up or watermark free exports. Opportunity: 100% local GST Invoice Generator & Payslip/Receipt Generator.
- **Developer & Text Utilities:** JSONLint, Regex101, SmallSEOTools — cluttered with display ads. Opportunity: fast, offline-ready Case Converter, JSON Formatter, Password Generator.
- **Health & Lifestyle:** Calculator.net — dated UI, US-centric. Opportunity: clean BMI/BMR/Water Intake calculators with metric/Indian context.

---

## 3. Candidate Tools & Weighted Prioritization (16 Candidates)
Weights: Search Demand (25%), User Usefulness (20%), Competitive Opportunity (15%), SEO Potential (15%), Feasibility (10%), Privacy/Offline (10%), Maintenance (5%).

| Rank | Candidate Tool | Category | Weighted Score | Priority |
|---:|---|---|---:|---|
| 1 | **GST Invoice Generator (PDF)** | Business & Finance | **92 / 100** | **P1** |
| 2 | **Income Tax Regime Comparator (Old vs New FY 2025-26)** | Money & Finance | **90 / 100** | **P1** |
| 3 | **HRA Exemption Calculator** | Money & Finance | **88 / 100** | **P1** |
| 4 | **Password & Passphrase Generator** | Create & Convert | **86 / 100** | **P1** |
| 5 | **BMI & Ideal Weight Calculator** | Home & Daily Life | **84 / 100** | **P2** |
| 6 | **JSON Formatter & Validator** | Create & Convert | **82 / 100** | **P2** |
| 7 | **Pomodoro Focus Timer** | Personal Productivity | **80 / 100** | **P2** |
| 8 | **PPF & NPS Calculator** | Money & Finance | **79 / 100** | **P2** |
| 9 | **Gratuity Calculator (India)** | Money & Finance | **77 / 100** | **P2** |
| 10 | **Base64 / URL Encoder-Decoder** | Create & Convert | **75 / 100** | **P2** |
| 11 | **Rent Receipt Generator (PDF)** | Business & Finance | **74 / 100** | **P2** |
| 12 | **Calorie / BMR Calculator** | Home & Daily Life | **72 / 100** | **Future** |
| 13 | **Markdown to HTML/PDF** | Create & Convert | **71 / 100** | **Future** |
| 14 | **Freelance Hourly/Project Rate Calculator** | Money & Finance | **70 / 100** | **Future** |
| 15 | **CSV to JSON / Table Viewer** | Create & Convert | **68 / 100** | **Future** |
| 16 | **UPI QR Payment Link Generator** | Create & Convert | **66 / 100** | **Future** |

---

## 4. Product-Level Improvements (P0)
1. **Recent Tools & Favorites (Local-Only):** Store last 5 used tools and pinned favorites in `localStorage` (`de_recent_tools`, `de_favorites`) with zero account required.
2. **Search & Discovery:** Add keyboard shortcut (`/`) to focus search and show category pills in search results.
3. **Privacy & Offline Badges:** Surface a consistent `"100% Local • No Upload"` badge on all Document, Image, PDF, and QR tools.

---

## 5. Phased Implementation Roadmap
- **Phase 2.2A (P0 + Top 3 P1 Tools — Recommended First Phase):**
  1. **P0:** Recent Tools & Favorites (`localStorage`) + `"100% Local"` privacy badge.
  2. **P1-1:** **Income Tax Regime Comparator (Old vs New)** — pure JS tax slab engine, zero dependencies, high Indian search intent.
  3. **P1-2:** **HRA Exemption Calculator** — pure JS (`min(actual HRA, rent - 10% basic, 50%/40% basic)`), zero dependencies.
  4. **P1-3:** **GST Invoice Generator (PDF)** — reuses lazy-loaded `pdf-lib` to generate clean, unwatermarked GST invoices locally.
- **Phase 2.2B (Secondary Expansion):** Password Generator, BMI Calculator, JSON Formatter, Pomodoro Timer, PPF/NPS Calculator.
- **Phase 2.2C (Future):** Rent Receipt Generator, Markdown to PDF, UPI QR Payment Link Generator.

---

## 6. Architecture, Cost & Risks
- **Architecture:** 100% Astro SSG + Vanilla JS ES modules + Modern CSS; zero backend, zero paid APIs, `PUBLIC_ENABLE_ADS=false`, `PUBLIC_ENABLE_AFFILIATES=false`.
- **Risks:** Tax slab changes require annual `lastVerified` updates (mitigated by explicit FY labels and official `incometax.gov.in` links).

---

## 7. Recommended First Development Phase
Start with **Phase 2.2A**: **Recent Tools & Favorites (P0)** + **Income Tax Regime Comparator**, **HRA Exemption Calculator**, and **GST Invoice Generator (PDF)**.
