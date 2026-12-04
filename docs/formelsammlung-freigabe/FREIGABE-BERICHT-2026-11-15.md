# Freigabe-Bericht „Berufsschule – Formelsammlung lernen“ (15.11.2026)

**Ergebnis: alle 17 Rechen-Apps und die 3 Zusatzseiten (Formelquiz, Gemischte Prüfung, Nachschlagen) sind geprüft und für die Schüler freigegeben.** 6 Fehler wurden gefunden und behoben, keiner davon war ein falsches Rechenergebnis.

Geprüft von Claude im Auftrag von Tim. Grundlage ist die Formelsammlung in `data/formelsammlung.json`, also die Formeln, wie sie im Unterricht verwendet werden.

## 1. Was geprüft wurde

| Prüfung | Umfang | Ergebnis |
|---|---|---|
| **Durchrechnung von Hand** (Claude): je App × Modus × Stufe eine Aufgabe gelesen und mit dem Taschenrechner nachgerechnet | 17 Apps × 3 Modi (Üben, Umstellen, Einheiten-Falle) × 3 Stufen (leicht, mittel, schwer) = **153 Aufgaben**, dazu alle **32 Rechner-Varianten** mit Startwerten | Alle Ergebnisse richtig. 6 Fehler in Darstellung und Text, alle behoben (siehe 2.) |
| **Automatische Tests** (`npm run test:formeln`) | 61 Tests: Formeln gegen Handwerte, je Generator 3.600 Zufallsaufgaben (alle Modi und Stufen), KaTeX-Darstellung, Rechner mit leeren Eingaben, neuer Regressionstest für die Funde von heute | **61 von 61 grün** |
| **Prüfbot** (`npm run pruefbot:formeln`) | 47.180 Zufallsaufgaben, 83.856 Rechenschritte der angezeigten Lösungswege nachgerechnet | **0 Fundstellen** |
| **Oberflächentest im Browser** (`tools/formelsammlung-tests/oberflaeche-qa.mjs`) | Jede App komplett durchgeklickt: Erklären, Rechner, Üben, Umstellen, Einheiten-Falle (je Stufe 1–3 drei Aufgaben), Prüfung | siehe unten |

Ergebnis des Oberflächentests:

- 459 Aufgaben wurden über das echte Eingabefeld beantwortet. Alle 459 wurden als **richtig** gewertet.
- 51 absichtlich falsche Antworten (eine je App und Modus) wurden alle als **falsch** gewertet.
- Alle 32 Rechner-Varianten zeigen Zahlen und reagieren auf geänderte Eingaben. Kein NaN.
- 17 Prüfungen, jede mit Auswertung **8 von 8 (100 %)**.
- Erklären: Formelkarten und Skizzen sind überall vorhanden, 0 KaTeX-Fehler.
- Übersicht, Formelquiz, Gemischte Prüfung und Nachschlagen laden fehlerfrei.
- 0 Fehler in der Browser-Konsole (ohne die Server-Aufrufe, die im lokalen Test nicht erreichbar sind).

Die Rohdaten liegen in [durchrechnung-2026-11-15.md](durchrechnung-2026-11-15.md) (alle 153 Aufgaben mit Lösungsweg) und [oberflaechentest-2026-11-15.txt](oberflaechentest-2026-11-15.txt).

## 2. Gefundene und behobene Fehler

| # | App · Stelle | Fehler | Behebung |
|---|---|---|---|
| 1 | **Überhöhungsrampen** · Einheiten-Falle (v in m/s) | Im Lösungsweg stand die Geschwindigkeit gerundet: „10 · 61 · 90“ statt „10 · 61,2 · 90“. Das Ergebnis 55,08 m war mit 61,2 gerechnet. Wer die Zeile nachtippte, bekam 54,9 m. | Kommazahlen bleiben im Lösungsweg sichtbar (`stellen()` in `kern/zahlen.ts`) |
| 2 | **Übergangslänge** · Einheiten-Falle (v in m/s) | Gleicher Fehler: „6 · 140 · 65“ statt „6 · 140,4 · 65“ | wie 1 |
| 3 | **Rampenvolumen** · Üben, Einheiten-Falle | Die Aufgabe sagte „l2 = l3 → Variante“, Lösungsweg und Tipp nutzten aber die allgemeine Formel (l1 + l2 + l3). Das Ergebnis war gleich, für Schüler aber widersprüchlich. | Formel-Schritt, Einsetzen und Tipp folgen jetzt dem genannten Fall: Variante `l1 + 2·l2` |
| 4 | **Rampenvolumen** · Einheiten-Falle (Liter) | Die Musterlösung war auf 100 l gerundet (963.700 l), im Lösungsweg stand 963.667 l | Musterlösung = Wert im Lösungsweg |
| 5 | **Atmendes Gleisende** · Aufgabentext | „Bettung frisch und stark verdichtet“ (p = 100 N/cm) widerspricht sich selbst. Frisch gestopfter Schotter ist locker, das sagt die App an anderer Stelle selbst. | geändert in „eingefahren und stark verdichtet“ |
| 6 | Kosmetik · Rampen und Übergangslänge | km/h-Schritt zeigte „144,0“, der Einsetzen-Schritt „144“ | einheitliche Stellenregel |

Warum der Prüfbot 1 und 2 nicht gefunden hat: Er erlaubt 1,2 % Rundungsabweichung je Rechenschritt. Ein neuer Test in `generatoren.test.ts` deckt genau diese Fälle jetzt fest ab.

## 3. Hinweise ohne Änderung (fachlich in Ordnung, nur zur Kenntnis)

- **Ausrundung, Umstellen Stufe 2:** Es können Neigungsdifferenzen wie 37,5 ‰ herauskommen. Das ist mathematisch korrekt, aber größer als auf Hauptbahnen üblich. Das ist bewusst eine Rechenübung.
- **Überhöhung, Einheiten:** u0 kann über 160 mm liegen (z. B. 242 mm). Das ist korrekt, weil u0 die *ausgleichende*, also theoretische Überhöhung ist.
- **Fahrzeugkräfte, Umstellen Stufe 1:** Gewichtskräfte bis rund 12.000 kN (ganzer Zug). Das ist korrekt.
- **Unklare Formeln** (`lvz-mit`, `lr-schramm`, `rz-aussen`) erscheinen weiterhin nur im Erklären-Modus mit dem Hinweis „Noch nicht bestätigt“ und nie in Aufgaben. Das hat die Durchrechnung bestätigt.
- **Rampenvolumen:** Die Deutung von hK als waagerechte Rampenlänge und l1/l2/l3 als wandparallele Kanten ist von Tim noch zu bestätigen. Die Rechnung ist in sich stimmig.

## 4. Freigabe

- Im Code (`src/app/shared/katalog.ts`) sind alle 20 Formelsammlungs-Kacheln jetzt standardmäßig **geprüft** (grüner Haken), sichtbar für alle Azubis mit Seiten-Login.
- **Auf dem Server** (15.11.2026, auf Tims Wunsch): alle 20 Kacheln erst auf **geprüft**, danach auf Tims Wunsch auf 🟡 **Testphase** gestellt, **für Gäste sichtbar**. Gegenprobe über `GET /api/apps`: 20 von 20. Frontend und Backend sind deployt. In der Testphase fragt jede App nach jeder Aufgabe „Alles richtig?“ / „Problem melden“.
- Die Seite bleibt hinter dem Seiten-Login. An der Sperre bis zum Impressum ändert sich nichts.

## 5. So wird die Prüfung wiederholt

```bash
npm run test:formeln          # 61 automatische Tests
npm run pruefbot:formeln      # Lösungswege von ~47.000 Aufgaben nachrechnen
npm run durchrechnen:formeln  # Protokoll: je App × Modus × Stufe eine Aufgabe (zum Nachrechnen von Hand)
# Oberflächentest: Frontend bauen, lokal ausliefern (Port 4321), dann
node <browser-automation>/browser.mjs http://localhost:4321/ --script tools/formelsammlung-tests/oberflaeche-qa.mjs --timeout 60000
```
