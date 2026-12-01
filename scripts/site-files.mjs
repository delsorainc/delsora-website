// Explicit deployment allowlist. Documentation, Git, scripts and QA files stay local.
export const siteFiles = Object.freeze([
  'index.html', 'fr/index.html', '404.html',
  'assets/styles.css', 'assets/mark.svg', 'assets/favicon.svg', 'assets/geometry.svg',
  'CNAME', '.nojekyll', 'robots.txt', 'sitemap.xml',
]);
