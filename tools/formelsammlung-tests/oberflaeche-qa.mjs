/**
 * Oberflächen-Test der Formelsammlung (Freigabe 2026-11-15) – klickt jede App im echten Browser durch:
 *  - Erklären: Formelkarten + Skizzen da, keine KaTeX-Fehler
 *  - Rechner: jede Variante mit Startwerten und mit geänderter Eingabe, keine NaN
 *  - Üben / Umstellen / Einheiten-Falle: je Stufe 1–3 mehrere Aufgaben über die Oberfläche richtig lösen
 *    (Lösung aus data-melde-kontext), „✓ Richtig“ muss erscheinen; je Modus eine falsche Antwort → „falsch“
 *  - Prüfung: 8 Aufgaben richtig beantworten → Auswertung 8 von 8
 * Aufruf (mit laufendem lokalem Static-Server auf dem gebauten Frontend):
 *   node <browser-automation>/browser.mjs http://localhost:4321/ --script tools/formelsammlung-tests/oberflaeche-qa.mjs --timeout 60000
 * Optional: QA_APPS=pfeilhoehe,kreisbogen  QA_N=3
 */
const BASIS = process.env.QA_BASIS || 'http://localhost:4321';
const APPS = (process.env.QA_APPS || 'pfeilhoehe,kreisbogen,uebergangsbogen,ausrundung,gleisverziehung,temperatur,atmend,fahrzeugkraefte,querbeschleunigung,weichen,ueberhoehung,rampen,rampenverlauf,kruemmung,uebergangslaenge,zweiggleis,rampenvolumen').split(',');
const N = Number(process.env.QA_N || 3);
const MODI = ['Üben', 'Umstellen', 'Einheiten-Falle'];

const pause = (page, ms = 150) => page.waitForTimeout(ms);

/** „Lösung: 0,0549 m“ → „0,0549“ bzw. Auswahltext */
function loesungAus(kontext) {
  const l = kontext.slice(kontext.lastIndexOf('| Lösung: ') + 10).trim();
  return l;
}

async function modus(page, name) {
  await page.locator('.fs-modi').getByRole('button', { name, exact: true }).click();
  await pause(page, 300);
}

async function katexFehler(page) {
  return page.locator('.katex-error').count();
}

async function seitenText(page) {
  return page.evaluate(() => document.querySelector('ion-content')?.innerText ?? document.body.innerText);
}

/** Beantwortet die offene Aufgabe in `wurzel` (fs-ueben oder fs-pruefung). richtig=false → absichtlich falsch. */
async function beantworte(page, wurzel, richtig = true) {
  const box = page.locator(`${wurzel} .fs-aufgabe`).first();
  await box.waitFor({ state: 'attached', timeout: 10000 });
  const kontext = await box.getAttribute('data-melde-kontext');
  const leiste = page.locator(`${wurzel} .fs-ergebnis-leiste`).first();
  if (!(await leiste.evaluate(e => e.classList.contains('offen')))) {
    await page.locator(`${wurzel} .fs-ergebnis-kopf`).first().click();
    await pause(page, 250);
  }
  const loes = loesungAus(kontext);
  const eingabe = box.locator('input.fs-eingabe');
  if (await eingabe.count()) {
    let antwort = loes.split(' ')[0]; // Zahl ohne Einheit, deutsches Format
    if (!richtig) {
      const zahl = Number(antwort.replace(/\./g, '').replace(',', '.').replace('−', '-'));
      antwort = String(Math.round((zahl === 0 ? 5 : zahl * 1.7) * 1000) / 1000).replace('.', ',');
    }
    await eingabe.fill(antwort);
    await eingabe.press('Enter');
    return { art: 'zahl', kontext, antwort };
  }
  // Auswahl: Option finden, deren Text/TeX der Lösung entspricht
  const optionen = box.locator('button.fs-option');
  const n = await optionen.count();
  let treffer = -1;
  for (let i = 0; i < n; i++) {
    const t = await optionen.nth(i).evaluate(b => (b.getAttribute('data-wert') ?? b.innerText).trim());
    if (t.replace(/\s+/g, '') === loes.replace(/\s+/g, '')) treffer = i;
  }
  if (treffer < 0) return { art: 'auswahl', kontext, fehler: `Option zur Lösung „${loes}“ nicht gefunden` };
  const wahl = richtig ? treffer : (treffer + 1) % n;
  await optionen.nth(wahl).click();
  return { art: 'auswahl', kontext, antwort: `Option ${wahl + 1}` };
}

export default async function run(page) {
  await page.route('https://api.gleisbau-digital.org/**', r => r.abort());
  await page.addInitScript(() => {
    localStorage.setItem('glw-site-auth', JSON.stringify({ user: 'gleisbau', password: 'Gleisbett-4726-Signal' }));
  });
  const fehlerKonsole = [];
  page.on('pageerror', e => fehlerKonsole.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/gleisbau-digital\.org|ERR_FAILED|CORS/.test(m.text())) fehlerKonsole.push(m.text().slice(0, 300)); });

  const bericht = { apps: {}, probleme: [], zaehler: { aufgaben: 0, richtigErkannt: 0, falschErkannt: 0, rechnerVarianten: 0, pruefungen: 0 } };
  const problem = (app, wo, text) => bericht.probleme.push(`${app} · ${wo}: ${text}`);

  // Übersicht (Hub)
  await page.goto(`${BASIS}/berufsschule/formelsammlung`);
  await page.waitForSelector('ion-content', { timeout: 20000 });
  await pause(page, 1200);
  const hubText = await seitenText(page);
  bericht.hub = { zeichen: hubText.length, katexFehler: await katexFehler(page) };

  for (const id of APPS) {
    const r = { erklaeren: {}, rechner: [], modi: {}, pruefung: null };
    bericht.apps[id] = r;
    try {
      await page.goto(`${BASIS}/berufsschule/formelsammlung/${id}`);
      await page.waitForSelector('.fs-modi', { timeout: 20000 });
      await pause(page, 500);

      // ---- Erklären ----
      await modus(page, 'Erklären');
      r.erklaeren = {
        formeln: await page.locator('.fs-formelbox').count(),
        skizzen: await page.locator('fs-skizze svg').count(),
        katexFehler: await katexFehler(page),
      };
      if (!r.erklaeren.formeln) problem(id, 'Erklären', 'keine Formelkarten');
      if (!r.erklaeren.skizzen) problem(id, 'Erklären', 'keine Skizze');
      if (r.erklaeren.katexFehler) problem(id, 'Erklären', `${r.erklaeren.katexFehler} KaTeX-Fehler`);

      // ---- Rechner ----
      await modus(page, 'Rechner');
      const chips = page.locator('fs-rechner .fs-chip');
      const nChips = Math.max(1, await chips.count());
      for (let i = 0; i < nChips; i++) {
        if (await chips.count()) { await chips.nth(i).click(); await pause(page, 200); }
        const name = (await chips.count()) ? (await chips.nth(i).innerText()).trim() : 'Rechner';
        const vorher = await page.locator('fs-rechner').innerText();
        // erste Eingabe verdoppeln → Ergebnis muss sich ändern
        const feld = page.locator('fs-rechner input[inputmode="decimal"]').first();
        let geaendert = null;
        if (await feld.count()) {
          const alt = await feld.inputValue();
          const neu = String(Number(alt.replace(',', '.')) * 2 || 10).replace('.', ',');
          await feld.fill(neu);
          await pause(page, 250);
          const nachher = await page.locator('fs-rechner').innerText();
          geaendert = nachher !== vorher;
          if (/NaN|undefined|Infinity/.test(nachher)) problem(id, `Rechner ${name}`, 'NaN/undefined nach geänderter Eingabe');
          await feld.fill(alt);
          await pause(page, 150);
        }
        if (/NaN|undefined|Infinity/.test(vorher)) problem(id, `Rechner ${name}`, 'NaN/undefined mit Startwerten');
        if (!/\d/.test(vorher)) problem(id, `Rechner ${name}`, 'keine Zahlen im Ergebnis');
        if (geaendert === false) problem(id, `Rechner ${name}`, 'Ergebnis ändert sich nicht bei geänderter Eingabe');
        r.rechner.push({ name, geaendert });
        bericht.zaehler.rechnerVarianten++;
      }
      if (await katexFehler(page)) problem(id, 'Rechner', 'KaTeX-Fehler');

      // ---- Üben / Umstellen / Einheiten-Falle ----
      for (const m of MODI) {
        await modus(page, m);
        const stat = { richtig: 0, gesamt: 0, falschTest: null, auswahl: 0 };
        r.modi[m] = stat;
        for (let stufe = 1; stufe <= 3; stufe++) {
          await page.locator('select.fs-stufe-wahl').selectOption({ index: stufe - 1 });
          await pause(page, 300);
          for (let k = 0; k < N; k++) {
            const a = await beantworte(page, 'fs-ueben', true);
            await pause(page, 250);
            stat.gesamt++; bericht.zaehler.aufgaben++;
            if (a.art === 'auswahl') stat.auswahl++;
            if (a.fehler) { problem(id, `${m} Stufe ${stufe}`, a.fehler); }
            const ok = await page.locator('fs-ueben .fs-ergebnis-leiste.ok').count();
            if (ok) { stat.richtig++; bericht.zaehler.richtigErkannt++; }
            else problem(id, `${m} Stufe ${stufe}`, `richtige Antwort ${a.antwort} NICHT als richtig gewertet – ${a.kontext}`);
            const stufeIst = /Stufe (\d)\)/.exec(a.kontext)?.[1];
            if (stufeIst !== String(stufe)) problem(id, `${m} Stufe ${stufe}`, `Aufgabe hat Stufe ${stufeIst}`);
            await page.locator('fs-ueben .fs-aktionen').getByRole('button', { name: /Neue Aufgabe/ }).click();
            await pause(page, 250);
          }
        }
        // absichtlich falsch
        const f = await beantworte(page, 'fs-ueben', false);
        await pause(page, 250);
        stat.falschTest = (await page.locator('fs-ueben .fs-ergebnis-leiste.nok').count()) > 0;
        if (stat.falschTest) bericht.zaehler.falschErkannt++;
        else problem(id, `${m}`, `falsche Antwort ${f.antwort} wurde nicht als falsch erkannt – ${f.kontext}`);
        await page.locator('fs-ueben .fs-aktionen').getByRole('button', { name: /Neue Aufgabe/ }).click();
        await pause(page, 200);
        if (await katexFehler(page)) problem(id, m, 'KaTeX-Fehler');
        const txt = await seitenText(page);
        if (/NaN|undefined/.test(txt)) problem(id, m, 'NaN/undefined auf der Seite');
      }

      // ---- Prüfung ----
      await modus(page, 'Prüfung');
      await page.getByRole('button', { name: 'Prüfung starten' }).click();
      await pause(page, 400);
      for (let i = 0; i < 8; i++) {
        const a = await beantworte(page, 'fs-pruefung', true);
        if (a.fehler) problem(id, `Prüfung Aufgabe ${i + 1}`, a.fehler);
        await pause(page, 300);
        if (await page.locator('fs-pruefung h3', { hasText: 'Auswertung' }).count()) break;
      }
      await pause(page, 400);
      const ausw = await page.locator('fs-pruefung h3', { hasText: 'Auswertung' }).first().innerText().catch(() => '');
      r.pruefung = ausw || 'keine Auswertung';
      bericht.zaehler.pruefungen++;
      if (!/8 von 8/.test(ausw)) problem(id, 'Prüfung', `Auswertung „${ausw || 'fehlt'}“ statt 8 von 8`);
    } catch (e) {
      problem(id, 'Ablauf', String(e).split('\n')[0].slice(0, 300));
    }
  }

  // Zusatzseiten des Hubs
  for (const p of ['formelquiz', 'pruefung', 'nachschlagen']) {
    await page.goto(`${BASIS}/berufsschule/formelsammlung/${p}`);
    await pause(page, 1500);
    const t = await seitenText(page);
    const kf = await katexFehler(page);
    bericht[`seite_${p}`] = { zeichen: t.length, katexFehler: kf };
    if (t.length < 100) problem(p, 'Seite', 'fast leer');
    if (kf) problem(p, 'Seite', `${kf} KaTeX-Fehler`);
  }

  bericht.konsolenfehler = [...new Set(fehlerKonsole)].slice(0, 30);
  return bericht;
}
