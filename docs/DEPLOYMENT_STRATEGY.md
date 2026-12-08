# Deployment & Maintenance Strategy — DailyEase 2.0

## 1. Version Control (GitHub)
- **Branching:** `main` (production-ready) + short-lived feature branches (`feat/emi-calculator`, `docs/phase-0`).
- **PR Checks:** Run `npm run build` and unit tests via GitHub Actions before merging to `main`.

## 2. Hosting & Build (Vercel)
- **Framework Preset:** Astro (Static Output `dist/`).
- **Build Command:** `npm run build`
- **Environment Variables:** `PUBLIC_SITE_URL` (for canonical URLs/sitemap), `PUBLIC_ENABLE_ADS=false` (default).
- **Preview Deployments:** Automatic Vercel preview URLs on every PR.

## 3. Post-Launch Readiness
- **Domain & DNS:** Configure custom domain in Vercel when ready.
- **Search Indexing:** Submit `sitemap-index.xml` to Google Search Console and Bing Webmaster Tools.
- **Monitoring & Rollback:** Use Vercel's instant deployment rollback if a production regression is detected.
