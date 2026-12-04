// Aufruf (Git Bash): cd tools/qa && npm i playwright && npx playwright install chromium && MSYS_NO_PATHCONV=1 PW=<Seiten-Passwort> node qa-tablet.mjs
// Bericht + Screenshots landen in tools/qa/tablet/ (nicht einchecken). NUR=/pfad1,/pfad2  GERAETE=hoch|quer  U=http://localhost:8123 für lokalen Build
// Tablet-Check Galaxy Tab S10 FE (10,9", 2304x1440, DPR ~1.8 -> 800x1280 CSS).
// Viewport abzüglich Status-/Browserleiste: hochkant 800x1180, quer 1280x712.
// Env: U=Basis-URL, NUR=komma-liste von Pfaden, OUT=Ordner, GERAETE=hoch,quer
import { chromium, devices } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const U = process.env.U ?? 'https://app.gleisbau-digital.org';
const OUT = process.env.OUT ?? path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), 'tablet');
const PW = process.env.PW;
fs.mkdirSync(OUT, { recursive: true });

const GERAETE = {
  hoch: { viewport: { width: 800, height: 1180 } },
  quer: { viewport: { width: 1280, height: 712 } },
};
const welche = (process.env.GERAETE ?? 'hoch,quer').split(',');

const browser = await chromium.launch();
const bericht = [];

for (const g of welche) {
  const ctx = await browser.newContext({
    ...GERAETE[g], deviceScaleFactor: 1.8, isMobile: true, hasTouch: true,
    userAgent: 'Mozilla/5.0 (Linux; Android 15; SM-X526B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  });
  await ctx.addInitScript(([pw]) => {
    localStorage.setItem('glw-site-auth', JSON.stringify({ user: 'gleisbau', password: pw }));
    localStorage.setItem('glw-datenschutz', '2026-12-04-1');
    localStorage.setItem('glw-begruessung-gesehen', '1');
  }, [PW]);
  const page = await ctx.newPage();
  const fehler = [];
  page.on('pageerror', e => fehler.push(String(e.message).slice(0, 200)));

  await page.goto(U + '/dashboard', { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(1500);
  let pfade = process.env.NUR ? process.env.NUR.split(',') : await page.$$eval('a.app[href]', as => [...new Set(as.map(a => a.getAttribute('href')))]);
  pfade = ['/dashboard', ...pfade.filter(p => p && p !== '/dashboard')];

  for (const p of pfade) {
    fehler.length = 0;
    await page.goto(U + p, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const m = await page.evaluate(() => {
      const vw = innerWidth, vh = innerHeight;
      const sichtbar = el => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
      const name = el => (el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '')
        + ' «' + (el.innerText || el.getAttribute('aria-label') || el.getAttribute('title') || el.value || '').trim().slice(0, 30) + '»');
      // Scroll-Container: ion-content inner scroll
      const ueber = [];
      for (const el of document.querySelectorAll('body *')) {
        if (!sichtbar(el)) continue;
        const r = el.getBoundingClientRect();
        if (r.right > vw + 2 && r.width < vw * 3) {
          // nur melden, wenn kein Vorfahr horizontal scrollt/abschneidet
          let a = el.parentElement, ok = false;
          while (a && a !== document.body) { const s = getComputedStyle(a); if (/(auto|scroll|hidden|clip)/.test(s.overflowX)) { ok = true; break; } a = a.parentElement; }
          if (!ok) ueber.push(name(el) + ` right=${Math.round(r.right)}`);
        }
      }
      const klein = [];
      for (const el of document.querySelectorAll('button, a[href], input:not([type=hidden]), select, ion-button, [role=button], ion-segment-button, ion-checkbox, ion-toggle')) {
        if (!sichtbar(el)) continue;
        if (el.closest('ion-button') && el.tagName !== 'ION-BUTTON') continue;
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh * 4) continue;
        if (Math.min(r.width, r.height) < 36 && !(el.tagName === 'A' && getComputedStyle(el).display === 'inline')) klein.push(name(el) + ` ${Math.round(r.width)}x${Math.round(r.height)}`);
      }
      const schrift = [];
      const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const gesehen = new Set();
      while (tw.nextNode()) {
        const t = tw.currentNode; const el = t.parentElement;
        if (!el || gesehen.has(el) || !t.textContent.trim() || !sichtbar(el)) continue;
        gesehen.add(el);
        const fs = parseFloat(getComputedStyle(el).fontSize);
        if (fs < 12) schrift.push(name(el) + ` ${fs}px`);
      }
      return { vw, vh, ueber: ueber.slice(0, 15), klein: [...new Set(klein)].slice(0, 25), schrift: [...new Set(schrift)].slice(0, 20),
        anzahlKlein: klein.length, anzahlSchrift: schrift.length, titel: document.title };
    }).catch(e => ({ fehler: String(e) }));
    const datei = `${g}_${p.replace(/[^\w]+/g, '_').replace(/^_|_$/g, '') || 'start'}.png`;
    await page.screenshot({ path: path.join(OUT, datei) }).catch(() => {});
    bericht.push({ geraet: g, pfad: p, datei, ...m, jsFehler: [...fehler] });
    process.stdout.write(`${g} ${p}: ueber=${m.ueber?.length ?? '?'} klein=${m.anzahlKlein ?? '?'} schrift=${m.anzahlSchrift ?? '?'}\n`);
  }
  await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(OUT, 'bericht.json'), JSON.stringify(bericht, null, 1));
console.log('fertig', OUT);
