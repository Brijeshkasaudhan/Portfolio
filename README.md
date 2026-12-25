# Brijesh Kasaudhan — Developer Portfolio

Production-ready, editorial dark-first developer portfolio engineered for zero-config static deployment on **GitHub Pages**.

## Highlights
- **Single Source of Truth:** All profile, project, experience, education, certification, and skill data is cleanly typed in `src/data/portfolio.ts`.
- **Live GitHub Enrichment:** Hydrates repository stars, languages, and updated dates from the GitHub REST API with a `sessionStorage` cache and verified build-time fallback snapshot.
- **Live Portfolio Visitor Counter:** Uses `countapi.mileshilliard.com` (zero-auth, CORS-enabled JSON API) with `sessionStorage` deduplication so refreshes in the same session do not inflate visits, plus `localStorage` fallback caching.
- **Bespoke System Architecture Diagrams:** Custom theme-aware inline SVG schematics for the flagship case studies (`RAG Chatbot`, `Employee Task Manager`, and `Smart Parking Management System`).
- **Accessible Native `<dialog>` Overlays:** Case Study drawer/modal and `Cmd+K` / `Ctrl+K` Command Palette with keyboard navigation, Escape/light-dismiss support (including Safari fallback), and pure-CSS scroll containment.
- **Modern Dark / Light Theming:** Uses `<meta name="color-scheme">` + CSS `light-dark()` with an inline FOUC-prevention script and system preference option.
- **Self-Hosted Variable Typography:** Bundled `Newsreader` (optical-size editorial serif), `Geist`, and `Geist Mono` variable fonts via `@fontsource-variable` for razor-sharp rendering and zero layout shift on GitHub Pages.

## Local Development

```bash
npm install
npm run dev
```

Build and verify:

```bash
npm run lint
npm run build
npm run preview
```

## Replacing Your Resume PDF

Replace `public/resume.pdf` with your original PDF file (e.g., `Brijesh_Kasaudhan_Resume (4).pdf` renamed to `resume.pdf`) and commit/push. The **Download Resume** buttons automatically resolve it relative to `import.meta.env.BASE_URL`.

## Optional Visitor Counter Overrides

You can optionally configure build-time environment variables (e.g., in GitHub Actions repository variables):
- `VITE_COUNTER_API_URL` — Custom CountAPI-compatible base URL (default: `https://countapi.mileshilliard.com/api/v1`)
- `VITE_GOATCOUNTER_CODE` — Switch to a GoatCounter public JSON counter (`https://<CODE>.goatcounter.com/counter/TOTAL.json`)

## Zero-Config GitHub Pages Deployment

1. Push this repository to GitHub (works as either `Brijeshkasaudhan.github.io` or any project repo like `portfolio`).
2. In **Settings → Pages → Build and deployment**, select **GitHub Actions**.
3. Every push to `main` automatically runs `.github/workflows/deploy.yml`, computes the Vite `base` path from `GITHUB_REPOSITORY`, lints, builds, and deploys to GitHub Pages.
