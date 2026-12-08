# Monetization Architecture — DailyEase 2.0

**Status:** Preparation Complete — **All monetization disabled by default.**  

---

## 1. Core Principles
- Free to use, account-free, local-first, and useful when ads/affiliates are unavailable or blocked.
- Revenue components never appear inside calculator input forms or cover calculation results.
- Zero active ad scripts, publisher IDs, affiliate links, tracking pixels, or cookies in the current build.

---

## 2. Centralized Configuration (`src/lib/config/monetization.js`)
Controlled via `.env` / environment variables (all default to `false` and fail safely if missing or invalid):
- `PUBLIC_ENABLE_ADS` (`'true'` to enable; default `'false'`)
- `PUBLIC_ENABLE_AFFILIATES` (`'true'` to enable; default `'false'`)
- `PUBLIC_DISABLED_AD_PLACEMENTS` (comma-separated placement IDs to disable individually)
- `PUBLIC_DISABLED_AFFILIATE_SECTIONS` (comma-separated section IDs to disable individually)

**Excluded Pages (never monetized):** `/privacy-policy/`, `/terms/`, `/affiliate-disclosure/`, `/contact/`, `/404`.

---

## 3. Display Advertising (`AdSlot.astro`)
- **Approved Placements:** `home-between` (Homepage between Featured Tools and Categories), `category-between` (Category pages), `tool-below` (below calculator workspace), `guide-inline` (Educational guides).
- **Responsive & CLS-Safe:** Supports `format` (`'horizontal'`, `'rectangle'`, `'responsive'`) and `viewport` (`'all'`, `'desktop'`, `'mobile'`). Reserves explicit `min-height` when enabled; renders **zero DOM** and **zero network requests** when disabled.

---

## 4. Affiliate Marketing (`src/data/affiliates.js` + `AffiliateSection.astro` + `AffiliateCard.astro`)
- **Centralized Registry (`src/data/affiliates.js`):** Starts empty (`AFFILIATES = []`). Build/test validation (`validateAffiliateRegistry()`) verifies category existence, `https://` destination/affiliate URLs, and disclosure metadata before any item can be `active: true`.
- **Safe Outbound Links:** `rel="sponsored noopener noreferrer"`, `target="_blank"`, and explicit disclosure badge + `AffiliateDisclosure.astro` linking to `/affiliate-disclosure/`.

---

## 5. Privacy-Conscious Revenue Measurement Strategy
- **Current State:** Zero analytics, zero fingerprinting, zero tracking cookies, zero calculator-input transmission.
- **Future Integration Requirements:**
  - **Ad Impressions & Clicks:** Provided natively by the approved display ad network dashboard once integrated.
  - **Affiliate Clicks & Conversions:** Referral conversions require merchant/affiliate-network reporting; privacy-conscious outbound click counts (without PII or calculator inputs) would require an explicitly approved, cookie-free analytics or provider integration later.

---

## 6. Future Provider Readiness Requirements (Pre-Activation)
### Display Advertising
- Registered publisher account (e.g., Google AdSense — not applied/approved yet), custom domain verification, `ads.txt` if required by the chosen provider, official policy review (refer to the provider's current official documentation), privacy policy & DPDP/consent review, and explicit approval before setting `PUBLIC_ENABLE_ADS=true`.

### Affiliate Marketing
- Merchant/network registration and approval, genuine verified `https://` product & affiliate URLs, ongoing link/price accuracy maintenance, visible disclosures alongside every recommendation, and explicit approval before setting `PUBLIC_ENABLE_AFFILIATES=true`.
