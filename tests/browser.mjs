#!/usr/bin/env node
// Browser regression test: logs in, visits key pages in Arabic and English (dark + light) and FAILS on any CSP violation,
// uncaught page error, failed same-origin asset request or console error (except the expected 401 of the login probe).
// Usage: PIHOLE_URL=http://127.0.0.1:8080/admin PIHOLE_PASSWORD=... node tests/browser.mjs   (needs playwright)
import { createRequire } from 'node:module';
const BASE = (process.env.PIHOLE_URL || 'http://127.0.0.1/admin').replace(/\/$/, ''); const PW = process.env.PIHOLE_PASSWORD || '';
let chromium;
try { ({ chromium } = await import('playwright')); } catch { chromium = createRequire((process.env.PLAYWRIGHT_DIR || '.') + '/package.json')('playwright').chromium; }
const pages = ['index', 'queries', 'groups', 'groups/domains', 'settings/system', 'settings/dns', 'settings/dhcp', 'settings/api', 'settings/teleporter', 'gravity', 'network', 'messages', 'taillog?file=ftl', 'taillog?file=dnsmasq', 'taillog?file=webserver'];
const combos = [['ar', 'dark'], ['en', 'light']];
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const problems = [];
for (const [lang, theme] of combos) {
  // explicit locale: headless Chromium on a C/POSIX host reports navigator.language "en-US@posix", which makes upstream Intl.NumberFormat calls throw
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: lang === 'ar' ? 'ar-SA' : 'en-US' });
  await ctx.addInitScript(([l, t]) => {
    try { localStorage.setItem('soc.lang', l); localStorage.setItem('soc.theme', t); } catch (e) { /* ignore */ }
    document.addEventListener('securitypolicyviolation', e => { (window.__csp ||= []).push(`${e.violatedDirective} ${e.blockedURI}`); });
  }, [lang, theme]);
  const p = await ctx.newPage(); let cur = 'login';
  const bad = m => problems.push(`[${lang}/${theme}] ${cur}: ${m}`);
  p.on('pageerror', e => bad('page error: ' + String(e).slice(0, 200)));
  p.on('console', m => { if (m.type() === 'error' && !/status of 401/.test(m.text())) bad('console: ' + m.text().slice(0, 200)); });
  p.on('response', r => { if (r.url().startsWith(BASE) && r.status() >= 400 && !/\/api\/auth/.test(r.url())) bad(`HTTP ${r.status()} ${r.url().replace(BASE, '')}`); });
  await p.goto(BASE + '/login', { waitUntil: 'networkidle' });
  if (await p.evaluate(() => document.documentElement.getAttribute('data-theme')) !== theme) bad('theme not applied');
  await p.fill('#current-password', PW);
  await Promise.all([p.waitForURL(u => !/login/.test(u.pathname), { timeout: 20000 }).catch(() => bad('login failed')), p.click('#loginform button[type=submit]')]);
  for (const pg of pages) {
    cur = pg;
    await p.goto(`${BASE}/${pg}`, { waitUntil: 'networkidle', timeout: 30000 }).catch(e => bad('navigation: ' + e.message.slice(0, 100)));
    await p.waitForTimeout(800);
    const csp = await p.evaluate(() => window.__csp || []); csp.forEach(v => bad('CSP violation: ' + v));
    if (await p.evaluate(() => document.documentElement.dir) !== (lang === 'ar' ? 'rtl' : 'ltr')) bad('wrong direction');
    if (!(await p.evaluate(() => !!document.querySelector('link[href*="soc/css/soc.css"]')))) bad('soc.css not linked');
    if (pg.startsWith('taillog')) {
      const lv = await p.evaluate(() => { const o = document.getElementById('output'); const cs = getComputedStyle(o);
        return { ov: cs.overflowY, dir: cs.direction, btns: document.querySelectorAll('.soc-log-btn').length, h: o.clientHeight, vh: innerHeight }; });
      if (lv.ov !== 'auto' || lv.dir !== 'ltr' || lv.btns !== 2 || lv.h > lv.vh) bad('live log viewer: ' + JSON.stringify(lv));
    }
  }
  try { await p.evaluate(() => fetch('/api/auth', { method: 'DELETE', headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name=csrf-token]')?.content || '' } })); } catch { /* ignore */ }
  await ctx.close();
}
await b.close();
if (problems.length) { console.error('FAIL: ' + problems.length + ' problem(s)\n' + [...new Set(problems)].join('\n')); process.exit(1); }
console.log(`PASS: ${pages.length} pages x ${combos.length} language/theme combinations, no CSP violations or page errors`);
