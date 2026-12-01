# Local validation report

Source and export revalidated: **2026-12-01**, America/Toronto. Browser and visual checks below were last run on **2026-10-23**; the website's HTML and CSS have not changed since those checks.

Result: **PASS — local implementation and source export validated.** The website has been published with approval at [GitHub Pages](https://delsorainc.github.io/delsora-website/). The live English and French HTML match the source and their assets are available. DNS configuration remains pending and has not been changed.

## Automated results

| Check | Result |
| --- | --- |
| `node scripts/validate.mjs` | 172 source checks passed |
| `node scripts/export-site.mjs` | 11 allowlisted public files prepared locally |
| `node scripts/validate.mjs --export` | 173 checks passed for both domain-root and `/delsora-website` exports, including exact export contents |
| `node --experimental-websocket scripts/browser-check.mjs` | 127 browser / HTTP / direct-file checks passed |
| `node --check` on all six `.mjs` tooling files | Passed |
| Separate Git root and branch | `D:/Dev/Business/DelsoraWebsite`, branch `main` |
| Git remote | `origin`: `https://github.com/delsorainc/delsora-website.git` |
| QA and staging exclusions | `.local/qa` and `.local/site` ignored by Git |

Local tooling environment: Windows, Node.js **21.7.3**, Git **2.54.0.windows.1**, installed Google Chrome in headless mode. Browser QA used Node's experimental WebSocket flag; Node 22+ is recommended for ongoing use. No npm packages were installed.

## Browser and responsive verification

Both `/` (English) and `/fr/` (French) passed at each width below: **16 language / viewport combinations**.

| Layout width | Use |
| --- | --- |
| 320 px | Narrow phone |
| 375 px | Phone |
| 390 px | Phone |
| 640 px | Narrow layout; also representative of a 1280 px window at 200% zoom |
| 768 px | Tablet |
| 1024 px | Small desktop / tablet landscape |
| 1440 px | Desktop |
| 1920 px | Wide desktop |

Checks confirmed no horizontal overflow, loaded styles and images, the correct document language, six focus areas, current-language markers, unclipped header links and usable language-link touch targets. Four complete-page screenshots were captured and visually inspected for desktop and phone layouts in both languages.

Interaction and accessibility checks covered first-Tab skip-link visibility, moving keyboard focus to the main content, navigation to each section, switching in both language directions, reduced-motion scrolling, text colour contrast against computed solid backgrounds, French content with JavaScript disabled, and a bilingual custom 404. The normal pages load no scripts.

The browser recorded **no runtime exceptions**, **no website cookies**, **no local/session storage**, and **no cross-origin website requests**. The preview server returned 404 instead of serving README, scripts or `.git/config`, redirected `/fr` to `/fr/`, accepted HEAD and rejected POST.

Direct-file regression checks also open the English HTML file through `file://` and click the home, current-language, header language-switch and footer language-switch links in both languages. The links now use explicit `index.html` filenames, avoiding Chrome's folder listings. These checks confirm that the expected page, styles and images load directly from disk as well as through HTTP.

## Source, content and deployment checks

Validation covers local asset and page links, fragment targets, image alt attributes and dimensions, unique IDs, document landmarks, titles, descriptions, viewport metadata, canonical URLs, reciprocal language alternatives, the sitemap, the primary domain and required notices. It also checks for scripts, forms, integrations, external resource dependencies, registered-mark symbols and common credential patterns in public files.

The English and French pages have equivalent section and focus-area structure: an introduction, six future focus areas and company identity. The standalone status section and its navigation link are removed; the brief development and availability notice remains beneath the introduction. A manual editorial review confirmed the development stage, lack of current commercial availability, corporate identity, trademark ownership notice and pending registration status. The application number and its dedicated detail row are omitted. Internal corporate planning details and target dates have been removed from both languages, metadata and repository documentation. See [the bilingual content review](CONTENT-REVIEW.md).

The domain-root public export is **34,728 bytes** (about 33.9 KiB), before server compression. Project-path exports add the path prefix to the generated error page's links. It contains static pages, shared CSS, three SVG assets, domain and search-engine files. The source repository, development scripts, documentation and browser artifacts are not in the export. The official Pages artifact action may omit dotfiles such as `.nojekyll`; Actions publishing does not need that marker.

The GitHub workflow is deliberately manual and restricted to `main`. It validates source and export before deployment and uses the `github-pages` environment. Its initial publication completed successfully on GitHub. Live checks identified root-relative 404 links on the project URL; the exporter now adapts those links using the provider's base-path metadata. Both root and project-path exports have passed local validation.

## Limits and remaining manual setup

- Chrome was tested locally; no claim is made of a complete assistive-technology, WCAG conformance or multi-browser audit.
- The 640 px test exercises narrow layout reflow; it is not a separate browser zoom or enlarged-system-font test.
- Corporate and trademark facts were supplied by the owner and were not independently verified in a registry.
- GitHub Actions publication, the live English and French pages, and HTTPS on the `github.io` URL have been verified. Custom-domain routing, custom-domain HTTPS and `.ca` redirects require authorized setup and have not been tested live.
- The local preview adds defensive HTTP headers. GitHub Pages controls production headers; the preview headers are not a promise about production.
- The dedicated repository is connected and initial website publication was authorized separately. The local commit identity uses the authenticated GitHub account's no-reply address. DNS / forwarding changes still require separate approval. Instructions are in [DEPLOYMENT.md](DEPLOYMENT.md).

Re-runnable browser details and screenshots are saved locally in `.local/qa/results.json`, `en-1440.png`, `en-375.png`, `fr-1440.png` and `fr-375.png`. They are ignored by Git. No preview server or browser launched by the completed checks is intentionally left running.
