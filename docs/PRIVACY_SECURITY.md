# Privacy & Security Architecture — DailyEase 2.0

## 1. Local-First Privacy Model

- **Zero Server-Side Data:** All calculations execute 100% in the user's browser. Financial amounts, student marks, and personal checklists never leave the device.
- **Data Minimization:** No user accounts, no email collection, no analytics/tracking in Phase 1.
- **Browser Storage (`localStorage`):** Used strictly for non-sensitive preferences (`de_theme`, `de_recent_tools`) and optional local-only productivity tools (e.g., To-do List).
- **IndexedDB:** Not needed for P0/P1; reserved only if future P2 tools store large local datasets.

---

## 2. Indian Privacy Context (DPDP Act, 2023)

- Because DailyEase 2.0 collects **no personal data** on any server in its initial release, it minimizes compliance surface area.
- **Legal Review Required:** Before enabling third-party display advertising (e.g., Google AdSense) or analytics, legal/policy review is required for cookie consent, privacy policy updates, and Digital Personal Data Protection (DPDP) Act notice requirements.

---

## 3. Application Security

- **XSS Prevention:** Never use `innerHTML` with user-provided strings. Use `textContent` and `createElement()` for all dynamic DOM updates.
- **Content Security Policy (CSP):** Configure strict headers in `vercel.json` (e.g., `default-src 'self'`, `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`). Relax `script-src`/`frame-src` only when an approved ad provider is explicitly enabled.
- **Dependency Security:** Minimal npm dependencies (Astro + dev/test tools only). Run `npm audit` in CI.
- **Service Worker:** Not used in Phase 1 to avoid stale-cache bugs and security complexity.
