import assert from 'node:assert/strict';
import { readFile, lstat, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { siteFiles } from './site-files.mjs';
const project = fileURLToPath(new URL('../', import.meta.url));
const root = process.argv.includes('--export') ? path.join(project, '.local', 'site') : project;
const basePath = root === project ? '' : (process.env.DELSORA_BASE_PATH || '').replace(/\/$/, '');
if (basePath && !/^\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*$/.test(basePath)) throw new Error('Invalid deployment base path.');
const read = file => readFile(path.join(root, file), 'utf8');
let checks = 0;
const check = (condition, message) => { assert.ok(condition, message); checks++; };
// Attribute extraction for this project's deliberately simple, quoted HTML.
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
const pages = new Map();
for (const file of siteFiles) {
  check((await lstat(path.join(root, file))).isFile(), `Regular file required: ${file}`);
  const data = await read(file);
  check(!data.includes('\ufffd'), `Invalid UTF-8: ${file}`);
  check(!/\b(?:SaaS|restructur\w*|transition)\b|intellectual property business|propriété intellectuelle|(?:February|février)\s+\d{4}/i.test(data), `Internal business-planning details must stay out of public files: ${file}`);
  if (file.endsWith('.html')) pages.set(file, data);
  check(!/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{30,}|sk-proj-[A-Za-z0-9_-]{20,}/.test(data), `Possible credential: ${file}`);
}
for (const [file, html] of pages) {
  check(html.startsWith('<!doctype html>'), `Doctype: ${file}`);
  check(/<html lang="(?:en|fr)-CA">/.test(html), `Language: ${file}`);
  check((html.match(/<h1\b/g) || []).length === 1, `Single h1: ${file}`);
  for (const tag of ['header', 'main']) check((html.match(new RegExp(`<${tag}\\b`, 'g')) || []).length === 1, `Single ${tag}: ${file}`);
  check(/<title>[^<]+<\/title>/.test(html), `Title: ${file}`);
  check(/name="description" content="[^"]+"/.test(html), `Description: ${file}`);
  check(/name="viewport"/.test(html), `Viewport: ${file}`);
  check(/class="skip-link" href="#main"/.test(html), `Skip link: ${file}`);
  check(!/<(?:script|form|input|iframe|video|audio|embed|object)\b|\son\w+=/i.test(html), `No scripts, handlers, forms or integrations: ${file}`);
  check(!html.includes('®'), `No registered trademark symbol: ${file}`);
  check(!/https?:\/\/(?!delsora\.com(?:\/|"))/i.test(html), `No third-party URLs: ${file}`);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  check(new Set(ids).size === ids.length, `Unique IDs: ${file}`);
  for (const match of html.matchAll(/<(?:a|link|img)\b[^>]*>/g)) {
    const a = attrs(match[0]), raw = a.href ?? a.src;
    if (match[0].startsWith('<img')) check(a.alt !== undefined && a.width && a.height, `Image alt and dimensions: ${file}`);
    if (!raw || raw.startsWith('https:')) continue;
    const url = new URL(raw, `https://delsora.com/${file}`);
    let targetPath = decodeURIComponent(url.pathname);
    if (basePath && targetPath.startsWith(basePath + '/')) targetPath = targetPath.slice(basePath.length);
    let target = targetPath.slice(1);
    if (!target || target.endsWith('/')) target += 'index.html';
    check(siteFiles.includes(target), `Broken local link ${raw} in ${file}`);
    if (url.hash) check((await read(target)).includes(`id="${url.hash.slice(1)}"`), `Broken fragment ${raw} in ${file}`);
  }
}
for (const [file, language, canonical, current, pending, unavailable] of [
  ['index.html', 'en-CA', 'https://delsora.com/', 'English', 'Registration pending', 'Software products are under development and are not yet commercially available.'],
  ['fr/index.html', 'fr-CA', 'https://delsora.com/fr/', 'Français', 'Enregistrement en instance', 'Les produits logiciels sont en développement et ne sont pas encore commercialisés.'],
]) {
  const html = pages.get(file);
  check(html.includes(`<html lang="${language}">`), `Correct locale: ${file}`);
  check(html.includes(`rel="canonical" href="${canonical}"`), `Canonical URL: ${file}`);
  check(html.includes(`aria-current="page" aria-label="${current}"`), `Current language: ${file}`);
  for (const phrase of [pending, unavailable, 'LES ENTREPRISES DELSORA INC.']) check(html.includes(phrase), `Required content missing: ${phrase}`);
  check((html.match(/<article\b/g) || []).length === 6, `Six focus areas: ${file}`);
  for (const locale of ['en-CA', 'fr-CA', 'x-default']) check(html.includes(`rel="alternate" hreflang="${locale}"`), `hreflang ${locale}: ${file}`);
  for (const section of ['focus', 'company']) check(html.includes(`id="${section}"`), `Section ${section}: ${file}`);
}
const structure = html => [...html.matchAll(/<(h[123]|article|section|dt|dd)\b/g)].map(m => m[1]).join(',');
check(structure(pages.get('index.html')) === structure(pages.get('fr/index.html')), 'Equivalent English / French content structure');
const css = await read('assets/styles.css');
check(!/@import|url\s*\(/i.test(css), 'CSS has no external dependencies');
for (const selector of ['max-width:780px', 'max-width:390px', 'prefers-reduced-motion:reduce', ':focus-visible', '@media print']) check(css.includes(selector), `Responsive and accessibility CSS: ${selector}`);
check((await read('CNAME')).trim() === 'delsora.com', 'Primary domain');
check((await read('robots.txt')).includes('Sitemap: https://delsora.com/sitemap.xml'), 'Robots sitemap');
const sitemap = await read('sitemap.xml');
check((sitemap.match(/<loc>/g) || []).length === 2 && sitemap.includes('<loc>https://delsora.com/fr/</loc>'), 'Two-language sitemap');
if (root !== project) {
  const walk = async dir => (await Promise.all((await readdir(path.join(root, dir), { withFileTypes: true })).map(async entry => entry.isDirectory() ? walk(path.posix.join(dir, entry.name)) : path.posix.join(dir, entry.name)))).flat();
  check(JSON.stringify((await walk('')).sort()) === JSON.stringify([...siteFiles].sort()), 'Export contains only approved public files');
}
console.log(`PASS — ${checks} checks (${root === project ? 'source' : 'deployment export'}).`);
