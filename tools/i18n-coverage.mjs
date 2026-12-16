#!/usr/bin/env node
// Measures Arabic translation coverage of the overlay on a running Pi-hole (headless Chromium via Playwright).
// Usage: PIHOLE_URL=http://127.0.0.1:8081/admin PIHOLE_PASSWORD=... node tools/i18n-coverage.mjs [--json] [--min 90]
// Coverage = unique visible strings translated / (translated + untranslated). Data (IPs, domains, versions) is excluded.
// Needs `playwright` (npm i playwright; npx playwright install chromium) or PLAYWRIGHT_DIR=/path/with/node_modules.
import { createRequire } from 'node:module';
const BASE = (process.env.PIHOLE_URL || 'http://127.0.0.1/admin').replace(/\/$/, '');
const PW = process.env.PIHOLE_PASSWORD || '';
const args = process.argv.slice(2); const asJson = args.includes('--json');
const min = args.includes('--min') ? Number(args[args.indexOf('--min') + 1]) : 0;
let chromium;
try { ({ chromium } = await import('playwright')); } catch { chromium = createRequire((process.env.PLAYWRIGHT_DIR || '.') + '/package.json')('playwright').chromium; }
const pages = ['index', 'queries', 'groups', 'groups/clients', 'groups/domains', 'groups/lists', 'settings/system', 'settings/dns', 'settings/dhcp', 'settings/dnsrecords', 'settings/api', 'settings/privacy', 'settings/teleporter', 'settings/all', 'gravity', 'search', 'interfaces', 'network', 'messages'];
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-US' });
await ctx.addInitScript(() => { try { localStorage.setItem('soc.lang', 'ar'); localStorage.setItem('expert_settings', 'true'); } catch (e) { /* ignore */ } });
const p = await ctx.newPage();
await p.goto(BASE + '/login'); await p.fill('#current-password', PW);
await Promise.all([p.waitForURL(u => !/login/.test(u.pathname)).catch(() => {}), p.click('#loginform button[type=submit]')]);
const ok = new Set(), miss = {};
for (const pg of pages) {
  await p.goto(`${BASE}/${pg}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => ({ ok: Object.keys(window.SOC.i18nStats.ok), missed: Object.keys(window.SOC.i18nStats.missed) }));
  r.ok.forEach(k => ok.add(k)); r.missed.forEach(k => { (miss[k] ||= []).push(pg); });
}
try { await p.evaluate(() => fetch('/api/auth', { method: 'DELETE', headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name=csrf-token]')?.content || '' } })); } catch { /* ignore */ }
await b.close();
const missed = Object.keys(miss).filter(k => !ok.has(k));
const pct = Math.round(1000 * ok.size / Math.max(1, ok.size + missed.length)) / 10;
const out = { translated: ok.size, untranslated: missed.length, coverage_percent: pct, pages: pages.length, untranslated_strings: missed.sort() };
if (asJson) console.log(JSON.stringify(out, null, 1)); else { console.log(`coverage ${pct}% (${ok.size} translated, ${missed.length} untranslated, ${pages.length} pages)`); missed.forEach(k => console.log('  - ' + k.slice(0, 120))); }
if (pct < min) { console.error(`coverage ${pct}% below required ${min}%`); process.exit(1); }
