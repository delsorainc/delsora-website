// Optional browser QA with an installed Chrome / Edge, using built-in Node APIs.
// Node 22+: node scripts/browser-check.mjs
// Node 21:  node --experimental-websocket scripts/browser-check.mjs
import assert from 'node:assert/strict';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { constants } from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { createPreviewServer } from './serve.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const qa = path.join(root, '.local', 'qa');
await mkdir(qa, { recursive: true });
if (typeof WebSocket === 'undefined') throw new Error('Use Node 22+, or the --experimental-websocket flag on Node 21.');
const candidates = [process.env.DELSORA_BROWSER, 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean);
let executable;
for (const candidate of candidates) { try { await access(candidate, constants.F_OK); executable = candidate; break; } catch {} }
if (!executable) throw new Error('No installed Chrome / Edge found. Set DELSORA_BROWSER to its executable path.');

function connect(url) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(url), pending = new Map(), listeners = new Map();
    let next = 0;
    socket.addEventListener('error', reject, { once: true });
    socket.addEventListener('message', event => {
      const data = JSON.parse(event.data);
      if (data.id && pending.has(data.id)) {
        const entry = pending.get(data.id); clearTimeout(entry.timer); pending.delete(data.id);
        if (data.error) entry.reject(new Error(data.error.message)); else entry.resolve(data.result);
      } else for (const handler of listeners.get(data.method) || []) handler(data.params);
    });
    socket.addEventListener('open', () => resolve({
      send(method, params = {}) { return new Promise((resolve, reject) => {
        const id = ++next;
        const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timed out: ${method}`)); }, 10000);
        pending.set(id, { resolve, reject, timer }); socket.send(JSON.stringify({ id, method, params }));
      }); },
      on(method, handler) { if (!listeners.has(method)) listeners.set(method, []); listeners.get(method).push(handler); },
      close() { socket.close(); },
    }), { once: true });
  });
}
const server = createPreviewServer();
await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
const origin = `http://127.0.0.1:${server.address().port}`;
const profile = path.join(qa, `browser-profile-${Date.now()}`);
const chrome = spawn(executable, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let browser, page, exited = false, launchError;
chrome.once('exit', () => { exited = true; });
chrome.once('error', error => { launchError = error; });
let checks = 0;
const check = (condition, message) => { assert.ok(condition, message); checks++; };
const report = { browser: path.basename(executable), viewports: [], screenshots: [] };
try {
  let portInfo;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (launchError) throw launchError;
    if (exited) throw new Error('Browser exited before debugging was available.');
    try { portInfo = (await readFile(path.join(profile, 'DevToolsActivePort'), 'utf8')).trim().split(/\r?\n/); break; } catch { await delay(100); }
  }
  if (!portInfo) throw new Error('Browser debugging did not start.');
  browser = await connect(`ws://127.0.0.1:${portInfo[0]}${portInfo[1]}`);
  const target = await browser.send('Target.createTarget', { url: 'about:blank' });
  const targets = await (await fetch(`http://127.0.0.1:${portInfo[0]}/json/list`)).json();
  page = await connect(targets.find(t => t.id === target.targetId).webSocketDebuggerUrl);
  await page.send('Page.enable'); await page.send('Runtime.enable'); await page.send('Network.enable');
  const requests = [], exceptions = [];
  page.on('Network.requestWillBeSent', e => requests.push(e.request.url));
  page.on('Runtime.exceptionThrown', e => exceptions.push(e.exceptionDetails.text));
  const evaluate = async expression => {
    const result = await page.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  };
  const waitPage = async pathname => {
    for (let i = 0; i < 100; i++) {
      try {
        if (await evaluate(`location.pathname === ${JSON.stringify(pathname)} && document.readyState === 'complete' && [...document.images].every(i => i.complete)`)) return;
      } catch {}
      await delay(50);
    }
    throw new Error(`Page did not finish: ${pathname}`);
  };
  const navigate = async pathname => { await page.send('Page.navigate', { url: origin + pathname }); await waitPage(pathname); };
  for (const pathname of ['/', '/fr/']) {
    for (const width of [320, 375, 390, 640, 768, 1024, 1440, 1920]) {
      await page.send('Emulation.setDeviceMetricsOverride', { width, height: width <= 390 ? 844 : 1000, deviceScaleFactor: 1, mobile: width <= 390 });
      await navigate(pathname);
      const state = await evaluate(`(() => {
        const visible = e => { const r=e.getBoundingClientRect(); return r.width>0 && r.height>0; };
        const overflow = [...document.querySelectorAll('body *')].filter(e => !e.closest('svg') && !e.classList.contains('skip-link') && visible(e)).filter(e => {const r=e.getBoundingClientRect();return r.left < -1 || r.right > innerWidth+1}).map(e=>e.tagName+'.'+e.className);
        const links = [...document.querySelectorAll('header a')];
        return { lang:document.documentElement.lang, width:innerWidth, scrollWidth:document.documentElement.scrollWidth, overflow, h1:document.querySelector('h1').textContent, cards:document.querySelectorAll('.focus-item').length, images:[...document.images].every(i=>i.naturalWidth>0), scripts:document.scripts.length, current:document.querySelector('.language-nav [aria-current]').textContent, linksFit:links.every(e=>e.scrollWidth<=e.clientWidth+1), styles: getComputedStyle(document.body).backgroundColor, storage:localStorage.length+sessionStorage.length, targets:links.filter(e=>!e.closest('.main-nav')).every(e=>e.getBoundingClientRect().height>=44) };
      })()`);
      check(state.scrollWidth <= width + 1 && state.overflow.length === 0, `Overflow ${pathname} at ${width}: ${JSON.stringify(state)}`);
      check(state.lang === (pathname === '/' ? 'en-CA' : 'fr-CA'), `Locale ${pathname}`);
      check(state.cards === 6 && state.images && state.scripts === 0, `Complete static content ${pathname} at ${width}`);
      check(state.current === (pathname === '/' ? 'EN' : 'FR') && state.linksFit, `Navigation ${pathname} at ${width}`);
      check(state.storage === 0 && state.targets, `Storage and language touch targets ${pathname}`);
      check(state.styles === 'rgb(246, 247, 242)', `CSS loaded ${pathname}`);
      if (width === 1440) {
        const contrastFailures = await evaluate(`(() => {
          const lum = color => { const rgb=color.match(/[\\d.]+/g).slice(0,3).map(Number).map(c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}); return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722; };
          const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT), failures=[];
          while(walker.nextNode()) {
            const node=walker.currentNode, el=node.parentElement;
            if(!node.textContent.trim() || el.closest('svg,script,style') || !el.getClientRects().length)continue;
            const style=getComputedStyle(el); if(style.visibility==='hidden'||style.display==='none')continue;
            let ancestor=el,bg='rgba(0, 0, 0, 0)';
            while(ancestor && bg==='rgba(0, 0, 0, 0)'){bg=getComputedStyle(ancestor).backgroundColor;ancestor=ancestor.parentElement;}
            if(bg==='rgba(0, 0, 0, 0)')bg='rgb(255, 255, 255)';
            const a=lum(style.color),b=lum(bg),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
            const large=parseFloat(style.fontSize)>=24||(parseFloat(style.fontSize)>=18.66&&parseInt(style.fontWeight)>=700);
            if(ratio<(large?3:4.5))failures.push({text:node.textContent.trim().slice(0,50),ratio:ratio.toFixed(2),fg:style.color,bg});
          }
          return failures;
        })()`);
        check(contrastFailures.length === 0, `Text contrast ${pathname}: ${JSON.stringify(contrastFailures)}`);
      }
      report.viewports.push({ pathname, width, result: 'pass' });
      if ([375, 1440].includes(width)) {
        const metrics = await page.send('Page.getLayoutMetrics');
        const screenshot = await page.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x:0, y:0, width, height: Math.ceil(metrics.cssContentSize.height), scale:1 } });
        const name = `${pathname === '/' ? 'en' : 'fr'}-${width}.png`;
        await writeFile(path.join(qa, name), Buffer.from(screenshot.data, 'base64')); report.screenshots.push(name);
      }
    }
  }
  await page.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await navigate('/');
  await page.send('Input.dispatchKeyEvent', { type:'keyDown', key:'Tab', code:'Tab', windowsVirtualKeyCode:9 });
  await page.send('Input.dispatchKeyEvent', { type:'keyUp', key:'Tab', code:'Tab', windowsVirtualKeyCode:9 });
  check(await evaluate(`document.activeElement.className === 'skip-link' && document.activeElement.getBoundingClientRect().top >= 0`), 'Keyboard skip link visible on first Tab');
  await page.send('Input.dispatchKeyEvent', { type:'keyDown', key:'Enter', code:'Enter', windowsVirtualKeyCode:13 });
  await page.send('Input.dispatchKeyEvent', { type:'keyUp', key:'Enter', code:'Enter', windowsVirtualKeyCode:13 });
  check(await evaluate(`document.activeElement.id === 'main'`), 'Skip link moves focus to main');
  await evaluate(`document.querySelector('.language-nav a[lang="fr"]').click()`); await waitPage('/fr/index.html');
  check(await evaluate(`document.documentElement.lang === 'fr-CA'`), 'English to French language switch');
  await evaluate(`document.querySelector('.language-nav a[lang="en"]').click()`); await waitPage('/index.html');
  check(await evaluate(`document.documentElement.lang === 'en-CA'`), 'French to English language switch');
  await page.send('Emulation.setEmulatedMedia', { features:[{ name:'prefers-reduced-motion', value:'reduce' }] });
  check(await evaluate(`getComputedStyle(document.documentElement).scrollBehavior === 'auto'`), 'Reduced motion respected');
  for (const id of ['focus', 'company']) {
    await evaluate(`document.querySelector('.main-nav a[href="#${id}"]').click()`);
    check(await evaluate(`(() => { const r=document.getElementById('${id}').getBoundingClientRect(); return location.hash === '#${id}' && r.top >= 0 && r.top < innerHeight && r.bottom > 0; })()`), `Section navigation ${id}`);
  }
  await page.send('Emulation.setScriptExecutionDisabled', { value:true });
  await navigate('/fr/');
  check(await evaluate(`document.querySelectorAll('.focus-item').length === 6 && document.querySelector('h1').textContent.includes('forme.')`), 'French content fully available with JavaScript disabled');
  await page.send('Emulation.setScriptExecutionDisabled', { value:false });
  await navigate('/does-not-exist');
  check(await evaluate(`document.querySelector('h1').textContent === 'Page not found.' && !!document.querySelector('[lang="fr-CA"] a[href="/fr/"]')`), 'Bilingual custom 404');
  check((await page.send('Network.getCookies')).cookies.length === 0, 'No website cookies');
  check(requests.every(url => url.startsWith(origin + '/') || url === 'about:blank'), 'All website requests stay on the local origin');
  check(exceptions.length === 0, 'No browser runtime exceptions');
  for (const pathname of ['/README.md', '/scripts/validate.mjs', '/.git/config', '/%2e%2e/README.md', '/does-not-exist']) {
    const response = await fetch(origin + pathname); check(response.status === 404, `Private / missing path is not served: ${pathname}`);
  }
  const redirect = await fetch(origin + '/fr', { redirect:'manual' }); check(redirect.status === 308 && redirect.headers.get('location') === '/fr/', 'French directory slash redirect');
  check((await fetch(origin + '/', { method:'POST' })).status === 405, 'Read-only preview server');
  check((await fetch(origin + '/', { method:'HEAD' })).status === 200, 'HEAD supported');
  // Regression: Chrome lists directories for file:// links ending in /.
  // Actual clicks must reach explicit HTML files in both language directions.
  const localEnglish = pathToFileURL(path.join(root, 'index.html'));
  const localFrench = pathToFileURL(path.join(root, 'fr', 'index.html'));
  await page.send('Page.navigate', { url:localEnglish.href }); await waitPage(localEnglish.pathname);
  const filePageWorks = async (url, lang) => evaluate(`location.href === ${JSON.stringify(url.href)} && document.documentElement.lang === ${JSON.stringify(lang)} && !!document.querySelector('.hero') && [...document.images].every(i=>i.naturalWidth>0) && getComputedStyle(document.body).backgroundColor === 'rgb(246, 247, 242)'`);
  check(await filePageWorks(localEnglish, 'en-CA'), 'English renders directly from disk');
  for (const [selector, url, lang] of [
    ['header .brand', localEnglish, 'en-CA'],
    ['.language-nav [aria-current]', localEnglish, 'en-CA'],
    ['.language-nav a[lang="fr"]', localFrench, 'fr-CA'],
    ['header .brand', localFrench, 'fr-CA'],
    ['.language-nav [aria-current]', localFrench, 'fr-CA'],
    ['.footer-bottom a[lang="en"]', localEnglish, 'en-CA'],
    ['.footer-bottom a[lang="fr"]', localFrench, 'fr-CA'],
    ['.language-nav a[lang="en"]', localEnglish, 'en-CA'],
  ]) {
    await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`); await waitPage(url.pathname);
    check(await filePageWorks(url, lang), `Direct-file navigation: ${selector} → ${lang}`);
  }
  report.directFileNavigation = 'pass';
  report.checks = checks; report.result = 'pass'; report.date = new Date().toISOString();
  await writeFile(path.join(qa, 'results.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(`PASS — ${checks} browser / HTTP checks. ${report.viewports.length} language / viewport combinations.\nScreenshots and report: ${qa}`);
} finally {
  page?.close();
  if (browser) { try { await browser.send('Browser.close'); } catch {} browser.close(); }
  if (!exited) { await delay(300); if (!exited) chrome.kill(); }
  await new Promise(resolve => server.close(resolve));
}
