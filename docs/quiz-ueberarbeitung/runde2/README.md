# Quiz-Überarbeitung Runde 2 – 2026-11-18

Auftrag von Tim: Bei jeder Multiple-Choice-Frage sollen alle Antworten zur Frage passen. Man soll die richtige Antwort wissen müssen und sie nicht durch Ausschließen finden (Beispiel: Spurweite 1435 / 1500 / „Spannklemme“).

## Vorgehen

- Alle 403 Fragen der 16 Themen und die 10 Nivellier-Fragen einzeln gelesen.
- Ablenker ersetzt, die offensichtlich falsch, witzig oder themenfremd waren. Neue Ablenker sind typische Verwechslungen aus demselben Fachgebiet (z. B. Querverschiebe- statt Durchschubwiderstand, Lichtraum statt Gefahrenbereich, Zug- statt Druckspannung).
- Fragen mit „verratener“ Antwort neu gestellt (z. B. „Welche Maschine stopft das Gleis?“ – „Stopfmaschine“).
- Erklärungen und Quellen korrigiert, die zu einer ganz anderen Frage gehörten.
- Kein Antwort-Muster mehr: richtige Antwort nicht deutlich länger, nicht die einzige ohne „Nur …“.
- Position der richtigen Antwort bleibt gleichmäßig verteilt; Fragen-IDs unverändert (Fortschritt bleibt erhalten).

## Umfang

| Thema | geänderte Fragen | davon neu gestellt |
|---|---|---|
| Arbeitssicherheit | 9 | 0 |
| Bettung | 23 | 1 |
| Grundlagen | 17 | 2 |
| Handwerkzeuge | 11 | 1 |
| Kleineisen | 18 | 0 |
| Kleingeräte | 13 | 2 |
| LF10 | 14 | 0 |
| LF11 | 7 | 1 |
| LF12 | 12 | 0 |
| LF13 | 20 | 1 |
| LF14 | 16 | 0 |
| Messmittel | 10 | 0 |
| Schiene | 11 | 2 |
| Schwellen | 12 | 2 |
| Spurweite | 6 | 1 |
| Trassenplan | 24 | 0 |
| **Summe Themen** | **223** | **14** |
| Nivellieren (eigene Kachel) | 10 | 0 |

Fachlich korrigiert: Erklärung zu den Schutzschichten (lagen angeblich über der Bettung), Riffeln (nicht nur Bogeninnenschiene).

Einzelberichte je Thema (vorher → nachher, mit Grund): `docs/quiz-ueberarbeitung/runde2/<thema>.md`.
Hinweis: Bei kleingeraete kg-q5, arbeitssicherheit as-q9, lf10 LF10-Q13 und lf13 LF13-Q20/Q22 wurden danach noch „Nur …“-Ablenker umformuliert; der aktuelle Stand steht in `tools/quiz-ueberarbeitung/themen-runde2/`.

## Werkzeug

`node tools/quiz-ueberarbeitung/anwenden.cjs <thema> --runde2` liest `themen-runde2/<thema>.json`. Nur aufgeführte Fragen werden geändert; ein Eintrag ohne `choices` ändert nur Text/Erklärung/Quelle. Danach `node tools/quiz-ueberarbeitung/gesamtquiz-erzeugen.cjs` (Gesamtquiz + Prüfungssimulation). Die Nivellier-Fragen stehen im Generator und werden von dort auch in `src/assets/zusatz/nivellieren/quiz.json` übernommen.

## Offen

- 6 alte Admin-Überschreibungen für LF10 (Q6, Q15, Q19, Q22, Q23, Q24 vom 06.11.) sind auf dem Server aktiv und überdecken die neuen Fragen mit Witz-Ablenkern („nur den Drucker“). Admin → Fragen bearbeiten → LF10 → je Frage „Original wiederherstellen“.
- Deploy der Dateien auf den Server (siehe Update-Log).
