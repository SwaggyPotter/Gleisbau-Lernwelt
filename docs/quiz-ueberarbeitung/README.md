# Quiz-Überarbeitung (15.11.2026)

**Ergebnis:** Alle 403 Fragen der 16 Multiple-Choice-Themen (11 Wissenstests + Lernfelder 10–14) gelesen, fachlich geprüft und mit gleichartigen Antwortmöglichkeiten neu aufgebaut. LF01 ist ausgeblendet (Datei bleibt). Das Gesamtquiz bzw. die Prüfungssimulation wird jetzt aus diesen Themen erzeugt (413 Fragen inkl. 10 Nivellier-Zusatzfragen).

## Vorher → nachher

| Messgröße | vorher | nachher |
|---|---|---|
| Richtige Antwort deutlich die längste | 185 von 403 | 3 von 403 |
| Position der richtigen Antwort (A/B/C/D) | 262 / 88 / 47 / 6 | 105 / 102 / 99 / 97 |
| Abgeschnittene/kaputte Antworten | z. B. „Feldbahnsch“ | 0 |
| Fragen mit „ae/oe/ue“ statt Umlauten | 93 | 0 |
| Gesamtquiz | 200 Fragen, davon 72 LF01, alte LF-Texte | 413 Fragen aus den überarbeiteten Themen |

## Regeln für die neuen Antworten

1. Alle vier Antworten haben **den gleichen Typ** (alle Werte in derselben Einheit, alle Bauteile, alle Normen …).
2. **Ähnliche Länge und Genauigkeit** – die richtige Antwort verrät sich nicht durch Ausführlichkeit (Werkzeug prüft das automatisch).
3. Falsche Antworten sind **typische Verwechslungen** (z. B. Gleisabstand statt Spurweite, Ix statt Iy, Ril 408 statt Ril 132), keine Witzantworten.
4. Fragen, deren Fakten sich nicht sicher belegen ließen (Herstellerdatenblätter, Einzelstudien, Projekt-Trivia), wurden **durch sicheres Ausbildungswissen ersetzt** statt geraten.

## Behobene Fachfehler (falsche „richtige“ Antwort)

- **arbeitssicherheit / as-q15:** Die alte richtige Antwort nannte „Ril 132 (Züge fahren und Rangieren)“ – das ist die Ril 408.
- **bettung / t5q3:** Als richtig galt „50/70 mm nach DIN EN 13450“ – Standard ist 31,5/63 mm.
- **schwellen / t4q1:** Als richtig galt „Sicherung des Gleisabstands“ – gemeint ist die Spurweite. Gleisabstand bleibt als Verwechslungs-Ablenker.
- **spurweite / t2q2:** Als richtig galt „80 mm unter SO“ – laut § 5 EBO ist es der Bereich 0–14 mm unter SO (so stand es auch schon in Frage spurweite-g1).
- **spurweite / t2q5:** Als richtig galt „4,1 m Schieneninnenkante zu Schieneninnenkante“ – der Gleisabstand wird von Gleismitte zu Gleismitte gemessen, Mindestwert freie Strecke 4,00 m. 4,50 m (Bahnhof) als naheliegende Verwechslung.
- **spurweite / t2q6:** Als richtig galt „Breitspur (1435 mm …)“ – 1435 mm ist Regelspur. Kaputte Antwort „Feldbahnsch“ ersetzt, Erklärung war „Platzhalterfrage“.
- **trassenplan / trassenplan-n21:** Die Frage hatte ein- und zweigleisig vertauscht.

## Übersicht je Thema

| Thema | Fragen | Fachfehler | neu geschrieben | Details |
|---|---|---|---|---|
| arbeitssicherheit | 20 | 1 | – | [Bericht](arbeitssicherheit.md) |
| bettung | 41 | 1 | – | [Bericht](bettung.md) |
| grundlagen | 26 | 0 | – | [Bericht](grundlagen.md) |
| handwerkzeuge | 22 | 0 | – | [Bericht](handwerkzeuge.md) |
| kleineisen | 25 | 0 | – | [Bericht](kleineisen.md) |
| kleingeraete | 20 | 0 | – | [Bericht](kleingeraete.md) |
| lf10 | 24 | 0 | 23 | [Bericht](lf10.md) |
| lf11 | 23 | 0 | 23 | [Bericht](lf11.md) |
| lf12 | 23 | 0 | 23 | [Bericht](lf12.md) |
| lf13 | 24 | 0 | 19 | [Bericht](lf13.md) |
| lf14 | 24 | 0 | 24 | [Bericht](lf14.md) |
| messmittel | 20 | 0 | – | [Bericht](messmittel.md) |
| schiene | 24 | 0 | – | [Bericht](schiene.md) |
| schwellen | 22 | 1 | – | [Bericht](schwellen.md) |
| spurweite | 20 | 3 | – | [Bericht](spurweite.md) |
| trassenplan | 45 | 1 | – | [Bericht](trassenplan.md) |

## Noch offen

- Auf dem Server überschreiben 6 alte Admin-Änderungen (LF10-Q15, -Q19, -Q22 u. a., Stand 06.11.) die neuen LF10-Fragen. Sicherung: [server-overrides-sicherung-2026-11-15.json](server-overrides-sicherung-2026-11-15.json). Entfernen braucht Tims Freigabe.

## Werkzeug

```bash
node tools/quiz-ueberarbeitung/zeigen.cjs <thema>      # Thema kompakt anzeigen
node tools/quiz-ueberarbeitung/anwenden.cjs <thema>    # Überarbeitung aus themen/<thema>.json einspielen + prüfen
node tools/quiz-ueberarbeitung/gesamtquiz-erzeugen.cjs # Gesamtquiz neu erzeugen
```
