# DELSORA™ corporate website

Bilingual pre-launch website for **LES ENTREPRISES DELSORA INC.**

Software products are under development and are not yet commercially available.

## Implementation

The website uses static HTML, CSS and SVG assets. It has no client-side JavaScript, external fonts, analytics, tracking, cookies or contact forms. Node.js is used for development and deployment tools only. No package installation or application build is required.

## Local preview

Use Node.js 22 or later. From the repository root, run:

```powershell
node scripts/serve.mjs
```

Open [English](http://127.0.0.1:4173/) or [Français](http://127.0.0.1:4173/fr/). Press **Ctrl+C** to stop the preview.

The preview server binds to loopback and serves only public website files. The main pages can also be opened directly through `index.html` and `fr/index.html`; use the HTTP preview to test routing and error pages.

## Project structure

| Path | Purpose |
| --- | --- |
| `index.html` | English page |
| `fr/index.html` | French page |
| `404.html` | Bilingual error page |
| `assets/` | Shared stylesheet and SVG artwork |
| `CNAME`, `robots.txt`, `sitemap.xml` | Domain and search-engine configuration |
| `scripts/` | Preview, validation and static export tools |
| `.github/workflows/pages.yml` | Manually triggered GitHub Pages deployment |
| `docs/` | Maintenance and deployment documentation |

## Validation

```powershell
node scripts/validate.mjs
node scripts/export-site.mjs
node scripts/validate.mjs --export
```

Optional browser checks require an installed Chrome or Edge:

```powershell
node scripts/browser-check.mjs
```

Generated exports and QA output are stored in `.local/`, which is excluded from Git. The exporter replaces `.local/site`; keep source edits outside that generated directory. Only files listed in `scripts/site-files.mjs` are included in the website export.

## Maintenance

- Update English and French content together and save files as UTF-8.
- Keep product availability statements accurate and use DELSORA™ branding.
- Preserve accessible headings, keyboard focus, language navigation and responsive layouts.
- Validate changes and inspect both languages before deployment.
- Keep credentials, personal information and confidential company material out of the repository.

## Deployment

Hosting uses GitHub Pages. In repository **Settings → Pages**, select **GitHub Actions** as the publishing source. To publish, open **Actions → Deploy corporate website (manual) → Run workflow** and select `main`.

The workflow validates the source, exports public files and deploys the export. Pushing a commit alone does not publish the website. The generated error page uses the deployment base path supplied by GitHub Pages.

The configured primary domain is `delsora.com`. DNS, HTTPS and redirects are managed separately from the static source. See [the deployment guide](docs/DEPLOYMENT.md) for configuration instructions.

## Trademark

DELSORA™ is a trademark of LES ENTREPRISES DELSORA INC. Registration pending.
