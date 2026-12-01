# DELSORA™ corporate website

An independent, bilingual, pre-launch website for **LES ENTREPRISES DELSORA INC.**

Published on GitHub Pages: [English](https://delsorainc.github.io/delsora-website/) · [Français](https://delsorainc.github.io/delsora-website/fr/). Custom-domain and redirect setup remains pending; DNS has not been changed.

Project location: `D:\Dev\Business\DelsoraWebsite`. All website source, assets, tools, documentation, local previews and QA output belong here. This project has its own Git repository and no relationship or dependency on any private software repository. Do not relocate it without approval.

The implementation is static HTML, shared CSS and local SVG assets. The published site contains **no JavaScript**, packages, external fonts, analytics, cookies, contact forms, tracking or third-party integrations. Node.js is used only for local tooling and deployment preparation; visitors need no JavaScript.

## Preview locally on Windows

Use PowerShell, Git for Windows and Node.js 22 or later. There is no `npm install` or compilation step.

```powershell
Set-Location -LiteralPath 'D:\Dev\Business\DelsoraWebsite'
node scripts/serve.mjs
```

Open [English](http://127.0.0.1:4173/) or [Français](http://127.0.0.1:4173/fr/). Stop with **Ctrl+C**. For another port, run `node scripts/serve.mjs 4174`.

The server binds only to loopback and serves an explicit public-file allowlist. It does not expose the repository, documentation or development scripts. You can also open `D:\Dev\Business\DelsoraWebsite\index.html` or `D:\Dev\Business\DelsoraWebsite\fr\index.html` directly. Home and language links explicitly include `index.html` so Chrome opens the page instead of a folder listing. Use HTTP to test routing and the custom error page. Keep the production canonical URLs and sitemap as `/` and `/fr/`.

## Files

| Path | Purpose |
| --- | --- |
| `index.html` | English home page, canonical path `/` |
| `fr/index.html` | Equivalent French page, canonical path `/fr/` |
| `404.html` | Bilingual error page; intended for a domain-root deployment |
| `assets/styles.css` | Shared responsive, accessible styling and print rules |
| `assets/mark.svg`, `assets/favicon.svg` | Original DELSORA graphic and browser icon |
| `assets/geometry.svg` | Original abstract illustration; no product design depicted |
| `CNAME` | Primary domain reference: `delsora.com` |
| `.nojekyll`, `robots.txt`, `sitemap.xml` | Static hosting and search-engine configuration |
| `scripts/site-files.mjs` | Exact list of files permitted in the public export |
| `scripts/serve.mjs` | Local preview server using Node built-ins |
| `scripts/validate.mjs` | Source and deployment-export checks |
| `scripts/browser-check.mjs` | Optional Chrome / Edge layout and interaction checks |
| `scripts/export-site.mjs` | Prepare `.local/site` without uploading anything |
| `scripts/generate-geometry.mjs` | Optional reproduction of the abstract SVG artwork |
| `.github/workflows/pages.yml` | GitHub Pages deployment, triggered manually only |
| `docs/DEPLOYMENT.md` | GitHub, DNS, HTTPS, `.www` and `.ca` setup |
| `docs/CONTENT-REVIEW.md` | English / French consistency and maintenance guidance |
| `docs/VALIDATION.md` | Local verification results and limitations |
| `.gitignore`, `.gitattributes` | Exclusions and cross-platform line endings |

`.local/` is ignored by Git. It contains only local staging, screenshots, browser QA profiles and reports. It is never uploaded as a whole. The workflow uploads **only `.local/site`**, which contains the 11 explicitly permitted public files.

## Run checks

```powershell
node scripts/validate.mjs
node scripts/export-site.mjs
node scripts/validate.mjs --export
node scripts/browser-check.mjs
```

The optional browser check requires an installed Chrome or Edge. It opens an isolated, headless browser, starts and stops its own loopback preview server, and saves screenshots and `results.json` to `.local/qa`. It does not access an existing browser profile. If needed, select an installed browser for this PowerShell session:

```powershell
$env:DELSORA_BROWSER = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
node scripts/browser-check.mjs
```

The implementation was also tested with the locally available Node.js 21.7.3 using `node --experimental-websocket scripts/browser-check.mjs`. Prefer Node 22+ for ongoing maintenance. No browser automation package or browser download is required.

The export script replaces only the fixed `.local/site` staging folder. It never edits source files or deploys. Do not place work you wish to keep in that generated staging folder.

For a project-path deployment, the workflow automatically supplies `DELSORA_BASE_PATH` from GitHub Pages metadata. The exporter adjusts only the generated error page's root links; source files remain suitable for a domain-root deployment. To check that variant locally, set `$env:DELSORA_BASE_PATH = '/delsora-website'`, run the export and export validation, then clear it with `Remove-Item Env:DELSORA_BASE_PATH`. Run the export again with the variable cleared to restore the domain-root version.

## Edit and maintain

1. Edit both `index.html` and `fr/index.html` in UTF-8. Keep the content equivalent; consult `docs/CONTENT-REVIEW.md`.
2. Make shared design changes in `assets/styles.css`. Keep local resources self-hosted.
3. Preserve semantic headings, visible keyboard focus, skip links, language labels, sufficient contrast and reduced-motion behaviour.
4. Run the checks and inspect both languages on desktop and mobile. Review screenshots at their original size.
5. Refresh the export after edits. Commit the source, not `.local/`.
6. After explicit publication approval, push to the dedicated repository and manually run the Pages workflow. Pushing alone does not trigger it.

Review the website whenever the business status changes. Keep internal corporate planning and policies out of both the public website and this repository, which may become public. Update availability, notices and both languages only from confirmed company information. Update the copyright year as needed; it is intentionally static.

The artwork is decorative conceptual geometry, not a software screenshot or an unreleased technical design. Its generator is optional; the checked-in SVG is sufficient to serve the site. No personal address, phone number, email address, API key or private product source is included.

The site itself sets no cookies or browser storage. Hosting infrastructure may process normal request logs; this statement is not a claim that the eventual hosting provider processes no visitor data.

## Git and deployment

A separate local Git repository uses `main`. Its `origin` is [delsorainc/delsora-website](https://github.com/delsorainc/delsora-website). Source uploads use the authenticated GitHub account's no-reply commit address, keeping a personal email out of the public commit metadata.

The initial website publication was authorized and completed through GitHub Pages. The workflow runs manually; a source push does not trigger it. **DNS changes and domain redirects still require explicit approval.** Follow [the deployment guide](docs/DEPLOYMENT.md) for the custom domain, HTTPS, `www.delsora.com`, and HTTPS redirects for `delsora.ca` and `www.delsora.ca`.

All static source and assets can be maintained and redeployed independently. There are no services, secrets or application infrastructure to migrate.
