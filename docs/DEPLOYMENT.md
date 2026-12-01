# Deployment guide — Windows and GitHub Pages

Prepared on 2026-10-23; repository and publication status updated on 2026-12-01. The dedicated repository is [delsorainc/delsora-website](https://github.com/delsorainc/delsora-website), and the existing checkout's `origin` is configured to its HTTPS Git URL. The website is published at [the GitHub Pages URL](https://delsorainc.github.io/delsora-website/). Custom-domain and DNS changes remain future manual actions.

## Approval boundary

Creating a remote repository, pushing code, deploying a public site and changing DNS each require the owner's explicit authorization. Commands below are instructions for that approved work, not a record of completed actions. The supplied workflow runs only through `workflow_dispatch`; it has no push or pull-request trigger.

The owner has created the dedicated repository and separately authorized its connection, source upload and initial GitHub Pages publication. For this existing checkout, skip repository creation and `git remote add origin`; use the configured remote. DNS changes and domain redirects still require separate approval.

## 1. Prepare a dedicated repository

GitHub Free supports Pages from public repositories. Use a new repository such as `delsora-website`, containing only this website. Review the material and commit identity before making either public. Private software repositories must remain separate. [GitHub Pages overview](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

This is a corporate information site. Do not add SaaS delivery, checkout or subscription functionality to this Pages deployment; reassess hosting before changing that scope. [GitHub Pages usage limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

After approval, create an **empty public** repository in the intended GitHub account or organization. Do not initialize it with a README, license or `.gitignore` because these source files already exist locally.

The local repository is already initialized on `main`. Choose the commit name and email deliberately; a GitHub no-reply address can avoid exposing a personal email. Replace all uppercase placeholders before running:

```powershell
Set-Location -LiteralPath 'D:\Dev\Business\DelsoraWebsite'
git config --local user.name 'YOUR_PREFERRED_COMMIT_NAME'
git config --local user.email 'YOUR_GITHUB_NOREPLY_EMAIL'
node scripts/validate.mjs
git status --short
git add .
git diff --cached --stat
git diff --cached
git commit -m 'Add bilingual DELSORA pre-launch corporate website'
git remote add origin 'https://github.com/YOUR_OWNER/delsora-website.git'
git push -u origin main
```

Review staged files before the commit; no `.local/`, private source or credentials should be present. Authenticate through Git Credential Manager or GitHub's supported sign-in. Never embed a token in the remote URL, a script or a file. These instructions do not require access to other projects.

## 2. Enable manual GitHub Pages deployment

After publication is authorized:

1. In the dedicated repository, go to **Settings → Pages → Build and deployment → Source → GitHub Actions**.
2. Configure the `github-pages` deployment environment to allow `main`. Add a required reviewer if desired and supported by the account.
3. In **Actions**, select **Deploy corporate website (manual)** and **Run workflow**, choosing `main`.
4. The workflow validates the source, exports exactly the public files, validates that export, and deploys it. Documentation, tools, Git metadata and local QA output are excluded from the deployed artifact. The repository itself remains public.
5. Confirm that both languages and assets load at the returned deployment URL. The initial project URL includes `/delsora-website/`; relative asset and language links accommodate that path. The workflow uses GitHub Pages metadata to adapt the generated 404 links to the deployment path. Canonical URLs and the sitemap intentionally target the planned custom domain.

If the custom-domain field is available before the first deployment, set it as described below. If GitHub requires an initial build before showing it, obtain approval for the initial `github.io` deployment, then configure the custom domain **before changing its routing DNS**.

The Actions workflow is GitHub deployment infrastructure, not a third-party integration in the visitor-facing website. No API keys or repository secrets are needed for this static site; deployment uses GitHub's short-lived workflow identity. The workflow uses the official Pages actions. [Custom workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## 3. Configure delsora.com and www.delsora.com

Perform DNS edits only after explicit approval and after reviewing existing records. Preserve unrelated MX, TXT and other service records.

1. In the owning GitHub account or organization **Settings → Pages**, add `delsora.com` as a verified domain. Add the exact DNS TXT challenge GitHub gives you, then verify it. Keep that TXT record. This is separate from repository settings. [Domain verification](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
2. In the website repository **Settings → Pages → Custom domain**, enter **`delsora.com`** and save it before changing A/CNAME routing records. The supplied `CNAME` file records the intent, but **GitHub Actions deployments do not use it to set the custom domain**; the Settings step is required.
3. At the DNS provider, configure the records below using the real GitHub account or organization name. `YOUR_OWNER.github.io` is the account-level hostname, without `https://`, a slash or a repository name.

| Type | Name / host | Value |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `YOUR_OWNER.github.io` |

These four IPv4 records are sufficient; leave IPv6 unconfigured unless deliberately using GitHub's current documented AAAA records. An ALIAS/ANAME to `YOUR_OWNER.github.io` is an alternative to the four A records when supported by the DNS provider. Choose one apex approach. Avoid conflicting parking or old web-host records at the same names and avoid wildcard records.

Keep the canonical domain in GitHub as `delsora.com`. With both apex and `www` correctly configured, GitHub redirects `www.delsora.com` to `delsora.com`. Point `www` to the GitHub hostname, rather than to `delsora.com`. DNS changes can take up to 24 hours. Confirm the current values against [GitHub's official domain setup guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) before applying them.

Windows read-only checks after configuration:

```powershell
Resolve-DnsName -Name delsora.com -Type A
Resolve-DnsName -Name www.delsora.com -Type CNAME
# Replace YOUR_OWNER with the exact challenge name GitHub provides.
Resolve-DnsName -Name _github-pages-challenge-YOUR_OWNER.delsora.com -Type TXT
```

## 4. Enable and verify HTTPS

Wait for GitHub's DNS check and certificate provisioning. Then enable **Settings → Pages → Enforce HTTPS**. Check both `delsora.com` and `www.delsora.com`; GitHub can provision their certificates with the correct DNS records. [GitHub HTTPS instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https)

If the option stays unavailable, check for conflicting A/AAAA/CNAME records. If existing CAA records restrict certificate authorities, review GitHub's current certificate-authority requirements before changing those records. Do not disable HTTPS or introduce HTTP asset URLs as a workaround.

```powershell
curl.exe -I https://delsora.com/
curl.exe -I https://delsora.com/fr/
curl.exe -I http://delsora.com/
curl.exe -I https://www.delsora.com/
curl.exe -I https://www.delsora.com/fr/
```

Expect HTTPS pages to succeed and HTTP / `www` requests to redirect to the matching HTTPS canonical path. Also open both language versions in a browser and verify the absence of certificate and mixed-content errors.

## 5. Redirect delsora.ca and www.delsora.ca

DNS alone cannot issue an HTTP redirect. A CNAME pointing `.ca` at `.com` is not a substitute for an HTTPS redirect service. GitHub Pages accepts one configured custom domain for a site; it does not provide the separate `.ca` redirect configuration used here.

After explicit approval, use the registrar's forwarding feature **if it supports HTTPS for the source domain, both hostnames and path preservation**. Such forwarding may be included with the domain; confirm the registrar's capability and any price before enabling it. Otherwise select a separate HTTPS redirect host with the owner. No redirect service is configured or integrated into this project.

Configure permanent HTTP **301 or 308**, unmasked redirects:

| Incoming URL | Destination |
| --- | --- |
| `http://delsora.ca/` | `https://delsora.com/` |
| `https://delsora.ca/` | `https://delsora.com/` |
| `http://www.delsora.ca/` | `https://delsora.com/` |
| `https://www.delsora.ca/` | `https://delsora.com/` |
| Any of those hosts with `/fr/` | `https://delsora.com/fr/` |

Preserve the full path and query string. Enable certificates for **both** `.ca` source hostnames: an HTTPS connection needs a valid certificate before a redirect can be delivered. Do not use masked / framed forwarding. Add only the DNS records specified by the selected forwarding provider for `.ca`; do not reuse GitHub's apex records for it.

```powershell
curl.exe -I http://delsora.ca/
curl.exe -I https://delsora.ca/
curl.exe -I http://www.delsora.ca/
curl.exe -I https://www.delsora.ca/
curl.exe -I 'https://delsora.ca/fr/?check=1'
curl.exe -I 'https://www.delsora.ca/fr/?check=1'
```

Confirm a permanent redirect, a correct `Location` header, preserved `/fr/?check=1`, valid TLS and no redirect loops. A free HTTPS redirect depends on the registrar or chosen host; GitHub Pages alone does not supply it.

## 6. Update or roll back independently

For each approved update, edit both languages, run the local checks, review the changes, commit and push to this dedicated repository, then manually run the Pages workflow on `main`. Pushing alone does not publish. Keep the supplied domain, reciprocal language links, sitemap and notices consistent.

To restore an earlier version after approval, use `git revert COMMIT_TO_UNDO`, validate the result, push the revert and run the same manual workflow. Revert the source instead of force-pushing. This website's deployment has no dependency on any application repository.

Before changing hosts or disabling Pages, plan the routing change and maintain domain verification so a configured domain is not left pointing to an unclaimed site. DNS changes remain a separately approved task.
