---
tags: [update-log, historie]
autor: Claude
---


### 2026-11-24 (71) — Inhalte aus der BSI-Schwellenbroschüre eingebaut (deployt 2026-11-24; Backup deploy/backup-bsi-inhalte-2026-11-24)
- Autor: Claude
- Auftrag Tim: BSI-Schwellenbroschüre ansehen (betonschwellenindustrie.de) und alles daraus einbauen. Quelle: 3. Aufl. 2025, Nachdruck 2026; Zusammenfassung in [[19-Gleisbau-Wissensbibliothek/Themen/Q01-BSI-Schwellenbroschuere-2026]].
- Kleineisen-Seite: 9 neue Oberbauarten als Gruppe „Weitere Oberbauarten (BSI-Broschüre)“: Leistenplatten-Oberbau (Lp 1a), Klemmplatten-Oberbau mit Bss 4a, Klemmplatten-Oberbau, Rusplatten-Oberbau, E 14, W 14 T 600, W 21 T 1000, Weiche Dübelverschraubung „DW“, Weiche Durchsteckverschraubung. 33 neue Teile, 2 neue Bauteil-Arten (Grund-/Zwischenplatte, Durchsteckverschraubung). Die Broschüre nennt keine Stückzahlen → Mengen aus den Schnittzeichnungen abgeleitet, Sets als „Mengen noch nicht fachlich geprüft“ markiert, mit „Noch offen“-Hinweisen; sie erscheinen nicht in Zufallsaufgaben, nur bei gezielter Auswahl. Bestehende Sets 01–39 unverändert.
- Quiz: 14 neue Fragen in „Schienenbefestigung und Kleineisen“ (Drehmoment 250 Nm, Luftspalt 0,5 mm, Montage W, KS vs. K, Ei 31/32, Dübel-Generationen, Ss 35/Sdü 25, Sdü S3, Sdü 26/Ss 36, Ersatzdübel, M 27 300 Nm, Leistenplatten-Oberbau) und 12 in „Schwellen“ (B 70 Gewicht/Länge/Neigung, So/Wo, Kennzeichnung S/N, Fußbreite, WS/WK, BBS 1, Bohrungen, Rheda, B 07). Je Frage Quelle mit Druckseite und PDF-Link. Fragenzahlen in topics.json und katalog.ts angepasst (39 bzw. 34).
- Glossar: 10 neue Einträge mit BSI-Quelle (Winkelführungsplatte, Schwellenschraube, Kunststoffdübel, Isoliereinlage, Klemmplatte, Leistenplatte, Bundschwellenschraube, Durchsteckverschraubung, Spannbetonschwelle, Besohlte Schwelle). Noch nicht vom Admin freigegeben.
- Zeichnungen/Fotos der Broschüre NICHT übernommen (urheberrechtlich geschützt).

### 2026-11-24 (70) — Bilder-Verwaltung vereinfacht: Ja / Nein + Kommentar, Kleineisen-Vorschläge integriert (deployt 2026-11-24; Backup deploy/backup-bilderverwaltung-2026-11-24)
- Autor: Claude
- Auftrag Tim: Kleineisen-Bilder zu den normalen Bildern packen; abgehakte Bilder sollen aussortiert werden statt in der Liste zu bleiben; „Behalten“/„Entfernen“ bewirkten gefühlt nichts; Konzept Ja/Nein + Kommentar übernehmen.
- Befund: „Entfernen“ blendete Bilder nur in Quizfragen aus, alles andere (Kleineisen-Seite, Kacheln) zeigte sie weiter; in der Liste blieben alle Bilder stehen (Filter stand auf „Alle“). „Behalten“ war nur eine Markierung ohne Wirkung. Stand Server: 47 Entfernen, 28 Behalten, Rest offen.
- Neu /konto/bilder: Quellen-Knöpfe (Alle, Kleineisen-Vorschläge, Bilder in der App, Deine Fotos, Hochgeladen) mit Anzahl offener Bilder; Stand-Knöpfe Offen (Standard) / ✓ Ja / ✗ Aussortiert / Alle; je Karte ✓ Ja, ✗ Nein, Kommentarfeld; Abhaken nimmt die Karte sofort aus „Offen“, „Rückgängig“-Leiste 8 s. Kategorie-Auswahl entfernt (gespeicherte Kategorien bleiben erhalten), „Unsicher“ entfällt. Kleineisen-Vorschläge zeigen „Ist das: <Teil>?“ und sind nach Teilen sortiert; Import/Rechercheauftrag steht unter der Quelle „Kleineisen-Vorschläge“. /konto/kleineisen-bilder leitet dorthin um, eigene Seite und Startseiten-Link entfernt.
- „Nein“ wirkt jetzt überall: core/quiz-aenderungen/bild-ausblenden.service.ts blendet jedes <img> mit aussortierter Adresse aus (Wikimedia-Varianten werden über den Dateinamen erkannt), Kleineisen-Seite filtert aussortierte Bilder aus ihrer Galerie (nächstes Bild rückt nach), Kategorie-Kacheln zeigen dann das Symbol. In der Bilder-Verwaltung bleiben sie unter „Aussortiert“ sichtbar.
- Backend: kleineisen_bildvorschlaege bekommt Spalte notiz (Kommentar), PATCH nimmt status und/oder notiz.
- Lokal mit nachgebautem Backend getestet (Ja/Nein/Rückgängig/Kommentar gespeichert, Umleitung, aussortiertes Foto F008 verschwindet auf /zusatz/kleineisen).

### 2026-11-24 (69) — Kleineisen-Bildvorschläge zum Abhaken (deployt 2026-11-24 nach Tims Freigabe; Backup deploy/backup-kleineisenbilder-2026-11-24)
- Autor: Claude
- Auftrag Tim: Für alle Teile aus „Kleineisen zusammenstellen“ im Internet Bilder suchen; als Admin eine Übersicht mit Bild, Teilname und Quelle, nur noch ✓ (ist es) oder ✗ (ist es nicht) anklicken; Vorschläge vor Bestätigung nicht für Gäste sichtbar. Später sollen weitere Vorschläge aus einem Claude-Rechercheauftrag dazukommen.
- Suche: Wikimedia Commons (Kategorien „Oberbau K“, „Vossloh rail fastenings“ + Volltextsuche), Herstellerseiten Vossloh (System W 14, KS 24) und Semperit (Wfp 3b-22). Ergebnis: 15 Bilder → 40 Vorschläge (ein Bild kann mehreren Teilen zugeordnet sein), jeweils als „genau“ (Typ erkennbar) oder „Beispiel der Bauart“. Typgenaue Fotos einzelner DB-Teile (Rpb 17/21, Zw 691/872, Kpo 9, Uls, Ei 31/32, Lp 1a) gibt es frei im Netz praktisch nicht; eBay/Bildersuchmaschinen blockieren automatische Abrufe.
- Lizenz: Commons-Bilder frei (CC BY-SA/GFDL/gemeinfrei). Vossloh- und Semperit-Bilder sind Herstellerbilder → in der Prüfseite mit „⚠ Lizenz klären“ markiert; vor einer Öffnung der Seite klären oder verwerfen.
- Backend: backend/src/routes/kleineisen-bilder.ts, Tabelle kleineisen_bildvorschlaege (status offen/ok/nein, UNIQUE teil+bild), Startwerte aus backend/src/data/kleineisen-bildvorschlaege.ts (nur neue werden eingefügt). GET /api/kleineisen-bilder öffentlich = nur bestätigte; /vorschlaege (Liste, PATCH Status, POST Import, DELETE) nur Admin.
- Frontend: Admin-Seite /konto/kleineisen-bilder (Link „Kleineisen-Bilder“ in der Admin-Leiste der Startseite): nach Bauteil-Art gruppiert, Filter Offen/Bestätigt/Verworfen/Alle, große ✓/✗-Knöpfe, Bild und „Quelle öffnen“ führen zur Originalseite, Liste „Noch ganz ohne Bild“. Unten: Rechercheauftrag für Claude kopieren (mit allen erlaubten Teil-IDs) + JSON-Import mit Prüfung der Teil-IDs.
- /zusatz/kleineisen lädt bestätigte Vorschläge nach und zeigt sie wie die festen Bilder (genau/Beispiel).
- Lokal mit nachgebautem Backend getestet (40 Karten, ✓/✗ gespeichert, falsche Teil-ID wird abgelehnt, Handy-Ansicht ok).

### 2026-11-24 (68) — Duellmodus gegen echte Mitspieler (deployt 2026-11-24 nach Tims Freigabe; Backup deploy/backup-duell-2026-11-24 inkl. db.sql.gz)
- Autor: Claude
- Auftrag Tim: Duellmodus, jeder kann sich mit einem anderen battlen, am Ende Ergebnisse vergleichen und Sieger bestimmen, auf dem Profil anzeigen, in der Lobby sehen, wer in welcher Kategorie sucht.
- Ablauf: /zusatz/quizduell ist jetzt die Duell-Lobby (altes Bot-Duell unter /zusatz/quizduell/bot). Kategorie wählen (alle Themen außer LF01 + „Alles gemischt“) → offenes Duell mit 10 zufälligen Fragen. „Wer sucht gerade?“ zeigt Name, Bild, Kategorie, Siege, ob gerade online (Lobby in den letzten 30 s offen) oder wartend. Sucht schon jemand dieselbe Kategorie, wird direkt angenommen. Nimmt jemand an, springt der Suchende automatisch ins Spiel. Herausforderer darf schon vorlegen (asynchron wie Quizduell).
- Spiel (/zusatz/quizduell/spiel/:id): 10 Fragen, je 20 s, zwei Gleise (du/Gegner, Gegner-Ergebnis erst nach eigener Antwort sichtbar), Server prüft jede Antwort. Sieger: mehr richtige, bei Gleichstand kürzere Gesamtzeit, sonst unentschieden. Warten auf den Gegner live, Ergebnis mit Pokal/Konfetti, Frage-für-Frage-Vergleich, Revanche. Level-/Abzeichen-Fenster werden während der Fragen zurückgehalten (belohnung.ts fensterPausieren).
- Backend: backend/src/routes/duelle.ts, Tabellen duelle + duell_antworten (ON DELETE CASCADE), offene Duelle verfallen nach 3 Tagen, laufende werden nach 3 Tagen gewertet. Max. 3 offene Suchen je Konto. GET /api/duelle/* vom Rate-Limit ausgenommen (Abfrage alle 2,5–3 s, Schul-WLAN = eine IP).
- Profil: Duell-Karte in der Übersicht (Siege/Unentschieden/Niederlagen/Siegquote, letzte 5 Duelle), Profil-Fenster mit Zeile „⚔️ Duelle“. /profil/me liefert duelle-Bilanz. Neue Abzeichen: Erster Duellsieg, Duell-Meister (10 Siege).
- Datenschutz: Abschnitt Duellmodus + Lerntage ergänzt, DATENSCHUTZ_VERSION 2026-11-24-1 (alle werden einmal neu gefragt).
- Nur mit Konto (auch Gastkonto); ohne Konto Hinweis + Link zum Bot-Duell.

### 2026-11-24 (67) — Animationen & Belohnungen: Quiz, Profil, Startseite (deployt 2026-11-24, Backup deploy/backup-effekte-2026-11-24 inkl. db.sql.gz)
- Autor: Claude
- Auftrag Tim: alle Ideen aus „Quiz und Lernen“, „Profil und Belohnung“, „Startseite und Bedienung“ einbauen (Designs je Saison, Signal-Farbsystem, eigene Lernfeld-Symbole später besprechen).
- Quiz: richtige Antwort leuchtet grün auf, falsche wackelt, richtige wird hervorgehoben (src/theme/effekte.scss, gilt für alle .quiz-card). Nivellieren/Prozentrechnung/Volumen zeigen jetzt sofort richtig/falsch und gehen nach 0,8 s (richtig) bzw. 1,4 s (falsch) automatisch weiter (vorher Sprung ohne Rückmeldung). Themenquiz: nach der letzten Frage Knopf „Zum Ergebnis“ (letzte Rückmeldung bleibt sichtbar).
- Fortschritt als Gleis mit Lok (shared/effekte/gleis-fortschritt, jede Frage = Schwelle grün/rot; > 40 Fragen durchgehendes Gleis). Ergebnis-Karte (shared/effekte/quiz-ergebnis): Punkte zählen hoch, 1–3 Sterne (ab 40/70/90 %), Konfetti aus Schotter und Schwellen bei 100 %. In allen 5 Quiz-Ansichten.
- Serie: ab 3, 5, 10 (jede weitere 10) richtigen in Folge Hinweis oben (Flamme / Signal auf Grün), zählt über alle Lern-Apps (core/profil/belohnung.ts serienZaehlerStarten).
- Profil: Level-Aufstieg als großes Fenster mit Plakette + Konfetti (statt kleiner Blase). Abzeichen-Fenster (Abzeichen klappt auf) statt Toast. Profilseite: Abzeichen klappen nacheinander auf. 5 neue Abzeichen: Oberbau-Kenner (50 richtige in Schiene/Schwellen/Kleineisen/Bettung/Spurweite), Kleineisen-Profi (30), Dranbleiber/Wochenserie/Eiserne Schiene (3/7/30 Tage am Stück).
- Tages-Serie: neue Tabelle lern_tage (Tag in Europe/Berlin, bei jedem /stats/sync), einmalig aus module_stats.updated_at vorbefüllt (19 Tage, 12 Konten). /profil/me liefert lerntage {tage, serie, besteSerie, heute} + abzeichen. Kalender (5 Wochen, Flammen) im Profil-Fenster (shared/effekte/lern-kalender).
- Startseite: Begrüßung je Tageszeit (Morgen/Tag/Abend/Nacht mit Sonne/Mond/Sternen, Signal leuchtet abends/nachts) mit Vorname und Tages-Serie, dahinter langsam fahrendes Gleis in Perspektive, Akzentfarbe des Designs. Kacheln heben sich beim Drüberfahren, werden beim Antippen kleiner.
- Bedienung: Draisine als Ladeanzeige (shared/effekte/lade, ersetzt alle 8 ion-spinner) und als Startbild in index.html; dünner Ladebalken oben bei Seitenwechseln > 150 ms.
- Schalter „Animationen & Effekte“ im Profil-Fenster (auch ohne Konto), localStorage glw-animationen; „Bewegung reduzieren“ am Gerät schaltet standardmäßig aus (html.glw-ohne-animation).
- Getestet lokal (Desktop + 390 px, simuliertes Konto für Level/Abzeichen/Kalender) und live (Begrüßung, Gleis, Rückmeldung).

### 2026-11-23 (66) — Daumen hoch/runter bei jeder Quizfrage (deployt 2026-11-23, Backup deploy/backup-daumen-2026-11-23)
- Autor: Claude
- Auftrag Tim: Bei jeder Quizfrage Daumen hoch (Frage gut) / Daumen runter (Problem), Zähler für alle sichtbar, nach Daumen runter kleines überspringbares Meldefenster.
- Baustein src/app/shared/frage-bewertung (standalone, natives <dialog>), eingesetzt in allen 5 Quiz-Ansichten: Themenquiz (auch Trassenplan), Gesamtquiz, Nivellieren, Prozentrechnung, Volumen. Formelsammlung/Quiz-Duell/Prüfungssimulation nicht (keine festen Einzelfragen bzw. kein Feedback während des Quiz).
- Backend: Tabelle frage_bewertungen (frage = "<thema>:<frage-id>", waehler = user:/geraet:, wert ±1), GET/POST /api/bewertungen, Admin-Liste GET /api/bewertungen/uebersicht (noch ohne Seite). Gleicher Daumen nochmal = zurücknehmen.
- Daumen runter mit Grund/Kommentar → normale Meldung (question_reports, reason „Daumen runter: …“) → Meldungen-Workflow.
- Datenschutztext ergänzt, DATENSCHUTZ_VERSION 2026-11-23-2 → alle stimmen einmal neu zu.
- Test auf der echten Seite: Zählen, Zurücknehmen, Fenster, Überspringen ok; Teststimmen wieder entfernt (Tabelle leer).

### 2026-11-23 (65) — Bilder zu den Kleineisen, Abgleich von Tims Fotos (deployt 2026-11-23, Backup deploy/backup-kleineisen-bilder-2026-11-23)
- Autor: Claude
- Kleineisen-Seite: neuer Reiter „4 · Bauteile mit Bildern“ (alle 40 Teile, Großansicht mit Blättern), Vorschaubilder in jeder Stückliste. Zuordnung in modules/zusatz/kleineisen/data/kleineisen-bilder.ts: „genau“ (Prägung lesbar/benannt) vs. „Beispiel“ (Bauart passt, Typ nicht bestimmt), gezielt je Teil.
- Quellen: 9 eigene Fotos (F001, F007, F008, F009, F024, F026, F032, F035, F039) + 7 Wikimedia-Commons-Bilder (S.Wetzel, Falk2, Alter Fritz, Polizeiruf; CC BY-SA/CC0), Letztere in bildnachweise.json und bilder-katalog.json ergänzt (Katalog von Hand, build-katalog.cjs würde Einträge verlieren).
- Stand: 10 Teile mit genauem Bild, 37 mit Beispielbild; ohne Bild: Lp 1a, Ei 31, Ei 32.
- Tims Uploads geprüft: keine App-Uploads in der DB; F001–F015 bewertet, F016–F039 offen. Abgleich mit der Vorlage im Foto-Inventar ergänzt (Korrekturen F016/F017, F035/F036/F039 = Oberbau Ks; F007/F008 Rph 6 mit Ss 8-150 statt -165).

### 2026-11-23 (64) — Datenschutzhinweise + Pflicht-Zustimmung (deployt 2026-11-23, Backup deploy/backup-datenschutz-2026-11-23)
- Autor: Claude
- Auftrag Tim: Datenschutzhinweise aktualisieren, jeder muss vor der Anmeldung einmal per Häkchen zustimmen.
- Text: src/app/shared/datenschutz/datenschutz-text.component.html (beruht auf den echten Tabellen; Version in datenschutz.ts, bei wesentlicher Änderung erhöhen → alle werden neu gefragt). Seite /datenschutz (öffentlich), Link im Fuß der Startseite.
- Pflicht-Häkchen in der Login-Maske (Anmelden + Gastzugang, Fenster mit dem Text) und auf /konto/registrieren. Wer schon angemeldet ist, bekommt einmal ein Zustimmungsfenster (Ablehnen = abmelden).
- Zustimmung je Gerät im localStorage (glw-datenschutz) und am Konto: users.datenschutz_am/_version (Gast, Registrierung, POST /api/auth/datenschutz). Admin sieht es in „Konten & Aktivität“ je Konto.
- Damit der Text stimmt: Server-Protokoll ohne Authorization/Cookie/Gate-Header (pino redact), API-Log auf 3 × 10 MB begrenzt (docker-compose logging).
- Offen: Verantwortlicher (voller Name, Anschrift) fehlt – steht als „folgt mit dem Impressum“. Bekannte Lücke: quiz_sessions hat keinen ON DELETE, Konto-Löschung könnte daran scheitern (nicht geprüft).

### 2026-11-23 (63) — Live-Anzeige „Gerade online“, neues Seiten-Passwort (deployt 2026-11-23, Backup deploy/backup-kleineisen-2026-11-23)
- Autor: Claude
- Problem Tim: Startseite zeigte 6 online, unter Aktivität war niemand zu sehen. Ursache: Online-Zähler war ein anonymer Ping je offenem Browser (jede Minute), die Aktivität meldet nur Seitenwechsel/Bedienung – beides nicht verknüpft.
- Fix: Presence-Ping schickt jetzt Konto (Auth-Interceptor) und aktuelle Seite, auch bei jedem Seitenwechsel. Tabelle presence + user_id, pfad, seit. Neuer Admin-Endpunkt GET /api/presence/live. Auf „Konten & Aktivität“ oben Kasten „Gerade online“ (Name, Gast/Admin, aktuelle App, seit wann, grau = Tab im Hintergrund), alle 20 s neu.
- Seiten-Passwort neu (siehe Gedächtnis server_deployment). Altes gilt weiter für gespeicherte Anmeldungen, damit niemand abgemeldet wird (site-gate, Caddyfile, forum.ts).

### 2026-11-23 (62) — Neue Seite „Kleineisen zusammenstellen“ (/zusatz/kleineisen, deployt 2026-11-23)
- Autor: Claude
- Auftrag Tim: Kleineisen je Oberbau selbst zusammenstellen, Beispiel K 49 Holzschwelle Gruppe 1 (Rph 1, Ss 8/165, Fe 6, Zw 686, Hs 26/65 mit M 22, Kpo 6; 2 Auflager je Schwelle).
- Modi: Zusammenstellen (Teile-Regal mit Ablenkern, Menge je Schwelle, Prüfen/Lösung), Stückliste (je Auflager/Schwelle/gesamt für n Schwellen), Bedarf berechnen (Zufallsaufgabe).
- Daten: modules/zusatz/kleineisen/data/kleineisen-sets.ts — neue Sets dort ergänzen, Mengen je Auflager. Kachel spiel-kleineisen, Statistik-Schlüssel zusatz:kleineisen.
- Nachtrag gleicher Tag: Tim schickte Fotos der Unterrichtsvorlage „Oberbauarten im Detail“ (Nr. 09–39, Quelle „Befestigungsmittel mit Tabellen“ S. 29–45). Alle 31 Sets übernommen (K, KS, W 3 St, W 3, W 14K, W 14K 900, W 97, L/Skl), inkl. Prüfhinweisen der Vorlage. Hakenschraube mit Mutter als eine Position (Hs 2665/3255 mit DB M 22), Alternativen („Skl 12 oder 24“, „Zw 872/691/686“) zählen beim Zusammenstellen jeweils als richtig.
- Nachtrag 2: Nr. 01–08 (K auf Holz Gruppe 1 und BS 65/66, PDF-S. 22–28) ergänzt, neues Teil Rph 6. Nr. 01 bestätigt Tims erstes Beispiel inkl. 6 × Fe 6 je Auflager; das ungeprüfte Set ist durch Nr. 01 ersetzt. Jetzt 39 Sets, alle aus der Vorlage. Offen nur noch: Was ist „AHS“? Nicht deployt.

### 2026-11-19 (61) — Quiz-Bilder: alle alten raus, nur passende eigene Fotos rein (deployt 2026-11-19, Backup deploy/backup-bilder-2026-11-19)
- Autor: Claude
- Auftrag Tim: Bilder passten oft nicht zur Frage (z. B. Spannklemme) – alle Bilder aus allen Quiz entfernen, dann Tims kategorisierte Fotos passend einsetzen.
- 157 imageKeys aus allen 17 Themenquiz-Dateien entfernt (auch lf01). Server-Überschreibungen hatten keine Bilder. Gesamtquiz hatte nie Bilder (neu erzeugt).
- schiene-f1/f2/f3 („Welcher Schienenfehler ist auf dem Bild zu sehen?“) als beschreibende Fragen umformuliert (Riffeln, Head Checks, Squat).
- 24 Fragen bekommen Tims eigene Fotos (foto:F001–F039), jedes Foto einzeln angesehen: Spannklemmen/W-Befestigung, Rippenplatte/Oberbau Ks, Zwischenlagen, Laschen- und Isolierstoß, Herzstück, Radlenker, Gleitstühle, Betonschwellen. Zuordnung mit Begründung in tools/quiz-ueberarbeitung/bilder-neu-2026-11-19.cjs.
- Nicht verwendet: F003, F007, F010, F011, F012, F018–F025, F027, F028, F030 (keine passende Frage oder Beschreibung unklar). Bild-Spiele (Baumaschinen/Schienen erkennen, Nivellierlatte) bewusst unverändert.

### 2026-11-19 (60) — Sterne je Konto, Profil-Knopf mit Level/XP, Belohnungseffekt (deployt 2026-11-19, Backup deploy/backup-profil-2026-11-19)
- Autor: Claude
- Sterne (Startseite + Formelsammlung) zählen nur noch je Konto (auch Gastkonto) aus module_stats; ohne Konto keine Sterne (shared/sterne.ts, setzeKontoAntworten).
- Alle Antworten gehen jetzt ans Konto, auch Quiz-Duell, Schienenmesser, Schienenraten, Tycoon (vorher nur lokal): ProfilSyncService.lokalZaehlen meldet über statische Instanz und löst das Ereignis glw-antwort aus.
- Profil-Knopf oben rechts (core/profil/profil-widget.component.ts): Profilbild oder Figur, Ring = XP-Balken, Level darunter; Fenster mit Bild ändern (256×256 JPEG), Name ändern (Gäste behalten „(Gast)“), Level-Titel, Zahlen, Link zum Profil. Erste Kopfzeile jeder Seite rückt 62 px ein (styles.scss). Nicht auf Quiz-Show, Tycoon, 3D-Modelle.
- XP: +10 je richtige Antwort (rückwirkend aus module_stats). Level L→L+1 braucht 100+50·(L−1) XP; Titel Neuling … Bauleiter, danach Gleisbau-Legende (shared/level.ts).
- Effekt: Sterne-Explosion am Klickpunkt, „+10 XP“ fliegt zum Profil-Knopf, Balken füllt sich bei Ankunft; Level-Aufstieg mit großer Explosion und Blase (core/profil/belohnung.ts). Reduzierte Bewegung respektiert.
- Backend: routes/profil.ts (GET /api/profil/me, PUT/DELETE /api/profil/bild, PATCH /api/profil/name), Spalte users.avatar_bild, /stats/sync liefert xp.

### 2026-11-19 (59) — Admin-Seite „Konten & Aktivität“ (deployt 2026-11-19, mit Quiz-Runde 2)
- Autor: Claude
- Auftrag Tim: alle Konten sehen, wann wer da war, wer wie viele Meldungen gemacht hat, was am meisten genutzt wird (um das zuerst zu optimieren).
- Backend: neuer Endpunkt GET /api/aktivitaet/uebersicht (nur Admin) in backend/src/routes/aktivitaet.ts – alle Konten ohne Tycoon-Bots, Gast-Gruppe, angelegt, letzte Anmeldung, Tage der letzten 30 Tage, Meldungen (Liste), Quiz-Antworten je Modul, Forum-Beiträge, zuletzt geübt/Tycoon; dazu App- und Modul-Rangliste (getrennt nach Admin).
- Frontend /konto/aktivitaet: Reiter Konten (Suche, Gruppe, Sortierung, 30-Tage-Leiste, aufklappbare Meldungen), Was genutzt wird (App-Rangliste, Quiz-Rangliste, Meldungen nach Thema; Admins standardmäßig ausgeblendet), Geräte ohne Konto.
- Befund 19.11.: 19 Gastkonten (BBG3 9, Infrago Ost 3 10); 8 BBG3-Konten seit 11.11. nicht mehr da; Nivellierlatte ist die mit Abstand meistgenutzte App bei Azubis.
- Server-Backup: deploy/backup-konten-2026-11-19/ (backend-routes.tgz, frontend-dist.tgz). Build in www/ enthält auch die Quiz-Runde 2.

### 2026-11-18 (58) — Quiz-Überarbeitung Runde 2: „man muss es wissen“ (deployt 2026-11-19)
- Tims Auftrag: Jede Multiple-Choice-Antwort soll zur Frage passen, keine Ausschluss-Lösungen mehr. Alle 403 Themenfragen + 10 Nivellier-Fragen gelesen; 223 Themenfragen + 10 Nivellier-Fragen geändert, 14 Fragen neu gestellt (z. B. „Welche Maschine stopft?“ → DGS-Frage). Bericht `docs/quiz-ueberarbeitung/runde2/README.md`.
- Witz-/Fremd-Ablenker ersetzt durch typische Fachverwechslungen; „Nur …“-Muster entfernt; ~30 Erklärungen/Quellen, die zu anderen Fragen gehörten, korrigiert (v. a. Trassenplan, Kleineisen, Handwerkzeuge).
- Nivellier-Kachel (`src/assets/zusatz/nivellieren/quiz.json`): vorher immer Antwort B + Ablenker wie „Akkus entnehmen“ → jetzt dieselben überarbeiteten Fragen wie im Gesamtquiz, Positionen verteilt.
- Werkzeug: `anwenden.cjs <thema> --runde2` (Teil-Patches aus `themen-runde2/`). Gesamtquiz neu erzeugt (413 Fragen).
- Offen: Deploy (Upload vom Auto-Mode blockiert) und 6 alte LF10-Server-Überschreibungen („Original wiederherstellen“ im Admin).

### 2026-11-15 (57) — Multiple Choice Gleisbau, Forum für alle, Quiz-Überarbeitung (deployt 2026-11-15)
- Startseite: Spiele · Rechner (statt „Rechner & Trainer“) · Berufsschule · **Multiple Choice Gleisbau** (11 Wissenstests + LF10–14 + Gesamtquiz + Prüfungssimulation + Quiz-Duell, `MULTIPLE_CHOICE_TILES`) · Mehr (mit Forum für alle). LF01–09 ausgeblendet (Datei bleibt, Quiz-Duell filtert lf01).
- Forum: Konto ODER Seiten-Login (Header x-glw-gate = Gate-Cookie-Hash, Geräte-Schlüssel, Anzeigename), Kategorien, Suche, Avatare, neue Optik; ohne Seiten-Login 401. DB: gast_name/gast_key/kategorie.
- Alle 403 Fragen der 16 Themen mit Faktencheck neu aufgebaut (Werkzeug `tools/quiz-ueberarbeitung/`, Bericht `docs/quiz-ueberarbeitung/README.md`): richtige Antwort klar am längsten 185 → 3, 7 Fachfehler behoben, LF10–14 passend zu den Kachelthemen neu geschrieben, unbelegbare Datenblatt-/Trivia-Fragen ersetzt. Gesamtquiz aus den Themen neu erzeugt (413 Fragen, ohne LF01).
- Aufräumen (gleicher Tag): Quiz-Duell zurück zu „Spiele“, „Nivellieren im Gleisbau“ (Wissensquiz) → „Multiple Choice Gleisbau“, doppelte Kachel „Offline-Modus“ unter „Rechner“ entfernt (gibt es als „Offline nutzen“ unter „Mehr“), Trassenplan eigener Ordner (`TRASSENPLAN_TILES`).
- Startseite selbst einteilen (Admin): Knopf „✎ Startseite bearbeiten“ → Ordner anlegen/umbenennen/färben/sortieren/löschen (nur leer), Apps per Auswahl verschieben und sortieren, „↺ Standard“. Gespeichert auf dem Server (`/api/startseite`, Tabelle `startseite_layout`, Lesen offen, Ändern nur Admin), gilt für alle. Neue Apps landen automatisch im Standard-Ordner bzw. „Neue Apps“. Bei eigener Aufteilung gilt die Reihenfolge des Admins (keine Sortierung nach Freigabe).
- Sicherheit: Admin hat wieder ein eigenes Passwort (nicht mehr = Seiten-Passwort). Das Seiten-Gate meldet nicht mehr automatisch als Admin an; beim Passwortwechsel beendet der Server alle alten Admin-Sitzungen. Nur Tim kann damit Startseite, App-Status, Fragen usw. ändern.
- Offen: 6 alte Server-Überschreibungen (lf10) überdecken neue LF10-Fragen – Löschen braucht Tims OK (Sicherung in docs/quiz-ueberarbeitung).

### 2026-11-15 (56) — Formelsammlung: komplette Durchrechnung + Freigabe für die Schüler (deployt 2026-11-15; alle 20 Kacheln erst „geprüft“, auf Tims Wunsch danach auf 🟡 „Testphase“ + „für Gäste sichtbar“)
- Bericht: `docs/formelsammlung-freigabe/FREIGABE-BERICHT-2026-11-15.md`; Protokoll aller 153 Aufgaben (17 Apps × Üben/Umstellen/Einheiten × Stufe 1–3) + 32 Rechner von Claude von Hand nachgerechnet: alle Ergebnisse richtig.
- Oberflächentest im Browser (`tools/formelsammlung-tests/oberflaeche-qa.mjs`): 459 Aufgaben richtig gewertet, 51 falsche abgelehnt, 32 Rechner reagieren, 17 Prüfungen je 8/8, 0 KaTeX-/Konsolenfehler.
- Behoben: gerundetes v im Lösungsweg (Rampen, Übergangslänge: „61“ statt „61,2“), Rampenvolumen-Variante (Lösungsweg nutzte allgemeine Formel), Liter-Musterlösung ≠ Lösungsweg, Text „Bettung frisch und stark verdichtet“ → „eingefahren und stark verdichtet“. Neuer Regressionstest, `npm run durchrechnen:formeln`, Auswahlknöpfe tragen `data-wert` (für Tests).
- Freigabe: alle 20 Formelsammlungs-Kacheln im Katalog `geprueft: true`. Server hat noch Pfeilhöhe/Kreisbogen/Ausrundung auf „Testphase“ → im Drei-Punkte-Menü auf „geprüft“ stellen.

### 2026-11-15 (55) — Guru: Gehirn-Netz wie Obsidian, größeres Eingabefeld (deployt 2026-11-15)
- Neuer Reiter „🕸 Netz“ (`GET /api/guru/graph`): Notizen als Punkte (Farbe = Ordner), [[Links]] als Linien, Klick zeigt Herkunft (Guru/Tim/Website), Datum, Links rein/raus, fehlende Links; Liste „Zuletzt angelegt“.
- Eingabefeld leert sich nach Enter zuverlässig (Spracherkennung wird abgebrochen statt gestoppt), Feld größer.

### 2026-11-13 (54) — Guru-Chat: sofortiges Feedback (deployt 2026-11-13)
- Enter → eigene Nachricht erscheint sofort, Feld wird frei, Denkblase „🤖 Denkt nach … 12 s“ (zählt hoch). Server antwortet sofort, die Guru-Antwort entsteht im Hintergrund; die Seite fragt alle 1,5 s nach (`GET /guru/chat?nach=<id>`).
- KI-Warteschlange mit Vorrang: Chat-Fragen vor Aufträgen/Nachtarbeit (laufende Rechnung wird nicht abgebrochen); Denkblase sagt dann „Wartet kurz – die KI rechnet noch an einem Auftrag …“. Live-Ansicht oben: „💬 Beantwortet deine Frage: …“.

### 2026-11-13 (53) — Bahn-Guru mit eigener KI, Aufträgen, Nachtschicht, Live-Anzeige (deployt 2026-11-13)
- **KI auf dem michiserver**: neuer Container `ki` (Ollama, `docker-compose.yml`), Modell **qwen3.5:4b** (Q4, 3,3 GB, kann auch Bilder sehen). Nur CPU: max. 4 von 6 Kernen, 4,5 GB RAM-Grenze, entlädt nach 5 Min. Messung: Text ~6 Token/s (Antwort 20–60 s), Foto ~50 s; API-Antwortzeit währenddessen 2–27 ms (Website bleibt flüssig). 2B-Modell getestet und verworfen (erfindet mehr). Bilderkennung von Fachteilen noch zu ungenau (Spannklemme nicht erkannt) → später mit Tims eigenen Fotos als Vorschlag + Bestätigung.
- **Website einlesen**: Beim Öffnen der Guru-Seite schickt Tims Browser einen Snapshot (alle Apps, 49 Formeln mit Variablen/Einheiten, Glossar, alle Quizfragen) → Notizen `Seite/Apps/…`, `Seite/Formeln/…`, `Seite/Glossar.md` (nur bei Änderung, Hash in `System/Website-Stand.md`).
- **Chat mit KI**: Antworten nur aus gefundenem Kontext (Notizen, Seite, Meldungen, Forum); bei Rechen-Begriffen bekommt die KI das Formelverzeichnis und ordnet falsch verstandene Wörter zu („Fallhöhe“ → Pfeilhöhe). Weiß sie nichts → `Offene Fragen.md`.
- **Aufträge**: „Auftrag: …“ / „Guck mal nach …“ → Warteschlange `guru_auftraege`; der Guru wählt passende Formeln/Apps (auch per KI), schreibt `Lernen/<Thema>.md` (Worum geht es, Formel + Einheiten, 3 Prüfungsfragen, Unklar) und meldet sich im Chat.
- **Nachtschicht**: ab 2 Uhr `Meldungen/<Thema>.md` + Übersicht, `Tagebuch/<gestern>.md` (KI-Zusammenfassung); 6 Uhr `Berichte/<heute>.md`; 1–5:30 Uhr lernt er selbstständig App für App → `Lernen/Apps/<App>.md` (alle 14 Tage neu).
- **Obsidian-Stil**: [[Verknüpfungen]] klickbar, Rückverweise („Verlinkt von“), #tags, Markdown-Darstellung.
- **Live**: Guru-Seite zeigt „Was macht er gerade“, Aufträge, Arbeitsprotokoll (`guru_log`, alle 4 s). Startseite (nur Admin): grüner leuchtender Punkt mit Anzahl aktiver Leute je App (letzte 3 Min.), orange leuchtender Rand + „🤖 Bot gerade hier aktiv“ wo der Guru lernt.
- Aktivität- und Guru-Seite hatten das Konto-Design nicht eingebunden (weißer Hintergrund) → nachgezogen.
- Spiegel ins Obsidian-Gehirn: `node tools/guru-sync.cjs` → `Ki Datenspeicher/21-Gleisbau-Guru/` (nur lesend vom Server).

### 2026-11-13 (52) — Gleisbau-Guru: Admin-Chatbot (regelbasiert, ohne KI) (deployt 2026-11-13)
- Admin-Leiste „🤖 Guru“ → `/konto/guru`. Chat mit Spracheingabe (Mikrofon, Web Speech API), Schnellknöpfe Bericht/Meldungen/Hilfe/Merke/Für Claude.
- Backend `backend/src/routes/guru.ts` (`/api/guru`, nur Admin), Tabellen `guru_notizen` (Gehirn: Markdown-Dokumente mit Pfad) und `guru_chat`. Liest Meldungen, Forum, Chat, Aktivität, Konten – schreibt NUR in die eigenen Tabellen.
- Alles, was Tim schreibt → `Gespräche/JJJJ-MM-TT.md`. „Merke: Thema: …“ → `Wissen/Thema.md`. „Für Claude: …“ → `Für Claude.md`. „Bericht“ → `Berichte/JJJJ-MM-TT.md`. Nichts gefunden → `Offene Fragen.md` (Wochen-Durchsicht Claude + Tim).
- Suche: Apps (Katalog), Glossar, alle Themenquiz-Fragen (im Browser), dazu Notizen, Meldungen, Forum (Server).
- Gehirn-Ansicht: Notizen nach Ordnern, lesen, bearbeiten, löschen, einzeln oder alle als .md herunterladen.
- Offen: Bericht automatisch jeden Morgen (+ optional E-Mail), echte KI später.

### 2026-11-13 (51) — Tycoon: Störungen raus, Geld halb aus Lernen (deployt 2026-11-13)
- Keine Störungen mehr (weder Verschleiß noch Wetter), keine Streckentrupps (Leiste, Strecken-Panel, Personal), Schwierigkeitsmodus und „Können (Eigenleistung)“ raus, Abzeichen „Störungsprofi“ raus. Alte Spielstände: offene Störungen/Trupps werden beim Laden verworfen. Wetter bremst weiterhin ohne Schutz.
- Neu „💶 Tagesfragen“ unter 🎓 Lernen: 5 Fragen quer durch alle Themen; jede richtige bringt ca. 3 Minuten der laufenden Einnahmen (gleitender Mittelwert der passiven Einnahmen, mind. 150 €), höchstens 20 bezahlte Antworten pro Tag → bei ~1 Std. Spielen am Tag etwa 50 % passiv / 50 % Wissen. Danach weiter üben ohne Geld.
- Jede Antwort im Tycoon zählt jetzt für die Sterne der passenden Lern-App (`themenquiz:<thema>`, auch serverseitig über ProfilSync), statt nur `zusatz:tycoon`.
- Tutorial-Schritt „Störung beheben“/„Streckentrupp“ ersetzt durch „Mit Wissen verdienen“ (9 statt 10 Schritte). Gleisbau-Rotte und Gleismesszug geben jetzt Lernprämie statt Störungsbonus, Schleifzug: 20 % weniger Verschleiß.

### 2026-11-12 (50) — Formelfinder → „Formelquiz“ zum Blättern; Admin „Benennen“ entfernt (deployt 2026-11-12)
- Formelquiz (`/berufsschule/formelsammlung/formelquiz`, alter Pfad `formelfinder` leitet um; Kachel-ID `formelsammlung-formelfinder` bleibt wegen Status/Sternen): oben die Textaufgabe, darunter die Formelsammlung zum Blättern – 17 Seiten in fester Reihenfolge (Nr. der App), jede gleich aufgebaut: Skizze(n) wie im Erklären-Modus, dann alle Formeln mit Variablen + Einheiten. Formel antippen = Antwort. Gleichwertige Formeln (z. B. hf-sehne/hf-halbsehne) zählen als richtig. Blättern per ◀/▶, Wischen oder Inhaltsverzeichnis; Seite wird gemerkt (wie ein offenes Buch). Nach falscher Antwort: „Zur richtigen Seite blättern“. Thema wird erst nach der Antwort verraten.
- Admin-Leiste: „Benennen“ raus (doppelt zu „Bilder“), `/konto/benennen` leitet auf `/konto/bilder`.

### Gleisbau-Guru (Tims Vorgabe 2026-11-12, Plan)
- Läuft auf dem michiserver (schwach → erst regelbasiert, KI später), liest NUR Website-Daten (Meldungen, Forum/Chat-Texte, Aktivität, Fehler), ändert nichts an der Website.
- Eigenes „Gehirn“ aus Markdown-Dateien, die er selbst anlegen/ändern/löschen darf – sonst nichts.
- Weiß er nicht weiter → legt er eine Notiz für Claude ab. Wöchentlich: Claude + Tim prüfen, was er gesammelt hat, und korrigieren.
- Tägliche Zusammenfassung im Admin-Bereich (später optional E-Mail).

### 2026-11-12 (49) — Formel-Prüfbot + 3 Korrekturen in der Formelsammlung (deployt 2026-11-12)
- Neu: `tools/formelsammlung-tests/pruefbot.ts` (+ `.cjs`), Start: `node tools/formelsammlung-tests/pruefbot.cjs bericht.md` (PRUEF_N = Aufgaben je App/Modus/Stufe, Standard 150).
- Rechnet die ANGEZEIGTEN Lösungswege nach (jede „= … =“-Kette, Einheiten umgerechnet mm/cm/m/km, N/kN, %/‰ …), prüft Endergebnis = Lösung, Einheit vorhanden + gleich der gesuchten, gegebene Werte mit Einheit; dazu alle Rechner (Startwerte + 40 realistische Eingaben) und alle Variablen der Formeldaten.
- Gefunden + behoben: Temperatur-Rechner sprang von σ·A direkt zu kN ohne Einheiten (jetzt „σ · A = … N/mm² · … mm² = … N = … kN“); Ausrundung Kette zeigte y gerundet auf ganze mm (13 mm), Lösung aber 12,5 mm (jetzt gleiche Nachkommastellen); Ausrundung Einheiten-Falle: Mindestwert 2000 m jetzt auch als Rechnung im Lösungsweg.
- Endstand: 47.180 Aufgaben, 84.617 Rechenschritte, 0 Fundstellen; `npm run test:formeln` 60/60 grün.
- „Fallhöhe“ gibt es nicht – vermutlich Pfeilhöhe (Spracherkennung); Pfeilhöhe ist sauber.

### 2026-11-12 (48) — Sternstufen neu: 1 / 10 / 50 / 150 / 250 (deployt 2026-11-12)
- Tim wollte 1/10/100/200/250; gleichmäßiger gestaffelt (kein Hängen bei 2 Sternen, 5. Stern nicht nur 50 nach dem 4.). `shared/sterne.ts` + Texte Startseite/Formelsammlung.

### Offene Wünsche Tim 2026-11-12 (Reihenfolge laut Tim)
1. Formel-Prüfbot: jede Formelsammlungs-App durchrechnen, Ergebnis + Einheiten prüfen, Screenshot je App.
2. Tycoon: Störungen/Trupps/Wetter-Störungen raus; Geld 50 % passiv + 50 % tägliche Fragen mit Tageslimit; Antworten zählen in die Sterne der passenden App.
3. Sprach-Meldungen (Mikrofon im Melde-Fenster) + Sammelstelle: tägliche Zusammenfassung im Admin, erst regelbasiert ohne KI, KI später.
4. Prüfungsrelevanz-Abzeichen je App (★★★ Kernthema/★★/★), Admin änderbar, „kam bei mir dran“-Rückmeldung. Basis: IHK-PAL-Struktur (W26: Gleise + Weichen je 25 gebundene + 8 offene Aufgaben, WiSo; Hilfsmittel Formelsammlung/Tabellenbuch/Taschenrechner), Praxis S25: Holzschwelle aufplatten, Rippenplatten, Ausgleichslaschen, Brennschneiden, Stoß herstellen, Weicheninspektion, Schienenkopfverschleiß, Stoßlücke, Visiergerät. Echte Prüfungsaufgaben sind NICHT öffentlich.
5. Bilder: alle automatisch gesetzten Bilder raus; Admin lädt eigene Fotos hoch (Handy) und beschreibt/kategorisiert per Spracheingabe.

### 2026-11-12 (47) — Materialrechner: Modus „Baustelle“ (Gleiserneuerung) (deployt 2026-11-12)
- Neuer Standardmodus „🏗 Baustelle“, alter Modus bleibt als „📐 Volumen & Gewicht“.
- leicht: Länge, Oberbau und Schwellenzahl vorgegeben, Teile + Stück je Schwelle stehen da → Gesamtmenge je Teil ankreuzen.
- mittel: Länge + Oberbau in Worten + Teilung; Schwellen selbst rechnen, aus 12 Kleineisen die richtigen anhaken + Menge (Folgefehler aus falscher Schwellenzahl wird nicht doppelt bestraft).
- schwer: nur „km von – bis, Gleiserneuerung gegen Oberbauanordnung 60E2 – B90 – W 14 – 60 cm“ (oder „1.667 Schw./km“); Baulänge, Schwellen, Teile, Schiene (2 × L) eintragen.
- Daten: `materialrechner/data/oberbau.ts` (B90/B70 mit W 14, Holz mit Ks und K). **Zu prüfen (Tim):** Ss 8 je Rippenplatte (4), Teilungen (Beton 60 / Holz 65 cm), Schienenzuordnung B70→54E4, Holz→49E1.

### 2026-11-12 (46) — Schienen erkennen: neue Querschnittszeichnungen mit Bemaßung (deployt 2026-11-12)
- `shared/schienenprofile.ts`: neue Zeichenfunktionen (gewölbte Fahrfläche, runde Kopfkanten, Laschenschrägen 1:4, ausgerundeter Steg, geneigter Fuß mit Fußrand; Rillenschiene asymmetrisch mit Fahrkopf/Rille/Leitlippe; Kran, Stromschiene, Spurrille neu).
- `schienenBemassung()`: Höhe links (gelb hervorgehoben), Kopfbreite oben, Fußbreite unten mit Maßpfeilen.
- Modus 1 zeigt je Form ein echtes Beispielprofil (S 14, UIC 60, A 75, Ri 60/10, Zu 1-60, Form S 49, STR 40) mit Höhe, gleicher Maßstab. Modus 2 alle Maße. Modus 3 „H = ?“, nach Prüfen echte Werte.
- Fertige frei nutzbare Maßzeichnungen für ~50 Profile gibt es nicht (Norm EN 13674-1 kostenpflichtig) → selbst gezeichnet.

### 2026-11-12 (45) — Quiz-Show: „Neue Show (neuer Code)“ auf der Bühne (deployt 2026-11-12)
- Tim kam nicht aus Show 4619 raus: Bühne merkt sich den Code (localStorage `glw-quizshow-code`) und lädt immer dieselbe Sitzung.
- Startbild der Bühne: Knopf „🆕 Neue Show (neuer Code statt XXXX)“ mit Rückfrage → Code vergessen, Klänge/Timer/Siegerehrung stoppen, frische Sitzung holen. Nur Frontend.
- Tablet danach per „Andere Bühne“ auf den neuen Code umstellen.

### 2026-11-12 (44) — Quiz-Show: „Gewinner anzeigen“ mit Drama, Punkte geheim (deployt 2026-11-12)
- Backend: Aktion „sieger“ (phase=ende, siegerNr++), siegerNr in der Bühnensicht.
- Bühne: Siegerehrung „Und gewonnen hat …“ – alle Balken gleich mit „?“, Licht läuft 4 Runden klackend über die Balken, wird langsamer, stoppt beim Gewinner → echte Punkte, Gewinner grün, Rest blass, Fanfare; Gleichstand wird genannt.
- Während des Quiz keine Punktzahlen mehr auf dem Beamer: Balken klein/gleich, bei jeder Punktvergabe wackeln alle zufällig (~3 s), bei der nächsten Frage wieder klein.
- Fernbedienung: grüner Knopf „🏆 Gewinner anzeigen“ (mit Rückfrage).

### 2026-11-12 (43) — Quiz-Show: Hintergrund-Atmosphäre + Countdown 5/10 s (deployt 2026-11-12)
- ton.ts: ambienteStart/Stopp (leiser Teppich + sanftes „Ding“ alle 1,5 s), countdownTick, zeitAus.
- Bühne: Atmosphäre nur wenn kein Fragen-Sound läuft (Startbild, Zusatzrunde, nach der Auflösung ~3,5 s verzögert, Ende); stoppt bei Frage-Start und Countdown. Countdown-Kreis oben rechts, Restzeit vom Server (Uhrzeit egal).
- Fernbedienung: „⏱ 5 s“, „⏱ 10 s“, „Timer stopp“, „🎵 Hintergrund an/aus“. Backend: Aktionen hintergrund/timer.

### 2026-11-12 (42) — Quiz-Show: Gruppen + Punkte, „Zusatzrunde“, nur Code im Fuß (deployt 2026-11-12)
- Backend quizshow.ts: Sitzung hat gruppen (Standard 4, 1–8, Namen frei) + punkteSichtbar; Aktionen gruppen/punkt/punkteAnzeige/punkteNull.
- Bühne: kleines Säulendiagramm unten (führende Gruppe grün), am Ende große Siegerehrung; „Zusatzrunde“/„Zusatzfrage“ statt Finalrunde/Gleichstand; Fuß zeigt nur noch „Code 1234“.
- Fernbedienung: Bereich „Punkte“ mit +1/−1 je Gruppe, Namen eintippen (+/− Gruppe), Diagramm an/aus, Punkte auf 0.

### 2026-11-12 (41) — Quiz-Show: Moderationsnotizen + mitwachsende Notizfelder (deployt 2026-11-12)
- Notizen zu den 6 Maschinen direkt in quizshow_quiz (id 1) geschrieben (auf Tims Wunsch; technische Daten aus Geismar-/Robel-Datenblättern, als Beispiele mit Modellnamen).
- Editor: Notiz (und Fragetext) als mitwachsendes Textfeld (auto-hoehe.directive.ts) statt einzeiliger Eingabe.
- Fernbedienung: Notiz größer, umbrechend, mit gelbem Rand.

### 2026-11-11 (40) — Quiz-Show-Fixes: Editor hing, Chat-Blase, Links auf der Bühne (deployt 2026-11-11)
- editor.page: Gruppen (Haupt/Zusatz) als feste Objekte statt Array-Literal mit Gettern im Template – vorher baute ngFor die Liste endlos neu auf → „Seite reagiert nicht“.
- app.component: Chat- und Postfach-Knopf auf /zusatz/quizshow ausgeblendet (lagen über „Speichern“ und wären auf dem Beamer sichtbar).
- Editor/Fernbedienung mit Theme-Hintergrund (Überschriften waren hell auf Weiß).
- Bühne: Startbild mit Links „Fernbedienung“, „Fragen & Bilder bearbeiten“, „Startseite“.

### 2026-11-11 (39) — Quiz-Show für Vorträge: Bühne + Fernbedienung + Editor (deployt 2026-11-11)
- Neu: src/app/modules/zusatz/quizshow (Route /zusatz/quizshow = Bühne am Beamer, /fernbedienung und /editor nur Admin). Kachel „Quiz-Show für Vorträge“ (spiel-quizshow) in Spiele.
- Backend routes/quizshow.ts: Tabellen quizshow_quiz (Fragen als jsonb) + quizshow_bild (JPEG bytea, zufällige ID), Start-Quiz „Kleingeräte im Gleisbau“ (10 Haupt- + 4 Zusatzfragen) wird beim ersten Start angelegt. Sitzungen (4-stelliger Code) nur im Speicher, 24 h. GET /sitzung/:code und /bilder/:id vom Rate-Limit ausgenommen (server.ts), Bild-Upload eigener 8-MB-Parser.
- Ablauf je Frage: Nummer → Frage + Bild → A → B → C → D → Spannung → Auflösung (Licht läuft im Kreis, wird langsamer, richtige Antwort grün). Finalrunde mit Zusatzfragen per Knopf.
- Klänge eigen per Web Audio (ton.ts): Eröffnung, Metronom-Ticken beim Vorlesen, Spannungswirbel, Klacken, Erfolgsakkord – bewusst keine Originalmusik aus TV-Shows.

### 2026-11-11 (38) — Aufgabe aufs Blatt ziehen, Rechner-Spalte nur noch ausklappbar (deployt 2026-11-11)
- schmierblatt.component.ts: neuer Knopf „📄 Aufgabe“ + Tab „Aufgabe“ in der Leiste – Aufgabe (Text, Werte, Frage) lässt sich wie Formeln antippen/ziehen (Karte .karte-aufgabe). Inputs aufgabeZiehbar, seiteKlappbar, seiteOffen(+Change).
- Rechte Spalte (Rechner + Aufgabe + Statistik) nur noch per „🧮 ◀/▶“ ausklappbar, Standard zu, Wahl gemerkt (glw-formelsammlung-hilfsmittel v3). Liegt die Aufgabe auf dem Blatt, klappt die Spalte zu.
- Neue Aufgabe bei eingeklappter Spalte → Aufgabe-Leiste öffnet sich automatisch zum Lesen/Rüberziehen.
- Prüfung: Aufgabe ebenfalls ziehbar (Formeln dort weiter gesperrt).

### 2026-11-11 (37) — Aufgaben nennen die gesuchte Form/Variante, „Alle Formel-Apps“ entfernt (deployt 2026-11-11)
- app15-uebergangslaenge.ts: jede Aufgabe nennt die Form (Klothoide, linear verlaufend / Bloss, S-förmig / Schramm, S-förmig), auch in der Ergebnis-Leiste („gesucht: Mindestlänge Klothoide“).
- app05-gleisverziehung.ts: jede Aufgabe sagt „ohne Zwischengerade“ bzw. „Mindestlänge Zwischengerade“. 5.2 „mit Zwischengerade“ hat weiter keine Aufgaben (Formel unklar).
- app17-rampenvolumen.ts + formelsammlung.json: Fall steht in der Aufgabe (allgemein l1, l2, l3 verschieden vs. Variante l2 = l3), Formel-Titel umbenannt („Rampenvolumen allgemein …“ / „– Variante (l2 = l3)“), Beschreibung „Erdrampe, die an einer Wand senkrecht endet“.
- mini-app.page.html + hub.page.html: Knopf „Alle Formel-Apps“ entfernt – zurück geht es über das Logo oben links.

### 2026-11-11 (36) — Ergebnis-Leiste ohne Auto-Tastatur, Taschenrechner-Anzeige wächst mit (deployt 2026-11-11)
- ueben.component.ts: beim Aufklappen „Ergebnis eintragen“ kein automatischer Fokus mehr (sonst sprang auf dem iPad sofort die Zahlen-Tastatur auf).
- taschenrechner.component.ts: Anzeige ist jetzt eine mitwachsende Textarea (Umbruch, Höhe passt sich an, max. 40 % Bildschirmhöhe), Enter rechnet weiter.

### 2026-11-11 (35) — Themen-Apps starten im Üben, gelbes „?“ sichtbar (deployt 2026-11-11)
- mini-app.page.ts: START_MODUS = 'ueben' (Rechenfläche + Ergebnis-Leiste), Üben-Symbol zuerst; Erklären jetzt über ?modus=erklaeren.
- Dashboard: Testphase-Abzeichen dunkler Kreis mit gelbem Rand + gelbem „?“ (vorher auf dem gelben Berufsschul-Ordner unsichtbar).

### 2026-11-11 (34) — Ausdehnungsrechner: Rechenfläche links, kein fertiger Rechner mehr (deployt 2026-11-11)
- Rechnen-Ansicht: links die Rechenfläche (breit), rechts Umschalter Längenänderung/Lückenschluss mit Skizze, Formel, Legende, Merkhilfe. Der Rechner mit Eingabefeldern und fertigem Ergebnis ist raus (Tim: man soll selbst rechnen). Quiz unverändert.

### 2026-11-11 (33) — Status „Testphase“ (gelb): Azubis prüfen mit (deployt 2026-11-11)
- Neuer App-Status `testphase` neben geprüft/ungeprüft (Backend-Enum in routes/apps.ts, AppPruefStatus). Startseite: gelbes „?“ an der Kachel, im Drei-Punkte-Menü „? Testphase (Azubis prüfen mit)“, Legende ergänzt. Formelsammlungs-Übersicht zeigt „?“.
- In Testphase-Apps (Formelsammlung Üben/Umstellen/Einheiten + Quiz im Ausdehnungsrechner): nach jeder beantworteten Aufgabe im Ergebnis-Popup „✓ Alles richtig“ / „⚑ Problem melden“. Melden: Grund-Auswahl (z. B. „Meine Lösung ist richtig, die App sagt falsch“) + Kommentar; mitgeschickt werden Werte, Frage, Lösung der App, Eingabe, Bewertung, Formel → question_reports (question_id `testphase:<app>:<formel>`).
- Gelber Hinweis oben in der App erklärt die Testphase. „Alles richtig“ wird nicht an den Server geschickt.

### 2026-11-11 (32) — Aktivität: wer war wann und wie oft aktiv (deployt 2026-11-11)
- Backend: routes/aktivitaet.ts, Tabellen aktivitaet / aktivitaet_tage / aktivitaet_apps (index.ts). POST /api/aktivitaet (optionalAuth: mit Token → Konto, sonst Geräte-ID), GET nur Admin. Keine IPs; Tageswerte > 180 Tage werden gelöscht.
- Frontend: core/aktivitaet/aktivitaet.service.ts meldet jede geöffnete Seite/App + Bedienung (höchstens alle 3 Min). Admin-Seite /konto/aktivitaet (Link „Aktivität“ oben auf der Startseite): Status-Punkt (gerade aktiv/heute/7 Tage/älter), zuletzt aktiv, Aktionen heute, aktive Tage 7/30/gesamt, letzte App, Top-5-Apps; Filter Konten/Geräte, Suche.
- SQL nicht vorab gegen die DB getestet (Auto-Mode hat den Rollback-Test blockiert) → beim Deploy prüfen.

### 2026-11-11 (31) — Formelsammlung-Apps: Layout wie Schotterberechnung (deployt 2026-11-11)
- Üben/Umstellen/Einheiten-Falle und Prüfung: großes Schmierblatt; „Neue Aufgabe ↻“ und Stufe (Auswahl) in der Werkzeugleiste; Ergebnis unten in aufklappbarer Leiste (klappt über dem Blatt auf, Eingabe fokussiert, Prüfen, Tipp/Formel/Lösungsweg, Neue Aufgabe); Aufgabe/Skizze/Statistik unter dem Rechner (Seitenspalte bleibt auch ohne Rechner).
- Modi (Erklären, Rechner, Üben, Umstellen, Einheiten-Falle, Prüfung) nur noch als Symbole, Name des aktiven Modus daneben.
- Schmierblatt nicht mehr abschaltbar (ist jetzt der Arbeitsplatz). Gilt auch für das Quiz im Ausdehnungsrechner.

### 2026-11-11 (30) — Sterne für alle Apps + Formelsammlung-Hub-Kachel ersetzt (deployt 2026-11-11)
- Startseite: jede App mit Fragen hat 5 Sterne unter dem Namen: ★ ab 1 richtigen Antwort, ★★ ab 10, ★★★ ab 100, ★★★★ ab 500, ★★★★★ ab 1000 (shared/sterne.ts). Tooltip zeigt Anzahl + nächste Schwelle.
- Zählung lokal aus „glw-modul-statistik“ (ProfilSyncService) + Altspeicher der Apps (jeweils der größere Wert). Keine Sterne: Lernfortschritt, Glossar, Offline, Nachschlagen, Forum, 3D-Modelle.
- Neu angebunden: Formelsammlung (Üben/Umstellen/Einheiten/Prüfung je App, Formelfinder, Gemischte Prüfung), Schienenmesser, Schienen erkennen, Quiz-Duell, Tycoon (Fachfragen + Latte ablesen). Lernfortschritt-Labels ergänzt.
- Formelsammlung: Hub-Kachel weg, dafür eigene Kacheln Formelfinder / Gemischte Prüfung / Formeln nachschlagen. Sterne in der Formelsammlung jetzt auch 5er-System (statt 3 Sterne nach Modi).
- Offen: Sterne nur pro Gerät (Server-Statistik eingeloggter Nutzer noch nicht eingerechnet).

### 2026-11-11 (29) — Formelsammlung: alle 17 Themen-Apps als eigene Kacheln (deployt 2026-11-11)
- shared/katalog.ts BERUFSSCHULE_TILES: Hub + 17 Kacheln `formelsammlung-<app-id>` (vorher 4) → im Drei-Punkte-Menü einzeln geprüft/ungeprüft und Gäste/Azubis/versteckt.
- Hub zeigt ✓/✕ je App, versteckt Apps für Nicht-Admins, sperrt nicht freigegebene für Gäste (🔒). Mini-App-Seite: gelber Hinweis „Noch nicht fachlich geprüft“ (wegklickbar).
- site-gate.guard: Gast-Freigabe entscheidet jetzt die genaueste passende Kachel – freier Hub öffnet nicht mehr automatisch alle Unter-Apps.

### 2026-11-11 (28) — Schmierblatt: Richtung (Steigung/Gefälle) bei Neigungswerten (deployt 2026-11-11)
- Tims Foto: s₁/s₂ standen ohne Richtung oben auf dem Blatt → gleich-/entgegengesetzt nicht erkennbar. Jetzt Zusatz aus dem Namen hinter „ – “ (schmierblatt.component.ts `zusatz()`). Formel/Lösung selbst waren korrekt.

### 2026-11-11 (27) — Schienenausdehnungs-Rechner umgebaut: Rechnen ↔ Quiz (deployt 2026-11-11)
- Tim: „schöne Zeichnungen wie bei der Pfeilhöhe mit Angabe was was ist, Rechenfläche daneben, Wechsel zwischen Rechnen und Quiz mit Rechner zum Aufmachen“.
- Formelsammlung-Bausteine (Skizze, Formel, Rechner, Üben, Aufgabe, Prüfung, Taschenrechner, Schmierblatt) in eigenes Modul `formelsammlung/komponenten/formel-komponenten.module.ts` ausgelagert – Formelsammlung und Ausdehnungsrechner nutzen es.
- Neue Skizze `schienendehnung` (Varianten Längenänderung / Lückenschluss) in skizze.component.ts; Rechner kann Variante von außen bekommen (`varianteId`), Üben meldet `(ergebnis)` und kann die Skizze gleich zeigen (`skizzeAnfangs`).
- Neue App-Definition `zusatz/schienendehnung/services/dehnung-app.ts`: Rechner (Längenänderung; Lückenschluss mit Stoßlücke s₁ → s₂), Quiz in 3 Stufen (Δl, l, ΔT, T₂, Stoßlücke bei Erwärmung/Abkühlung, ab Stufe 2 Textaufgaben). Alter Generator + Utils gelöscht.
- **α jetzt 11,5 · 10⁻⁶ 1/K wie in der Formelsammlung** (vorher 11 · 10⁻⁶) – beide Apps rechnen gleich.
- Seite: Umschalter 🧮 Rechnen / ❓ Quiz (`?modus=quiz`); Rechnen = Skizze + Formel + Legende + Rechner mit Rechenweg, daneben Rechenfläche (Schmierblatt mit ∑-Leiste, Rechner zuschaltbar); Quiz = fs-ueben mit Schmierblatt und aufklappbarem Taschenrechner. Statistik weiter unter `zusatz:schienendehnung`.

### 2026-11-11 (26) — Trassenplan: Hinweis „Noch nicht fachlich geprüft“ (deployt 2026-11-11)
- Gelber Hinweisbalken oben im Trassenplan, solange die Kachel `themenquiz-trassenplan` auf „ungeprüft“ steht (AppStatusService); wegklickbar, verschwindet automatisch, sobald Tim sie auf „geprüft“ setzt.

### 2026-11-10 (25) — Postfach für alle Konten, „Mustafas Rechner-Idee“ im Schotterrechner, reg ra in App 4, /api/users abgesichert (deployt 2026-11-10, Backend + Frontend; Vorlage zielt auf Konto „Mustafa (Gast)“, Absender von Meldung #7)
- **Postfach:** neue Tabelle `nachrichten` (Migration in backend/src/index.ts), Route backend/src/routes/nachrichten.ts (`/api/nachrichten`, eigenes Postfach lesen/gelesen/löschen; schreiben + Empfängerliste nur Admin, an ein Konto oder „alle“, optional App-Link). Frontend: Briefsymbol rechts unten über der Melde-Flagge (core/postfach/postfach-widget.component.ts, Abruf jede Minute), Hinweis „Du hast eine neue Nachricht“ von unten (einmal je Nachricht), Seite /postfach (modules/postfach/, für Gäste freigegeben) mit Schreib-Formular für den Admin und Vorlage „Mustafas Rechner-Idee“.
- **Sicherheit:** `/api/users` (Liste aller Konten mit E-Mail, Snapshots, Löschen von Nicht-Admin-Konten!) war ohne Anmeldung erreichbar → jetzt `requireAuth, requireAdmin` (Frontend nutzt den Endpunkt nicht).
- **Schotterrechner – Mustafas Meldung #7:** Knopf „💡 Mustafas Rechner-Idee“ (gemerkt in `glw-schotter-mustafa-idee`, an per Link `?idee=mustafa`): Rechnen mit Einheiten im Text-Werkzeug (shared/schmierblatt/einheiten-rechner.ts: 1t+2t=3t, 3t/m³×1,5m³=4,5t, 3m²+1m²=4m², verschiedene Einheiten bei +/− → kein Ergebnis), m2/m3 → m²/m³ beim Tippen, Farbwahl färbt das aktive Textfeld, bei Schwer/Experte Schwellenteilung aus Aufmaß („auf 31,5 m genau 51 Schwellen“) inkl. Lösungsschritt. Infoleiste + „Rückmeldung geben“ (Meldegrund „Rückmeldung zu Mustafas Rechner-Idee“). Aus = alles wie vorher; gemeinsames Schmierblatt der anderen Apps unverändert.
- **App 4 Ausrundung:** Symbole wie in der Formelsammlung – gesucht `reg r_a` (Regelwert), `min r_a` (Ermessen), `r_a` (Genehmigung, Kuppe/Wanne) statt immer nur `r_a`; Frage „Berechne reg ra (Regelwert) …“; zur Hälfte als kleine Textaufgabe (Baustellen-Situation), Frage-Zeile bleibt.

### 2026-11-10 (24) — Startseite: freigegebene/geprüfte Apps rutschen im Ordner nach vorne (deployt 2026-11-10, Chunk 1116.7666b03f4e7f8460.js)
- dashboard.page.ts: innerhalb jedes Ordners (außer „Mehr“) stabil sortiert nach Rang: freigegeben (Sichtbarkeit „auch Gäste“) + geprüft → freigegeben → geprüft → Rest → versteckt (nur Admin sichtbar). Reagiert sofort auf Änderungen im Drei-Punkte-Menü.
- Nebenbei: ein echtes NUL-Zeichen im String-Literal `filterKey` durch die Escape-Sequenz `'\0'` ersetzt (gleicher Wert, Datei ist jetzt normaler Text statt „binary“ für git/Editor).

### 2026-11-10 (23) — Baumaschinen-Bilder lokal, Trassierungsrechner entfernt, Text-Ränder in Prozent/Volumen weg (deployt 2026-11-10, main.1e7c4eaf45243041.js)
- Baumaschinen erkennen: 5 Bilder von Wikimedia nach src/assets/bilder/baumaschinen/ geholt (960 px, Lizenzhinweis bleibt im bildCredit); nie dieselbe Maschine zweimal hintereinander; Lade-Spinner, <img> wird je Runde neu erzeugt, Fehler → „Anderes Bild“; alle Bilder werden vorgeladen.
- Trassierungsrechner: Kachel aus katalog.ts entfernt, /zusatz/trassierung leitet auf /berufsschule/formelsammlung um, nicht mehr im Lernfortschritt. Verweise in Formelsammlung-Apps 1/3/4/11/12 zeigen jetzt auf /zusatz/trassenplan, App 5 ohne Verweis. Code bleibt liegen (trassierung-utils wird von der Formelsammlung genutzt).
- Prozentrechnung + Volumen-2D: Text-Rand (paint-order: stroke) entfernt – auf manchen Geräten über die Ziffern gemalt → „hell, dicke Ränder“. Jetzt reine Theme-Textfarbe.

### 2026-11-10 (22) — Lernfortschritt zeigt alle Module (auch für Gäste) + Volumen-2D-Beschriftung lesbar (deployt 2026-11-10, main.4fe4f3351aef384e.js)
- ProfilSyncService.melde() zählt jetzt immer zusätzlich lokal (localStorage `glw-modul-statistik`), auch ohne Konto.
- Lernfortschritt: führt lokale Zählung, alte Modul-Speicher und Server-Statistik (/stats/me, auch Gastkonten) zusammen – je Modul die Quelle mit den meisten Versuchen. Alle Module aus MODUL_LABELS erscheinen (neu: Schotterbedarf, Trassenplan, Baumaschinen, Prüfungssimulation); Standard-Filter „Alle“, „Noch nicht begonnen“-Hinweis, Umschalter im dunklen Design lesbar.
- Volumenrechner 2D: Maßtexte fest dunkel mit weißem Rand (vorher Theme-Textfarbe → im dunklen Design weiß auf hellem Stoff).

### 2026-11-10 (21) — „Trassenplan lesen“ → neue Seite „Trassenplan“ mit Generator, Rechnen, Quiz, Zuordnen (deployt 2026-11-10, main.ff176a0cc6d30099.js)
- Neue Route /zusatz/trassenplan (Modul src/app/modules/zusatz/trassenplan/), Kachel im Katalog umbenannt + umverlinkt (id/topicId bleiben, Fortschritt bleibt erhalten).
- Plan: Tims Gleisvermarkungsplan-Generator (Single-HTML) als Engine generator/trassenplan-generator.ts übernommen (Editor, fachliche Prüfung, JSON, SVG, Druck jetzt per eigenem Fenster). localStorage-Schlüssel gbl_trassenplan_v2 wie vorher.
- Rechnen: Aufgaben aus dem aktuellen Plan (20 m-Pfeilhöhe im KB/ÜB, Grundriß-Pfeilhöhe, u₀/uf, Rampe 1:m, u in der Rampe, T/f am NW). Gesuchte Werte werden im Plan ausgeblendet, Eingabefeld sitzt an der richtigen Stelle im Band; Lösungsweg, Formel, „Werte selbst ablesen“, Zufalls-Übungsstrecke. Nur Stellen, an denen die Handformel exakt gilt. Fortschritt: zusatz:trassenplan.
- Quiz: bisherige Fragen (themenquiz/trassenplan); Quiz-Engine dafür in ThemenquizEngineModule ausgelagert. Zuordnen: Drag & Drop (Abkürzungen, Formeln, Bänder), am Handy per Antippen.
- Getestet im Browser: 27 Aufgaben auf Beispielplan + 7 Zufallsstrecken gelöst und als richtig erkannt.

### 2026-11-09 (20) — Formelsammlung: alle 17 Apps + Arbeitsplatz mit Formel-Leiste (deployt 2026-11-09)
- Restliche 13 Apps gebaut (Übergangsbogen, Gleisverziehung, Temperatur, atmendes Gleisende, Fahrzeugkräfte, Querbeschleunigung, Weichen, Rampen, Rampenverlauf, Krümmung/Ruck, Übergangslänge, Zweiggleis, Rampenvolumen) – keine grauen Kacheln mehr.
- Arbeitsplatz beim Üben: Schmierblatt + Taschenrechner daneben (abschaltbar), Leiste „∑ Formeln & Skizzen“ (antippen oder ziehen legt Karte aufs Blatt); in der Prüfung Schmierblatt + Rechner ohne Leiste.
- Tests 60/60 grün. Rampenvolumen-Deutung (hK, l1–l3) noch von Tim zu bestätigen.

### 2026-11-07 (19) — Glossar: Admin-Freigabe je Begriff + Quellen für jede Beschreibung (deployt 2026-11-09 inkl. Backend)
- Wunsch Tim: einzelne Begriffe als Admin absegnen („stimmt so“) und für jede Beschreibung eine Quelle als Nachweis.
- Backend: neue Tabelle `glossar_freigaben` (begriff_id, pruefsumme, geprueft_am, geprueft_von) in index.ts, Route backend/src/routes/glossar-freigaben.ts (GET offen, PUT/DELETE nur Admin) unter /api/glossar-freigaben.
- Frontend: ID je Begriff aus dem Begriff (glossarId), Prüfsumme (FNV-1a) über Begriff+Beschreibung+Quellen – ändert sich der Text, verfällt die Freigabe („Text geändert seit der Prüfung“). Admin sieht Zähler, Filter „Noch prüfen/Geprüft“ und Knöpfe „✓ Stimmt so“ / „Freigabe zurücknehmen“; alle sehen „✓ Geprüft am …“.
- Alle 61 Beschreibungen gegen Quellen abgeglichen (EBO §§ 5–7, Wikipedia, Trackopedia, DGUV Information 201-021, TU Dresden, DB InfraGO, DGUV FB PSA); alle 51 Links geprüft (HTTP 200). Korrigiert u. a.: Hakenschraube (war mit Schwellenschraube verwechselt), Federring, Sicherungsaufsicht/Fremdsicherung (Warnen macht der Sicherungsposten), Herzstück, Riffel, Zwischenlage, Regelspur, Spurkranz. Umbenannt: Seitengraben → Bahngraben (Seitengraben), Tragschicht → Tragschicht (Planumsschutzschicht, PSS), Neigung/Weichenwinkel → Weichenneigung (Weichenwinkel), Hakenschraube (Schwellenschraube) → Hakenschraube.

### 2026-11-07 (18) — Formelsammlung: Taschenrechner + Schmierblatt beim Üben (deployt 2026-11-07)
- Wunsch Tim (Ausrundung, Neigungswechsel rechnen): in Üben/Umstellen/Einheiten-Falle aller Formel-Apps zwei Knöpfe „🧮 Taschenrechner“ und „✏️ Schmierblatt“ (Zustand in localStorage `glw-formelsammlung-hilfsmittel`).
- Taschenrechner: komponenten/taschenrechner.component.ts, Rechenkern kern/taschenrechner.ts (nutzt `rechne()` aus shared/schmierblatt, ergänzt √, Ans, Verlauf). Tasten statt Handy-Tastatur (abschaltbar). Test in bausteine.test.ts.
- Schmierblatt: komponenten/schmierblatt.component.ts = shared/schmierblatt (wie Prozent/Volumen), gegebene Werte + Gesucht fest oben, wird bei neuer Aufgabe geleert. Nicht in der Prüfung.

### 2026-11-06 (17) — Neue Kategorie „Berufsschule – Formelsammlung lernen“: Hub + Apps 1, 2, 4, 11 (deployt 2026-11-07)
- Neue Route /berufsschule/formelsammlung (Modul src/app/modules/berufsschule/formelsammlung/), neuer Ordner auf der Startseite (BERUFSSCHULE_TILES in katalog.ts).
- Zentrale Daten: data/formelsammlung.json mit allen Formeln aller 17 Apps (LaTeX, Variablen, Einheiten, Bereiche, Grenzen, Merkhilfen), UNKLAR-Stellen mit status "unklar" markiert.
- KaTeX lokal gebündelt (npm katex 0.16.11, CSS in angular.json), tsconfig resolveJsonModule.
- Fertig: Pfeilhöhe, Kreisbogen von der x-Achse, Ausrundung, Überhöhung – je 6 Modi (Erklären, Rechner, Üben in 3 Stufen, Umstellen, Einheiten-Falle, Prüfung). Hub: Kacheln mit Sternen/Fortschritt (localStorage), Formelfinder, gemischte Prüfung, Nachschlagen mit Suche + Kapitelfilter. Übrige 13 Apps als „in Arbeit“.
- Tests: npm run test:formeln (tools/formelsammlung-tests, Node + esbuild) – Referenzwerte von Hand, 400 Zufallsaufgaben je App/Modus/Stufe, KaTeX-Render-Check, Profil-Kontrollwerte A·α·E. Alles grün.

### 2026-11-08 (18) — Schienenkopf-Verschleißmesser durch neue SKM1-Version ersetzt (deployt 2026-11-08, Chunk 9398.b5151bb26e18368e.js)
- Tims neue Vorlage skm1-verschleissmesser.html 1:1 nach /zusatz/schienenmesser übernommen (alte Simulation ersetzt): Rahmen mit Magnet, Stegfühler-Schieber, Messkopf (Block SKM1) mit Profilmarken, Höhenmesslatte, 45°-Fühler; Zufallsschiene 49E5/54E4/60E2 mit Höhen-/Fahrkantenverschleiß; drei Lupen; Eingabe Höhe/Höhenverschleiß/45° mit Prüfen (±0,5 mm), Lösung, Punktestand, Ansicht Gesamt/Messkopf, Sollprofil, Ausbildermodus.
- Angular: ViewEncapsulation.None, Styles unter .skm1; Abfragen aufs Komponenten-Root, Tastatur-Listener wird beim Verlassen entfernt. Unsichtbare Greifflächen bekommen fill als Attribut (sonst in den <use>-Lupen schwarz).
- Korrektur ggü. alter Seite: 54E4 jetzt 159 mm hoch (Kopf 70, Fuß 140, Steg 16) statt 154 mm.

### 2026-11-08 (17) — Schotterberechnung: Tabellen-Karten einzeln skalierbar, ＋ für weitere Ausschnitte (deployt 2026-11-08, main.7209ec5bfacc24d6.js)
- Karte auf dem Schmierblatt kurz antippen (Kopf oder Tabelle) → ausgewählt (Rahmen) mit Anfasser ⤡ an der Ecke: größer/kleiner ziehen (35–250 %). Die eigene Größe bleibt beim Zoomen erhalten. Antippen der freien Fläche hebt die Auswahl auf; der Tipp-Punkt auf der Karte wird nicht als Strich gespeichert.
- ＋ im Kartenkopf öffnet die ganze Tabelle über dem Blatt (blätterbar, startet bei der Tabelle der Karte): Zeile antippen → neue Karte direkt darunter (gleiche Größe), Zeile gedrückt halten → frei aufs Blatt ziehen. Esc/✕ schließt.
- Code: schotterberechnung.logik.ts (Karte mit g/ti/gi, karteUnter mit Teilen groesse/x/plus/griff/flaeche, tabellenWahl) + Styles in schotterberechnung.page.scss.

### 2026-11-06 (16) — Prozentrechnung neu: Aufgaben leicht–schwer mit Schmierblatt, Bild, freier Rechner (deployt 2026-11-06, main.f4cab50026b1c176.js)
- /zusatz/prozentrechnung ist jetzt eine Rechen-Seite wie Volumen/Schotter: links Aufgabe + Schmierblatt + Ergebnisse (Prüfen, Lösungsweg mit „typischer Fehler“-Hinweisen), rechts „Bild zur Aufgabe“ (Prozentstreifen Anteil/Erhöhung/Minderung, Rechenkette, Neigungsdreieck) und „Freier Rechner“ (G·W·p, Erhöhen/Vermindern inkl. Rückrechnung, Neigung ‰). Formeln nur per „📌 Formel“ aufs Schmierblatt bzw. „Formel zeigen“.
- Generator (prozent-aufgaben.ts, 18 Vorlagen): leicht = Prozentwert/Grundwert/Prozentsatz (Gleisbau-Beispiele); mittel = MwSt 19 %, Rabatt, Schotter-Zuschlag, Preiserhöhung, km/m-Prozentsatz, Längsneigung ‰/%, Toleranz; schwer = brutto→netto, Rabatt+Skonto+MwSt, Rückrechnung vorher/nachher, Veränderung in %, Gradiente mit Kilometrierung und Höhe ü. NN, Schienen mit Verschnitt (120-m-Längen, Stückzahl).
- Prüfen: Geldbeträge ± 1 Cent grün, sonst 1 %/5 %; Stückzahlen exakt. Getestet: 4.500 Zufallsaufgaben ohne Fehler, eingetragene Lösungen alle grün.
- Altes 8-Fragen-Quiz unter /zusatz/prozentrechnung/quiz (Knopf „Quiz“ oben rechts). Kachel-Text in katalog.ts angepasst.

### 2026-11-06 (15) — Volumenberechnung: Rechteck/Dreieck, 3D/2D-Umschalter, Drehen nur am Anfang (deployt 2026-11-06, main.9bb5a6d99953e8d9.js)
- Freier Rechner: neue ebene Flächen „Rechteck“ (A = l × b) und „Dreieck“ (A = g × h ÷ 2), nur Fläche, ohne Stoff/Gewicht; in 3D als dünne Platte.
- Umschalter 3D/2D oben rechts im Modell (wird gemerkt). 2D = technische Zeichnung als SVG (src/app/modules/zusatz/volumen/three/zeichnung-2d.ts): Querschnitt/Grundfläche + Seitenansicht mit Maßlinien, Körnung als Muster, „nicht maßstäblich“ bei Stauchung.
- 3D dreht sich nur noch am Anfang; sobald man das Modell anfasst (Ziehen/Mausrad), bleibt es stehen.
- Freier Rechner: Formel und eingesetzte Rechnung entfernt (Formel gibt’s über „📌 Formel“ aufs Schmierblatt), Ergebnis-Kacheln bleiben.

### 2026-11-06 (14) — Volumenberechnung neu: 3D-Modelle, Stoffe/Gewicht, Trapez mit Schotter, Schmierblatt (deployt 2026-11-06, main.716a8f1fdef7bf08.js)
- /zusatz/volumen ist jetzt eine Rechen-Seite wie die Schotterberechnung: links Aufgabe + Schmierblatt (Stift, Radierer, Text mit „=“-Rechnen inkl. π/²/³, Zoom, Vollbild, „📌 Formel“-Karte) + ausklappbare Ergebnisfelder mit Prüfen und Lösungsweg; rechts 3D-Modell (Babylon.js, drehbar, Maßlinien mit Beschriftung, „?“ für gesuchte Maße, „nicht maßstäblich“ bei gestauchten Körpern).
- Aufgabenarten: „Trapez mit Schotter“ (Schotterbett, Schottermiete) und „Alle Körper“ (Mastfundament, Sauberkeitsschicht, Prüfwürfel, Bohrpfahl, Schachtring, Schüttkegel, Schotterhaufen, Schottermiete, Graben). Stufen leicht (alles in m, t/m³) / mittel (cm/mm/km, kg/m³, Gewicht in t oder kg) / schwer (Böschung 1 : n, Kilometrierung, Schwellenlänge + Einschotterung, Wagen/LKW/Fahrmischer, Stückzahlen).
- Freier Rechner: 9 Körper (Trapez-Prisma, Quader, Würfel, Zylinder, Hohlzylinder, Kegel, Pyramide, Dreiecks-Prisma, Kugel), Maße in m/cm/mm, Trapez wahlweise über Böschung, 14 Stoffe mit Quelle (DIN EN 1991-1-1 Anhang A bzw. Baustoffhandel-Richtwerte; Gleisschotter 1,5/1,7 wie Schotterberechnung) oder eigene Dichte; Ergebnis A, V, Gewicht in t und kg.
- Altes 10-Fragen-Quiz unter /zusatz/volumen/quiz (Knopf oben rechts).
- Schmierblatt als wiederverwendbares Modul src/app/shared/schmierblatt/ (Schotterberechnung noch mit eigener Kopie).
- Melde-Flagge liest data-melde-kontext der Seite (Volumen schickt Aufgabe + Musterlösung mit).
- Geprüft: 2.400 Zufallsaufgaben ohne NaN/undefined; Browser-Test Desktop + Handy, richtige Werte → 3 von 3 grün, Rechner-Werte nachgerechnet.

### 2026-11-06 (13) — Logo oben links, Melde-Flagge in jeder App, Gäste einzeln rauswerfen, Schotter-Karten behalten Größe (deployt 2026-11-06, Backend + Frontend; Spalte users.gast_gesperrt live)

- **Autor:** Claude
- Logo: neues Symbol `assets/icon/logo-gleis.svg` (Gleis von oben, in Akzentfarbe per CSS-Maske), als Link zur Startseite oben links in allen 41 Seiten-Kopfzeilen (`.glw-home`/`.glw-logo` in `src/styles.scss` – Achtung: `global.scss` wird nicht geladen, nur `styles.scss`).
- Melde-Flagge `app-melde-flagge` (in `app.component.html`): kleiner ⚑-Knopf rechts über dem Chat, auf allen Seiten außer Startseite/Konto. Formular mit Grund + Beschreibung; Meldung geht über `QuestionReportService` (Postausgang) nach `question_reports` mit App-Name (aus `alleAppTiles()`), Adresse und sichtbarer Überschrift bzw. markiertem Text.
- Gäste: `DELETE /api/gast/codes/:code/gaeste/:id` wirft einen einzelnen Gast raus (Sitzungen gelöscht, Konto gesperrt über neue Spalte `users.gast_gesperrt`, Platz wird frei). Verlängern belebt Rausgeworfene nicht wieder. Schlüssel-Seite: Knopf „Rauswerfen“ je Gast, Markierung „rausgeworfen“.
- Schotterberechnung: aus der Tabelle gezogene Karten liegen in eigener Ebene `.kartenlage` und behalten beim Zoomen ihre Größe (nur der Platz wandert mit); Schrift jetzt so groß wie die Aufgabe (0,95 rem, Breite 460 px).
- Lokal getestet (Logo führt zur Startseite, Flagge sendet richtige Daten, Rauswerfen ruft DELETE und markiert, Karte bleibt bei 40 % Zoom 460 px breit).

### 2026-11-06 (12) — Galerie zeigt alle Bilder + „Im Quiz: …“, „Entfernen“ wirkt jetzt wirklich (deployt 2026-11-06, Backend + Frontend)

- **Autor:** Claude
- Befund: Tim hatte in der Bilder-Verwaltung schon 46 Bilder auf „Entfernen“ gesetzt – ohne Wirkung im Quiz. Die Editor-Galerie blendete genau diese aus („werden nicht angezeigt“).
- Bilder-Verwaltung (`/konto/bilder`): Standardfilter „Alle“, Suche, Filter „in Quizfragen / ohne Quizfrage“, je Bild „Im Quiz: Thema (Anzahl)“ bzw. „Ausgeblendet in: …“ mit aufklappbarer Fragenliste und ✎-Link in den Editor. Quiz-Bilder, die nicht im Bilder-Katalog standen (3× q-schiene-…), werden ergänzt.
- „Entfernen“ nimmt das Bild aus allen Quizfragen (Frage bleibt ohne Bild), „Behalten“/erneut tippen holt es zurück. Technisch: `GET /api/quiz-aenderungen` liefert zusätzlich `entfernteBilder` (aus image_reviews), `QuizAenderungenService.aufbereiten()` lässt sie weg – außer der Admin hat das Bild in genau dieser Frage im Editor gewählt.
- Editor-Galerie zeigt jetzt auch entfernte Bilder (markiert „entfernt“), Fragenliste markiert ausgeblendete Bilder.
- Wirkung beim Deploy: 14 Fragen verlieren ihr Bild (Messmittel 6, Handwerkzeuge 4, Trassenplan 3, LF10 1).

### 2026-11-06 (11) — 6 Meldungen behoben (deployt 2026-11-06, Meldungen 1–6 in der DB als erledigt mit Notiz markiert)

- **Autor:** Claude
- Meldung 2 (`lf10` LF10-Q21, „Mehr auswahl“): Frage ausformuliert, vier plausible Antworten statt offensichtlicher, unpassendes Bewehrungsbild entfernt, abgeschnittene Quellenangabe repariert.
- Meldung 4 (`messmittel` mm-q4) und Meldung 1 (messmittel-g3): Bild entfernt.
- Meldung 3 (messmittel-g13, „Aufgabe falsch“): Die Frage verwechselte Krümmung und Höhenunterschied. Neu: „Wie nennt man den Höhenunterschied zwischen äußerer und innerer Schiene im Gleisbogen?“ → Überhöhung (Quelle: Wikipedia „Überhöhung“). Bild entfernt.
- Meldungen 5+6 (messmittel-g1, „Bild weg“, „Frage kann raus“): Frage gelöscht, `topics.json` jetzt 20 Fragen.
- Nebenbei: 3 kaputte Umlaute (Ersatzzeichen) in Quellenangaben von `lf10.json` repariert.
- Die Meldungen werden erst nach dem Deploy in `question_reports` als erledigt markiert (mit Notiz).

### 2026-11-06 (10) — Alle Meldungen an einem Ort, mit Postausgang und Erledigt-Notiz (deployt 2026-11-06, Backend + Frontend)

- **Autor:** Claude
- Alle Meldewege (Themenquiz, Gesamtquiz/Rechentrainer über `QuestionReportService`, Schotterberechnung) gehen in `question_reports` auf dem Server.
- Browser-Postausgang `glw-meldungen-ausstehend`: Klappt das Senden nicht, wird die Meldung beim nächsten App-Start bzw. sobald wieder Netz da ist nachgeschickt. Alte, nur lokal gespeicherte Meldungen (`question-reports`) werden einmalig nachgeschickt (mit ursprünglichem Zeitpunkt).
- Backend: neue Spalten `client_id` (eindeutig, verhindert Doppelte beim Nachschicken), `erledigt_am`, `erledigt_notiz`. `PATCH /meldungen/:id` nimmt optional `notiz`. Admin-Liste zeigt „✓ Behoben: …“.
- Fix: Bild-Endpunkt `/api/quiz-aenderungen/bild/:id` sendet `Cross-Origin-Resource-Policy: same-site` (sonst blockiert der Browser hochgeladene Fotos auf app.…).
- Arbeitsablauf „guck nach Meldungen und behebe die“ in Claudes Memory (`meldungen_workflow.md`).

### 2026-11-06 (9) — Quizfragen als Admin bearbeiten, Bilder aus der Galerie (deployt 2026-11-06, Backend + Frontend)

- **Autor:** Claude
- Neue Admin-Seite `/konto/fragen-bearbeiten/:topicId`: Frage, Antworten (2–6, richtige per Kreis), Erklärung, Quelle/Link, Schwierigkeit und Bild ändern. Bildauswahl als Galerie mit Suche, Quellen- und Kategoriefilter (Tims Fotos `foto:F001`, hochgeladene Fotos `up:<id>`, Quiz-Bilder aus `bildnachweise.json`; Namen/Kategorien aus der Bilder-Verwaltung, „entfernen“-markierte ausgeblendet).
- Einstiege: Drei-Punkte-Menü auf der Startseite → „✎ Bearbeiten“ (nur Themenquiz-/Lernfeld-Kacheln), Knopf „✎ Bearbeiten“ im Quiz neben „Frage melden“ (nur Admin), ✎ je Frage auf der Seite „Fragen“.
- Speicherung: neue Tabelle `quiz_aenderungen` (vollständige Frage als jsonb), `GET /api/quiz-aenderungen` offen, `PUT/DELETE /:thema/:frage` nur Admin. Originale in `assets/themenquiz/*.json` bleiben unverändert, „Original wiederherstellen“ löscht die Änderung. Hochgeladene Fotos werden über `/api/quiz-aenderungen/bild/:id` nur ausgeliefert, wenn sie in einer Frage stecken.
- Frontend: `ThemenquizDataService.getQuiz` legt die Änderungen über die Originale (Themenquiz, Quizduell, Fragen-Übersicht, Quellenverzeichnis). Nicht abgedeckt: Tycoon (lädt die JSONs direkt) und die Rechentrainer-Quiz (Nivellieren, Volumen, Prozent, Gesamtquiz – eigene Dateien ohne Bilder).
- Meldungen-Check: In `question_reports` lagen 0 Einträge – frühere Quiz-Meldungen ohne Konto wurden nur lokal im Browser gespeichert (seit 2026-11-06 (7) gehen sie an den Server).
- Lokal mit gemockter API getestet (Menü → Editor, Galerie-Suche, Speichern sendet korrekte Daten, Übersicht zeigt Änderung, Quiz-Knopf öffnet die richtige Frage).

### 2026-11-06 (8) — Gast-Login: Personenzahl nachträglich ändern + Ril-823-Fußnote entfernt (deployt 2026-11-06, Backend + Frontend)

- **Autor:** Claude
- `PATCH /api/gast/codes/:code` nimmt jetzt `{ tage? , dauerhaft? , maxNutzer? }`. `maxNutzer` darf nicht unter die Zahl der schon Angemeldeten fallen (sonst 409).
- Schlüssel-Seite: je Gast-Login ein Feld „Max. Personen“ mit „Übernehmen“ (Enter geht auch). Zusätzlich hat der Gast-Login-Kasten jetzt das Konto-Design (war nach dem Umbau hell).
- Lokal mit gemockter API getestet (zu klein → Hinweis, 60 → übernommen, Screenshot).
- Schotterberechnung: Fußnote „Lehrtabelle: … nicht identisch mit den Werten der Ril 823.“ unter der Tabelle entfernt (Wunsch Tim).

### 2026-11-06 (7) — Schotteraufgaben melden, Meldungen auch ohne Konto, Gast-Login dauerhaft (deployt 2026-11-06, Backend + Frontend)

- **Autor:** Claude
- Schotterberechnung: Knopf „⚑ Melden“ öffnet einen Dialog mit Grund und Kommentar. Gesendet werden der Aufgabentext, alle Werte je Abschnitt und die Musterlösung an `POST /api/meldungen`. Tim sieht die Meldung auf der Admin-Seite „Fragen“.
- Backend: `POST /meldungen` geht jetzt auch ohne Konto (`optionalAuth`, dann `anonym = true`, angezeigt als „ohne Konto (Seiten-Login)“), begrenzt auf 20 je 15 min pro IP. Lesen und Erledigt-Setzen bleiben nur für Admins. Neue Spalte `question_reports.anonym`, `question` ist jetzt bis 4000 Zeichen lang.
- Quiz-Meldungen (`QuestionReportService`) gehen jetzt auch ohne Konto ans Backend.
- Gast-Login „Dauerhaft“: in der Auswahl (1/3/7/14 Tage/Dauerhaft) und als Knopf „Dauerhaft machen“ bzw. „Auf 7 Tage begrenzen“ je Code. Intern ist das `expires_at = 2099-12-31`, das Ende kommt nur über „Sofort beenden“. Das Gast-Cookie ist auf 400 Tage gekappt und wird bei jedem App-Start erneuert.
- Lokal getestet: Melde-Dialog mit gemockter API, Backend-Typprüfung, Build.

### 2026-11-06 (6) — Kein automatisches Neuladen mehr bei neuer Version (deployt 2026-11-06, nur Frontend)

- **Autor:** Claude
- Ursache für Tims „Seite lädt sich allein neu, mitten in der Rechnung“: `app.component.ts` lud bei jedem neuen Service-Worker-Stand (also nach jedem Deploy) sofort neu.
- Jetzt erscheint ein Hinweis „Neue Version verfügbar“ mit den Knöpfen „Jetzt laden“ und „Später“. Spätestens beim nächsten Seitenwechsel wird die neue Version geladen (`NavigationStart` → `activateUpdate` → Zielseite frisch laden).
- Achtung: Wer noch die alte App offen hat, bekommt dieses eine Update noch mit dem alten Sofort-Neuladen.

### 2026-11-06 (5) — Schotterberechnung: mit der Tastatur auf der Schmierseite schreiben und rechnen (deployt 2026-11-06, nur Frontend)

- **Autor:** Claude
- Neues Werkzeug „⌨️ Text“: ein Klick aufs Blatt setzt ein Textfeld. Am Rechner kann man auch einfach lostippen, dann erscheint das Feld an der letzten Mausposition.
- Rechnen: eine Zeile mit „=“ abschließen hängt das Ergebnis an (eigener kleiner Rechner, kein eval). Erlaubt sind + − × x · * / ÷ : ( ) %, Komma als Dezimalzeichen und Punkt als Tausenderpunkt. Eine Beschriftung wie „Schwellen:“ vor der Rechnung wird ignoriert.
- Textfelder liegen in einer eigenen Ebene über der Malfläche und zoomen und verschieben mit. „Alles löschen“ und „Neue Aufgabe“ räumen sie mit auf, ein leeres Feld verschwindet beim Verlassen.
- Lokal getestet (Klick + Tippen, Lostippen, Rechenbeispiele, Zoom, Aufräumen, Screenshot).

### 2026-11-06 (4) — Schotterberechnung: 4 Schwierigkeitsgrade, Kilometrierung, Schwellen je 1000 m (deployt 2026-11-06, nur Frontend)

- **Autor:** Claude
- Auswahl „Leicht / Mittel / Schwer / Experte“ in der Werkzeugleiste (gespeichert unter localStorage `glw-schotter-stufe`).
  - Leicht: gerade Strecke (u = 0), 100 % Verschmutzung, Länge in km.
  - Mittel: Verschmutzung 35–70 %, u = 0 oder 160 mm.
  - Schwer: ein Bauabschnitt mit Kilometrierung („km 12,4 + 34,2“ = Hektometer + Meter), u auch 40/80/120 (interpolieren).
  - Experte: 2–3 Bauabschnitte mit Kilometrierung, je Abschnitt eigene Überhöhung und Verschmutzung. Bedarf und Neuschotter werden je Abschnitt gerechnet und summiert.
- Schwellen jetzt immer: 1000 m ÷ Teilung → aufgerundet (60 cm = 1667, 63 cm = 1588, 67 cm = 1493), × Länge in km → aufgerundet, × Gleise. Neues Ergebnisfeld „Schwellen (Anzahl)“.
- Altschwelle ist jetzt immer eine andere Sorte als die neue Schwelle.
- Lokal getestet (alle 4 Stufen, Lösungswege nachgerechnet, Screenshot Experte).

### 2026-11-06 (3) — Login-Seite: Reiter „Anmelden“ / „Gastzugang“ (deployt 2026-11-06, nur Frontend)

- **Autor:** Claude
- Tims Meldung: Das Gast-Login-Feld lag zu weit unten. Jetzt zwei Reiter oben im Login-Kasten (`modus` in `site-gate.component.ts`), der Gast-Login ist mit einem Tipp ohne Scrollen erreichbar. Geprüft auf Handygröße 390×700, der Gast-Knopf sitzt bei 532 px.

### 2026-11-06 (2) — Admin-Drei-Punkte-Menü: Status und Sichtbarkeit je App (deployt 2026-11-06, Backend + Frontend)

- **Autor:** Claude
- Backend: Tabelle `app_status` (tile_id, status geprueft/ungeprueft, sichtbarkeit gaeste/azubis/versteckt). `GET /api/apps` ist offen, `PUT /api/apps/:id` nur für Admins (`routes/apps.ts`).
- Frontend: `core/app-status/app-status.service.ts` mit Cache in localStorage `glw-app-status`, damit der Guard ohne Netz entscheiden kann. Standard ohne Eintrag: Schotterberechnung und Nivellierlatte „geprüft + auch Gäste“, alle anderen „ungeprüft + nur Azubis“.
- Startseite: Admins sehen oben links an jeder Kachel ⋮ (Menü mit Status und Sichtbarkeit). Grüner ✓ = geprüft, rotes ✕ = ungeprüft. „Versteckt“ blendet die App für alle außer dem Admin aus. Die Gast-Sperre (Kacheln + `site-gate.guard.ts`) folgt jetzt der Sichtbarkeit.
- Forum- und „Mehr“-Kacheln liegen jetzt in `katalog.ts` (`FORUM_TILE`, `MEHR_TILES`, `alleAppTiles()`).
- Lokal mit gemockter API getestet (Menü, Speichern, Screenshot).

### 2026-11-06 — Startseite: Haken „fachlich geprüft“, Gäste nur Schotterberechnung + Nivellierlatte (deployt 2026-11-06, nur Frontend)

- **Autor:** Claude
- `QuizTile.geprueft` in `src/app/shared/katalog.ts`. Gesetzt bei Schotterberechnung (`/zusatz/schotterbett`, Kachel umbenannt von „Schotterbedarfsrechner“) und Nivellierlatte ablesen. Grüner ✓ an der Kachel, darüber eine kleine Info-Zeile, was der Haken bedeutet.
- Gäste: `GAST_FREIGEGEBENE_LINKS` (katalog.ts). Alle anderen Kacheln sind grau mit Schloss und nicht klickbar. `site-gate.guard.ts` leitet Gäste bei anderen URLs auf `/dashboard` um (erlaubt bleiben Dashboard, Profil, Nachweise). Der Chat (Widget) bleibt für Gäste nutzbar.
- Lokal geprüft (Normal- und Gast-Ansicht, Screenshot, URL-Sperre).

### 2026-11-05 — Gastzugang mit Kurzzeitkonto + Meldungen ans Backend (deployt 2026-11-06: Backend, Caddyfile, Frontend)

- **Login-Seite:** neuer Block „Gastzugang“ (Name + Gast-Passwort). Ergibt ein Kurzzeitkonto (`users.expires_at`, `users.gast_code`), Name erscheint als „Name (Gast)“. Chat, Statistik-Sync und Meldungen laufen darüber wie bei normalen Konten. Zugang bleibt auf dem Gerät gespeichert (`glw-site-auth = {gast, name, bis}`, Token in `glw-auth-token`), endet automatisch (Prüfung beim Start + jede Minute; beim Start fragt die App `/auth/me`, damit „Sofort beenden“/„Verlängern“ von Tim greift).
- **Admin-Seite** `/konto/gaeste` (Dashboard-Link „Gäste“): Gast-Passwort erstellen (Bezeichnung, Tage Standard 7, max. Personen Standard 30, Format `GAST-XXXXXX`), Liste mit Gästen je Passwort inkl. Antworten/Quote/zuletzt aktiv/Chat-Nachrichten/Meldungen, „+7 Tage ab jetzt“, „Sofort beenden“ (Daten bleiben). Darunter alle **Meldungen zu Fragen** (auch normale Konten) mit Erledigt-Haken.
- **Meldungen** gingen bisher nur in den localStorage des Melders (für Tim unsichtbar). Jetzt zusätzlich `POST /api/meldungen` (Tabelle `question_reports`).
- **Backend:** `routes/gast.ts` (anmelden mit eigenem Rate-Limit 15/15 min, Admin-CRUD unter `/api/gast/codes`, `GET /api/gast/pruefen` für Caddy vor dem globalen Rate-Limit, 60-s-Cache), `routes/meldungen.ts`, `sessions.ts` (Ablauf je Konto, `gastBis` in `/auth/me`), Gäste dürfen E-Mail/Passwort nicht ändern.
- **Caddyfile:** `/assets/*` ohne `glw_gate`-Cookie geht jetzt per `forward_auth` an `/api/gast/pruefen` (Cookie `glw_gast` = Sitzungstoken) statt pauschal 401. Normale Nutzer unberührt.
- Deploy-Reihenfolge: Backend (Migrationen) → Caddyfile + reload → Frontend.

- **Nachtrag 2026-11-06 (Claude):** Auf Tims Wunsch keine eigene „Gäste“-Seite mehr. Der Gast-Login (1/3/7/14 Tage, Standard 7) steht jetzt als zweiter Bereich auf der Admin-Seite **Schlüssel** (`components/gast-zugaenge`), die Meldungen stehen auf der Seite **Fragen** (`components/meldungen-liste`). `/konto/gaeste` leitet auf `/konto/schluessel` um. Deployt 2026-11-06; geprüft: Migrationen da, /assets ohne Cookie 401, mit glw_gate 200, falscher Gast-Token 401, /gast/codes ohne Admin 401. Echter Gast-Login-Durchlauf noch offen (Testeintrag in Prod-DB vom Auto-Mode blockiert). Backup der alten Caddyfile: deploy/Caddyfile.bak-2026-11-06 auf dem Server.

### 2026-11-05 — Schotterberechnung: Tims Prototyp ersetzt die Schotterbedarfsrechner-Seite (deployt 2026-11-05)

- `/zusatz/schotterbett` zeigt jetzt Tims Prototyp `schotterberechnung.html` als Angular-Seite (`pages/schotterberechnung.page.*`, Logik unverändert in `schotterberechnung.logik.ts`, nur auf das Seiten-Element begrenzt): links Textaufgabe + Whiteboard + Ergebnisfelder, rechts 6 blätterbare Lehrtabellen (1-/2-gleisig × 60/63/67 cm, Holz Gr. 1/2/4/5, B 58 … B 93, Stahltrog, Y-Stahl 0,60/0,65; Spalten vor Kopf 0,30/0,40/0,50 × u = 0/160).
- Bewusst als Angular-Seite statt statischer HTML-Datei, damit sie hinter dem Login-Gate bleibt (Gate ist clientseitig).
- Alte Seite (Prüfung/Üben/Rechner) weiter erreichbar unter `/zusatz/schotterbett/alt`.
- Getestet: Build ok, Browser 1280 px und 390 px ohne Überlauf, Blättern, Whiteboard, Lösungsweg.
- **Nachtrag (2026-11-05):** Seite nutzt jetzt das eingestellte Design/Skin (alle Farben, Radien, Schriften aus `--sp-*`/`--font-*`, getestet mit Signalwerk und Bahn-Clean). Tabelle lässt sich auf dem Tablet per Wischen umblättern, das Blatt folgt dem Finger (unter 1/3 Weg ohne Schwung federt es zurück). Aufgabentext steht oben auf der Malfläche (man kann darüber schreiben), „Neue Aufgabe“/„Regelwerte“ in der Werkzeugleiste. Ergebnisse sind eingeklappt und klappen über die Malfläche auf, im Kopf steht „x von 6 richtig“. Stiftfarben: Textfarbe des Designs plus Blau/Rot/Grün/Orange. Deployt 2026-11-05.
- **Nachtrag 2 (2026-11-05):** Knopf „Nur Werte“ (Wahl bleibt gespeichert): statt Fließtext nur Strecke, Länge, Geschwindigkeit, Verschmutzung, Schüttdichte, Schwelle neu/alt mit Gewicht, Teilung/u, Nutzlast Schotter-/Schwellenwagen. Jede Aufgabe gibt EINE Schüttdichte vor (1,5 unverdichtet oder 1,7 verdichtet). Schwellenwagen über Gewicht, neue Schwellen und Altschwellen getrennt (Anzahl × kg ÷ Nutzlast). Gewichte Beton/Y aus BSI/DB-Zeichnungsverzeichnis, Holz Gr. 1/2/4/5 (100/95/90/85 kg) und Stahltrog (75 kg) geschätzte Übungswerte. Deployt 2026-11-05.
- **Nachtrag 3 (2026-11-05):** Malfläche mit Zwei-Finger-Zoom/-Verschieben (0,4–5×, Strg+Mausrad am PC, 🔍-Knopf setzt zurück); Aufgabe bleibt dabei fest oben. „Nur Werte“ zeigt die Werte als kompakte Chips durchsichtig auf dem Blatt. Schwellen-Zeile in der Tabelle 0,45 s gedrückt halten → Tabelle grau, Zeile hervorgehoben → auf die Malfläche ziehen → Vollbild (App-Kopfleiste aus) und die Zeile liegt als Karte auf dem Blatt (am Kopf verschiebbar, ✕ entfernt, zoomt mit, man kann darauf schreiben). Vollbild-Knopf/Esc zum Beenden. Getestet mit Maus und Touch (CDP). Deployt 2026-11-05.

### 2026-11-04 — Schotterbedarfsrechner: 3 Schwierigkeitsstufen, Schottertabelle zum Umblättern (gebaut, Deploy vom Auto-Mode blockiert)

Tim: Regel bestätigt (bis einschl. 160 km/h 40 cm vor Kopf, ab 161 km/h 50 cm; Bettung 30 cm, über 230 km/h 35 cm). Textaufgabe leicht bis schwer mit Verschmutzung und Gleisabstand, Schottertabelle (60/63/65 … cm × vor Kopf 30/40/50 × Bettung 20/30/35) tablet-freundlich neben den Aufgaben.

- Textaufgabe jetzt **Leicht** (Neubau eingleisig, Werte vorgegeben), **Mittel** (Bettungsreinigung, Werte aus v, Verschmutzung, lose m³), **Schwer** (zweigleisig, Gleisabstand 4,10–4,50 m → je 10 cm über 4,00 m 1 % Zuschlag, bei v ≤ 120 teils Brücke mit 20 cm Bettung). Alle Stufen lesen m³/km aus der Tabelle; Folgefehler beim Volumen aus dem Tabellenwert.
- Neue `schotterbett/data/schottertabelle.ts`: 6 Seiten (ein-/zweigleisig × Bettung 20/30/35), Zeilen 60/63/65/70/75 cm, Spalten vor Kopf 30/40/50, m³/km oder t/km. Gerechnet mit dem Trapezmodell (B 70), **keine Ril-823-Originalwerte**. Ab 900 px rechts neben der Aufgabe (sticky), Pfeile/Punkte/Wischen.
- Üben: neue Kategorie „Schottertabelle ablesen“, Fragen Y-Stahlschwelle (üblich bis 120 km/h) und „50 cm ab 161 km/h“. Quellen ergänzt (Krumnow Tab. 4 S. 20, Tecklenburger Nordbahn, Wikipedia Schwelle, Y-Stahl-Vortrag 2007).
- Gleisabstand-Zuschlag 1 %/10 cm: **öffentlich nicht gefunden**, als Ausbildungsregel (Tim) gekennzeichnet.
- Getestet: 6000 Zufallsaufgaben ok, Produktions-Build ok, Browser 1180 px + 390 px ok. Deploy offen.

- **Nachtrag (später am 2026-11-04):** Textaufgabe auf Tims Prüfungsformat umgebaut: „Zwischen Bf X und Bf Y …“, zweigleisig mit „beide Gleise“ oder „nur Richtungsgleis“ (dann halber zweigleisiger Tabellenwert, Annahme), Gleisabstand 4,10–4,80 m, Wiederverwendung mal als Quote, mal als Verschmutzungsgrad, Schüttdichten frei gewählt (verd. 1,60–1,80, lose 1,40–1,55; bewusst nicht die Ausbildungswerte). Brückenvariante raus, t/km-Umschalter raus, alle Hinweise auf Ausbildungsunterlagen/Ril 823 aus der Oberfläche entfernt. Holzschwellen-Probe gerechnet (siehe Recherche 16, sechste Ergänzung) – Tim vergleicht mit seiner Tabelle, danach Tabelle je Schwellentyp (Zeilen Schwellentypen × Bettung 30/35, Spalten vor Kopf 30/40/50).

- **Nachtrag 2 (2026-11-04):** Schottertabelle nach Tims Vorgabe umgebaut: Zeilen = Schwellentypen (Holz 2,60 × 0,26 × 0,16, B 58, B 70 2,40/2,60, B 75, B 90, B 93, Y-Stahl) mit je Bettung 30/35 cm, Spalten vor Kopf 30/40/50, Seiten = ein-/zweigleisig × Abstand 60/63/65. Neue Datei `schotterbett/data/schwellen.ts` (Volumen = Gewicht ÷ 2,5 bzw. 7,85 t/m³, Gewichte BSI-Broschüre 2025; Höhen von B 58/B 75/B 93 angenommen = B 70, in der Tabelle mit * markiert; Y-Stahl immer 83 cm, 2,00 m Auflage, 0,10 m hoch). Aufgaben wählen den Schwellentyp passend zum Tempo (Holz/B 58/Y bis 120 km/h). Rechner mit Schwellentyp-Auswahl. Stahltrog fehlt (kein öffentliches Gewicht/Maß). Deploy erneut vom Auto-Mode blockiert.

### 2026-11-03 — Schotterbedarfsrechner: Textaufgaben, Ril-820.2010-Werte, freier Rechner (nicht deployt)

Tim: Schotterrechner aufpäppeln, prüfungsnahe Textaufgabe (km-Bereich, Schwellenanzahl, Verschmutzungsgrad/Wiederverwendung, verdichtet/unverdichtet, Wagen aufrunden), Regelwerte recherchieren; „30/40 cm bei Hochleistungsstrecke“ war falsch.

- Modul `zusatz/schotterbett` umgebaut, Titel jetzt „Schotterbedarfsrechner“. Drei Reiter: **Textaufgabe** (Einstieg: Neubau mit Schotter je m gegeben; Prüfung: Bettungsreinigung, vor Kopf/Bettungsdicke aus v selbst bestimmen, Trapez-Querschnitt, 11 Teilaufgaben a–k mit Rechenweg, Folgefehler bei der Wagenzahl), **Üben** (Ril-Regelwerte, Schwellen/km, Wagen aufrunden), **Rechner** (freie Eingabe).
- Regelwerte zentral in `schotterbett/data/regelwerk.ts`, Rechenmodell in `services/schotter-rechnung.ts`. Regelwerk-Tabelle und Quellen unten auf der Seite.
- Falschen Wert entfernt: Bettungsdicke ist 30 cm, erst über 230 km/h 35 cm; vor Kopf 40 cm, über 160 km/h 50 cm.
- Recherche siehe [[08-Recherche-Gwen/16-Schotterberechnungstabellen]] (vierte Ergänzung).
- Getestet: `ng build` ok, 2000 Zufallsaufgaben ohne ungültige Werte (3,1–3,7 t/m, passt zu Krumnows 3,3 t/m), Browser: Prüfen/Rechner/Mobil ok.
# Update-Log

Chronologie der wichtigsten Änderungen am Projekt, neueste zuerst. Basiert auf
`git log` (Autor: Tim / SwaggyPotter) plus manueller Analyse der Commit-Diffs.
Neue Einträge bitte **oben** anfügen.

---


### 2026-10-31 — Tycoon: Bot-Gegner (Server) und Tutorial-Begrüßung in der Bildschirmmitte (deployt 2026-10-31)

Tim: „ein paar Bots, die genauso auf der Karte arbeiten und Strecken bauen, damit man zu Beginn Gegner hat“; Tutorial-Fenster am Anfang in der Mitte.

- **Bots** (`backend/src/tycoon-bots.ts`): echte Spieler-Einträge (`users` ohne Passwort/Key, E-Mail `tycoon-bot-<nr>@bots.gleisbau.invalid`, Name mit 🤖), markiert in neuer Tabelle `tycoon_bots (user_id, nr)` (Migration in `index.ts`). Dadurch funktionieren Besitz, Gebote, Durchfahrt, Rangliste, Wertung und Börse mit ihnen wie mit Menschen. Anzahl per Umgebungsvariable `TYCOON_BOTS` (Standard 6, höchstens 8, 0 = alle entfernen; Gebote auf ihre Gebiete werden dann zurückgezahlt). Firmen (ausgedacht): Elbtal-Schiene (DE), Nordlicht-Bahn (SE), Sonnenland-Bahn (IT), Rheintal-Gleis (FR), Weichselbahn (PL), Alpen-Express (AT), Meseta-Ferro (ES), Donau-Linie (DE).
- Start: Heimatgebiet im Wunschland (einwohnerstark, Nachbarn und deren Nachbarn frei), dazu 2 Nachbarn mit Strecken. Takt alle 3 Minuten (`TYCOON_BOT_TAKT_MS` zum Testen): Einnahmen/Erfahrung, mit 40 % ein freies Nachbargebiet kaufen und per Strecke vom angrenzenden eigenen Bahnhof anschließen, ab und zu ein Zug. Höchstens 45 Gebiete je Bot.
- **Gebote an Bots:** werden im nächsten Takt beantwortet – ab doppeltem Grundpreis angenommen (Gebiet wechselt, Bahnhof/Strecken des Bots dort verschwinden), sonst abgelehnt mit Hinweis auf den Preis; das Heimatgebiet nie.
- Spielstand der Bots im normalen Format (Bahnhöfe, Strecken mit Punkten, Züge), `shared = true` → in der Rangliste „Ansehen“ möglich. `/welt` liefert `bezirke[].bot` und `botStrecken` (Punktfolgen).
- Gebietsdaten für den Server: `tools/tycoon-karte/erzeuge-bot-daten.cjs` → `backend/src/tycoon-bots-daten.ts` (6.888 Gebiete: Land, Einwohner, Grundpreis, Punkt im Inneren, Nachbarn; 495 kB). Nach Änderungen an den Gebieten neu erzeugen.
- **Frontend:** Bot-Strecken in Firmenfarbe mit kleinen Bahnhöfen und pendelnden Zügen (2D), Bot-Hinweis am Gebot-Knopf. Tutorial: Begrüßung in der Bildschirmmitte („Willkommen … 🗺 Startpunkt suchen“), danach Hinweis unten mittig.
- Getestet: Server in Wegwerf-Umgebung auf michiserver (eigenes Docker-Netz + Postgres, danach gelöscht): 6 Bots angelegt, Gebot zu niedrig → abgelehnt + Rückzahlung, Gebot 2× → angenommen, Wachstum ohne Doppelvergabe, Reduktion auf 2 Bots räumt auf, keine Fehler im Log. Browser (gemockt): Begrüßung mittig, Bot-Gebiet/-Strecken sichtbar, keine Konsolenfehler; `ng build` und Backend-`tsc` ok.
- **Deploy-Hinweis:** Backend zuerst (legt beim Start die Bots in der echten Datenbank an), dann Frontend. Bots in 3D noch nicht gezeichnet.

### 2026-10-29 (2) — Tycoon: geführtes Tutorial mit Pfeilen, Fokus-Modus, Feld-Menü „Bauen“ (deployt 2026-10-29, nur Frontend)

Tim: „man sieht nichts außer der Karte und der Tutorial-Anzeige“, blinkende Pfeile auf „hier klicken“, Erklärungen (Einwohner, was es bringt, wohin die Leute wollen), über dem gekauften Feld ein Menü mit „Bauen“ (Bahnhof usw.), jederzeit „Tutorial überspringen“.

- **Fokus-Modus** (Klasse `tut-fokus`, Schritte 1–5): Menüleiste, Panel, Griff, Level, Tempo und Trupp-Leiste ausgeblendet, nur Karte, Geld, Uhr und Hinweis; der App-Chat-Knopf ebenfalls (`body.tycoon-fokus`). Panel nur, wenn beim Zeichnen eine Kreuzung „Bauen“ braucht. Handy: Hinweis unten, gewähltes Gebiet rückt in den freien oberen Teil.
- **10 Schritte** (`TUT_V = 3`): Startpunkt wählen → Bahnhof bauen → Nachbargebiet kaufen → zweiten Bahnhof bauen → Strecke herstellen → Geld verdienen → Zug kaufen → Störung → Trupp → Netz ausbauen. Je Schritt `ziel` (Knopf bekommt `.tut-ziel`: leuchtet + hüpfender Pfeil 👇/👉/👈) und `karte` (hüpfender orangefarbener Pfeil mit Text auf der 2D-Karte, z. B. „⭐ Hier wollen die meisten hin“, „Bis hierher ziehen“, „Störung – tippe hier“).
- **Infos im Hinweis** beim Antippen eines Gebiets: Einwohner („deine möglichen Fahrgäste“), €/Min. mit Strecke, Hauptpendlerziel, beim Nachbarn Anteil der Pendler zu den Nachbarn (⭐ = beste Wahl), Klimazone; Zeilen erscheinen nacheinander mit Zeigefinger; darunter „🚩 Hier starten“ bzw. „🛒 Kaufen“.
- **Feld-Menü** `#feldmenue` (2D, schwebt über dem gewählten eigenen Gebiet/Bahnhof/der Stadt, auch außerhalb des Tutorials): „🏗 Bauen“ → 🚉 Bahnhof, 🏗 Güterbahnhof, 🏭 Kohlelager (je nach Lage), „🛤 Strecke herstellen“. In 3D stehen die Tutorial-Knöpfe im Hinweis.
- **Bahnhof nicht mehr automatisch** (Tims neuer Wunsch: über „Bauen“); bereits automatisch angelegte Bahnhöfe bleiben. Gebiete mit Spielstadt: Stadt = Bahnhof wie bisher.
- Getestet (Patchright, gemockt): kompletter Ablauf bis zur ersten Strecke am PC und Handy, alte Spielstände (Tutorial fertig), keine Konsolenfehler, `ng build` ok.

### 2026-10-29 — Tycoon: Tutorial mit Startpunkt-Wahl, Bahnhof in jedem Gebiet, Spieluhr, Wetter nach Klimazone, Streckentrupps (deployt 2026-10-29, nur Frontend)

Tims Wunsch: besserer Einstieg (Tutorial), Startpunkt frei in Europa wählen, Bahnhof automatisch je Gebiet, Einwohner/Pendler-Info, Datum und Uhrzeit, Winter im Norden (Schienenbruch) / Sommer im Süden (Verwerfung), Mitarbeiter per Drag & Drop auf Strecken (bis 95 % Störungen abgefangen, Lohn mindert Einnahmen).

- **Tutorial neu** (8 Schritte, `TUT` in `tycoon-engine.ts`, Fassung `TUT_V = 2`): Startpunkt wählen → Nachbargebiet kaufen (freie Nachbarn pulsieren orange) → Bahnhöfe verbinden (eigene Bahnhöfe pulsieren) → Strecke ansehen → Zug kaufen → Störung beheben → Streckentrupp einsetzen → Netz ausbauen. Hinweis mit „Schritt n/8“ und „Überspringen“. Alte Spielstände (ohne `tutV`): mit Strecken = fertig, ohne = Start bei Schritt 0. Wetter, Ereignisse und die erste Störung erst ab Schritt „Störung beheben“.
- **Startpunkt:** neues Spiel / „Spiel zurücksetzen“ → beliebiges freies Gebiet in Europa antippen, Panel „🚩 Hier starten“ mit Einwohnern, Pendlern, Klimazone. Belegte Gebiete: „Hier hat schon X angefangen“. Keine feste Startstadt mehr (`START_CITY` entfernt); bei der Wahl werden alle Städte blass zur Orientierung gezeigt. Nach dem Kauf: `S.heim`, 3 Städte in der Nähe aufgedeckt, Ansicht auf das Gebiet.
- **Bahnhof in jedem eigenen Gebiet** (`sichereBahnhoefe()` bei jedem Welt-Laden): mit Spielstadt ist die Stadt der Bahnhof (wird aufgedeckt), sonst entsteht kostenlos ein Bahnhofsgebäude – egal ob gekauft, per Gebot oder vom Markt. Abreißen-Knopf entfernt. Bestehende Spieler bekommen beim nächsten Laden Bahnhöfe in allen eigenen Gebieten ohne Stadt.
- **Nachbargebiete:** `nachbarn(id)` in `tycoon-gebiete.ts` über gemeinsame Grenzbögen (Berliner/Hamburger Bezirke geometrisch). Gebiets-Panel: „✓ Grenzt an dein Gebiet“.
- **Pendler:** Gebiets- und Bahnhofs-Panel zeigen Pendler täglich (ca. 12 % der Einwohner, Schätzung) und die 4 Hauptziele (Schwerkraftmodell Einwohner/Entfernung² im Umkreis 150 km). Strecke zu einem Pendlerziel = Pendlerstrecke, +15 % Fahrgäste.
- **Spieluhr** (`tycoon-zeit.ts`): 1 Spieltag = 150 s, Datum springt je Spieltag um 10 Tage (Jahr = 36 Spieltage, Start 1. März 2026, 6 Uhr). Kopfleiste „Mo, 1. März 2026 · 🕑 10:20 · 🌸 Frühling“, auf Handy/Tablet eigene Uhr-Kachel `#uhr`. Jahreszeit aus dem Monat (vorher: alle 5 Spieltage). **Tag/Nacht nach Spieluhr** statt echter Uhrzeit, Sonnenstand nach Datum und Breite des Heimatgebiets (Norden: lange Winternächte). Wochenende (Museumszug) = Spiel-Wochentag. `?nacht=1` geht weiter.
- **Wetter nach Klimazone** (`klimaVon()`; Nord = NO/SE/FI/Baltikum/RU/BY, Süd = IT/ES/PT/GR/Balkan/RO/BG, sonst Mitte): Gewichte je Wetterart. Neu: **🥶 Strenger Frost** (Winter, v. a. Norden) → Störung **Schienenbruch (Frost)** (Fehlerart 11, Thema Schiene), Schutz = Spannungsausgleich (Neutraltemperatur). Hitze v. a. Süden und Mitte. 2D Eiskristalle, 3D Partikel. Klimazonen-Text im Gebiets-Panel.
- **Streckentrupps** (`tycoon-trupps.ts`): Streckenläufer 50 % / Lohn 8 %, Instandhaltungsrotte 75 % / 15 %, Fachtrupp 90 % / 25 %, Bereitschaft 95 % / 38 % (Einsatz einmalig 500–6.000 €, im Testmodus 0). Lohn = Anteil jeder Einnahme der Strecke (Trassenentgelt und Miete), Hauptstrecken sind also am teuersten abzusichern. Ein Trupp fängt Verschleiß- und Wetterstörungen mit seiner Quote ab (Meldung, Zustand +3 %); die Tutorial-Störung nie. **Drag & Drop:** Leiste „👷 Trupps“ an der Karte (PC/Tablet oben rechts, Handy unten über dem Griff), Karte auf eine Strecke ziehen (2D und 3D, `weltPunkt()` in `tycoon-3d.ts`) oder antippen und dann Strecke antippen; außerdem Knöpfe im Strecken-Panel und Übersicht im Personal-Fenster. Löhne in der Übersicht. Symbol in 2D auf der Streckenmitte.
- Kurzanleitung „?“ angepasst. Test-Zugang nur im Dev-Modus: `window.__tycoon` (`isDevMode()` in `tycoon.page.ts`).
- Getestet (Patchright, API gemockt, PC 1280×800 und Handy 390×800): kompletter Tutorial-Ablauf bis Schritt 8 inkl. Drag & Drop, belegtes Gebiet abgelehnt, alter Spielstand (Tutorial fertig, 2 Bahnhöfe nachgelegt), Mitternacht/Mittag im Januar, 3D ohne Fehler; keine Konsolenfehler; `ng build` ok. Am 2026-10-29 deployt (nur Frontend, nicht committet). Kein Backend geändert.
- Noch offen (nächste Runde): Ausschreibungs-Quiz-Turnier zwischen Spielern (braucht Server), eigener Güterbahnhof als zweites Gebäude im Gebiet mit Nebenbahn-Anschluss, Trupp-Symbole und Nachbar-Markierung in 3D.


### 2026-10-28 (4) — Tycoon: ganz Europa spielbar (deployt 2026-10-28, Backend + Frontend; Erstattung 5.450 € gebucht)

- **Karte:** ganz Europa bis Griechenland, Russland bis etwa Moskau (Kaliningrad, St. Petersburg, Karelien, Murmansk, Pskow … Moskau, Jaroslawl, Lipezk, Belgorod; Türkei, Zypern, Überseegebiete, Ceuta/Melilla weggelassen). **6.888 Gebiete** (DE 400 + Berliner/Hamburger Bezirke wie bisher, Ausland ~6.470) in etwa Landkreis-Größe, z. B. Polen 380 Powiats statt 16 Woiwodschaften, Frankreich 320 Arrondissements, Italien 107 Provinzen, Ukraine 487 Rajone. **405 Regionen** („Bundesländer“, Bundesland-Übersicht/Fokus), Namen deutsch wo Natural Earth sie kennt.
- **Spanien und Rumänien:** keine passende Ebene → Gemeinden je Provinz/Kreis per k-Means zu ~1.500 km² zusammengefasst, benannt nach dem größten Ort (Natural Earth).
- **Quellen:** geoBoundaries gbOpen (je Land CC0/PD, CC BY, CC BY-SA, ODbL, Etalab, OGL, swisstopo, INE – Liste `tools/tycoon-karte/QUELLEN-EUROPA.md`), Natural Earth (PD), DE weiter BKG. Alles kommerziell nutzbar; bei ODbL/CC BY-SA Weitergabe der Grenzdaten unter gleicher Lizenz (Spiel selbst nicht betroffen). Quellenvermerk im Gebietspanel erweitert.
- **Einwohner Ausland:** geschätzt (Natural-Earth-Orte im Gebiet, Ballungsraum nach Nähe aufs Umland verteilt, ländliche Grunddichte aus Landesbevölkerung). Gebietspreise daraus wie bisher.
- **Pipeline:** neu `tools/tycoon-karte/erzeuge-europa.cjs` (Ebenen je Land, Zusammenfassen, Regionen, Einwohner); `erzeuge-gebiete.cjs` auf Europa umgestellt (neue Kennungen `<Land>Y<Nr>`, Region `b`, Einwohner `e`, `REGIONEN`); `erzeuge-karte.cjs`/`erzeuge-hoehen.py` Ausschnitt −16…60° O, 30…73° N; `erzeuge-fluesse.cjs` ganz Europa (666 Flussläufe).
- **Städte:** 231 neue (Hauptstädte, Großstädte, Bahnknoten) → 269. Werden wie bisher in der Nähe eigener Strecken aufgedeckt.
- **2D:** Spielfläche `SPIEL` (alle Gebiete), Start weiter in der Deutschland-Ansicht, Knopf „🌍 Ganz Europa“. Hintergrund wird für den sichtbaren Ausschnitt in Bildschirmauflösung gezeichnet und beim Verschieben/Zoomen nur mitbewegt (neu erst nach 160 ms Ruhe). Relief einmal auf Land zugeschnitten (vorher clip() je Bild, das war über Europa sekundenlang), grobe Grenzbögen beim Herauszoomen, Flüsse nach Sichtbarkeit/Größe. Messung (RTX 4070): Neuzeichnen ~34 ms, Verschieben flüssig.
- **3D:** grober Boden über ganz Europa mit Gebietsfarben; feiner Boden (so groß wie früher Deutschland) wandert mit der Kamera, wenn sie ruht. Deko (Wälder, Windräder …) über ganz Europa (gedeckelt). Max. Kamerahöhe 1100. 3D war im Testbrowser schon vorher langsam (Vergleich mit altem Stand: ähnlich).
- **Server:** Migration erstattet alte Auslandsgebiete (Kennung mit X an 4. Stelle; live betrifft das 2 Gebiete, 5.450 €), zahlt offene Gebote darauf zurück, zieht Marktangebote zurück. Gebietskennungen bis 2.147.483.647 erlaubt (Kosovo-IDs > 2 Mrd.), Durchfahrt bis 200 Posten.
- Sonst: „ins Ausland“ → „grenzüberschreitend“ (Enden in verschiedenen Ländern), Gebiets-Untertitel mit Region, Hilfe-Eintrag „Ganz Europa“, Start der Gebietsdaten 475 → 267 ms.
- Getestet: alle Städte in Gebieten, Strecke Berlin → Posen über polnische Gebiete, Panel/Regionsübersicht Polen, Europa-/Spanien-Ansicht PC + Handy, 3D, alte Tests (Kreuzungen, 6 Geräte, Clan). Prod-Build ok (Tycoon-Paket 3,25 MB, ~0,9 MB übertragen).

### 2026-10-28 (3) — Tycoon: Clan-Passwort + Einladungen, Duelle entfernt, schwebendes ✕ (deployt 2026-10-28, Backend + Frontend)

- **Clan-Passwort:** optional beim Gründen, später setzen/ändern/entfernen (Gründer; ist er ausgetreten, jedes Mitglied). Gespeichert als bcrypt-Hash (`tycoon_clans.passwort_hash`, neue Spalte `gruender`). Clans mit Passwort zeigen 🔒; Beitreten öffnet ein Passwortfeld, falsches Passwort → 403 „Falsches Passwort.“
- **Einladungen:** Clan-Reiter zeigt (wenn man in einem Clan ist) die Spielerliste aus der Rangliste mit Suche und „Einladen“. Tabelle `tycoon_clan_einladungen (clan_id, user_id, von)`. Eingeladene bekommen eine Gutschrift-Nachricht (0 €) und sehen oben „✉ Einladungen an dich“ (Annehmen ohne Passwort / Ablehnen). Beim Beitritt werden alle eigenen Einladungen gelöscht.
- Neue Routen in `backend/src/routes/tycoon.ts`: `POST /clans/passwort`, `POST /clans/einladen`, `POST /clans/:id/einladung-ablehnen`; `POST /clans` und `/clans/:id/beitreten` nehmen `passwort`; `GET /clans` liefert `passwortRecht`, `einladungen`, `eingeladen`, `clans[].passwort`.
- **Duelle raus (nur Frontend):** Reiter, Herausfordern-Knöpfe, Kategorie „Duell-Siege“ und API-Methoden entfernt. Backend-Routen und Tabelle `tycoon_duelle` bleiben unberührt (alte Daten bleiben erhalten). Pokale gibt es weiter über die Wertung; Shop-Texte angepasst („Pokal-Preis“).
- **Info-Panel:** Details (Gebiet, Stadt, Strecke, Bahnhof, Abzweig, Gaststrecke) haben oben ein mitschwebendes ✕ (`#panel .px`, sticky) statt „Schließen“ ganz unten. Fenster (Modals) hatten schon ein ✕; der doppelte reine „Schließen“-Knopf unten wird dort jetzt entfernt (`renderModal`).
- Getestet (Patchright, gemockt): ✕ auf PC und Handy, Fenster, Passwort falsch/richtig, Einladen, Rangliste ohne Duelle; Produktions-Build und Backend-`tsc` ok. Nicht gegen echte DB getestet.

### 2026-10-28 (2) — Tycoon: Flüsse, Kreuzungen (Brücke/Tunnel), Durchfahrt und Gebote statt Wegkaufen (deployt 2026-10-28, Backend + Frontend)

**Deploy-Hinweis:** Die neue Tabelle hieß zuerst `tycoon_gebote` – diesen Namen nutzen aber schon die Ausschreibungs-Gebote. Folge: Migration brach ab, `/api/tycoon/welt` lieferte kurz 500. Umbenannt in `tycoon_gebietsgebote` (Migration, `/welt`-Zähler, Gebots-Routen), neu deployt, `/welt` wieder 200.

Tims Wunsch: Kreuzungen brauchen Brücke oder Tunnel (Wahl an einem grauen Feld), Flüsse mit teureren Brücken, kein gegenseitiges Wegkaufen mehr, stattdessen Gebote, und Durchbauen durch fremde Gebiete gegen Geld.

- **Flüsse**: `tools/tycoon-karte/erzeuge-fluesse.cjs` → `tycoon-fluesse-daten.ts` (Natural Earth 1:10m Rivers + Rivers Europe, Public Domain; 121 Linien, ~59 kB). Größenklassen 1 Strom / 2 großer Fluss / 3 Fluss aus `scalerank`. In `zeichneKarte` gezeichnet, also in 2D und 3D sichtbar.
- **`tycoon-kreuzungen.ts`**: `flussQuerungen` (Raster-Index, Flussschleifen innerhalb 4 Einheiten zählen einmal), `streckenKreuzungen` (ohne Anschlüsse an Streckenenden), Preise: Flussbrücke 400/250/120 €, Kreuzung Brücke 150 € (Bergland 260 €), Tunnel 300 € (Bergland ab 400 m: 140 €). Kunstbau-Preise wie die übrigen Baupreise: Lieferengpass ×1,5, Clan-Brücke −10 %, im Testmodus 0.
- **Engine**: `bauplan()` fasst Gleis, Flussbrücken, Kreuzungen und Durchfahrt zusammen (Panel mit Aufstellung). Beim Zeichnen graue Felder an Kreuzungen (feste Bildschirmgröße, antippen = Brücke ↔ Tunnel, auch per Knopf im Panel). Mit Kreuzungen wird beim Loslassen nicht sofort gebaut, sondern erst mit „Bauen“. Gewählte Kreuzungen werden an der Strecke als `kr` gespeichert, Flussbrücken für alle Strecken berechnet (`L.fq`, nicht gespeichert) und gezeichnet. In 3D gibt es noch keine Brücken- oder Tunnelmodelle.
- **Durchfahrt**: Strecken dürfen durch fremde Gebiete (`befahrbar` = eigene, aktive Clan- oder fremde Gebiete; freie müssen weiter gekauft werden). Die einmalige Gebühr beträgt 50 % vom Grundpreis je fremdem Gebiet. Neue Route `POST /tycoon/durchfahrt` schreibt dem Besitzer eine Gutschrift (Server begrenzt auf 50 % vom Grundpreis).
- **Kein Wegkaufen**: `POST /tycoon/bezirke` lehnt fremde Gebiete ab (409). Die Konstanten für Schutzzeit und 3-fache Übernahme sind weg.
- **Gebote**:
  - Tabelle `tycoon_gebote` (Migration in `index.ts`), Routen `GET/POST /tycoon/gebote` und `POST /tycoon/gebote/:id/(annehmen|ablehnen|zurueck)` in `tycoon-gemeinschaft.ts`.
  - Der Betrag wird beim Bieten abgebucht (zurückgehalten) und kommt bei Ablehnen oder Zurückziehen als Gutschrift zurück.
  - Beim Annehmen geht das Gebiet an den Bieter, der Besitzer bekommt eine Gutschrift. Andere offene Gebote auf dasselbe Gebiet gehen zurück, ein Markt-Angebot des alten Besitzers wird zurückgezogen.
  - `/welt` liefert `geboteOffen`, damit die Übersicht einen Hinweis zeigt.
  - UI: im Gebiet-Panel der Knopf „💬 Gebot“ (Fenster mit Betrag), unter „Börse & Markt“ die Abschnitte „Gebote für deine Gebiete“ (Annehmen/Ablehnen) und „Deine Gebote“ (Zurückziehen).
- Kurzanleitung ergänzt (Flüsse, Kreuzungen, Gebote).
- Getestet (Patchright, API gemockt): Augsburg → Regensburg durch fremde Gebiete. Erkannt wurden 2 Donaubrücken, 1 Kreuzung mit München ⇄ Nürnberg (Wahl per Knopf), 6 Durchfahrtsgebiete; Bauen, Darstellung gezoomt, Gebotsfenster, 3D, Handy. Keine Konsolenfehler, Produktions-Build ok, Backend `tsc` ok. **Backend-Routen nicht gegen eine echte Datenbank getestet.**

### 2026-10-28 — Tycoon: Layout für Handy, Tablet und PC (deployt 2026-10-28)

Tim: „intuitiver … tablet freundlich … Handy Freundlichkeit … beim PC alles ein wenig verteilter“. Nur Darstellung/Bedienung, Spielregeln unverändert.

- **Freie Kartenfläche wird gemessen** (`layout()` in `tycoon-engine.ts`): statt fest `W - 300` zählen Kopfleiste, Panel rechts und Menüleiste links/unten. Die Engine setzt `--karte-mitte/-links/-rechts/-unten` auf `.tycoon`; Dock, Toast, Hinweis, Weltkarte-Knopf und Karten-Knöpfe richten sich danach.
- **Panel einklappbar**: Zustände `p-zu` / `p-halb` / `p-offen` als Klasse auf `.tycoon`, neuer Griff `#panelgriff` (zeigt die Panel-Überschrift). Auf Handys startet es zu und klappt bei Auswahl (Stadt, Gebiet, Strecke, Zeichnen) von selbst auf und danach wieder zu.
- **Handy hochkant**: Menü als Navigationsleiste unten (alle 6 Punkte beschriftet), Panel als Blatt darüber (Griff antippen oder hoch/runter wischen). Das Blatt legt sich über die Karte, damit sie beim Klappen nicht springt.
- **Handy quer** (≤ 500 px hoch): App-Kopfzeile ausgeblendet (⌂-Knopf in der Reiterleiste), Menü als schmale Leiste links, Panel rechts einklappbar.
- **Tablet**: Dock unten mittig über der Karte, wieder mit Beschriftung; Panel einklappbar.
- **PC** (ab 1200 px): Menü als Seitenleiste links über die volle Höhe, Panel 330 px (ab 1600 px: 370 px), mehr Abstand in der Kopfleiste.
- **Karten-Knöpfe** ＋ / − / ? (in 3D nur ?), **Kurzanleitung** „So spielst du“ (Modal `hilfe`, Text je nach Finger oder Maus).
- **Finger**: größere Tippflächen (`pointer: coarse`).
- **Chat-Knopf** der App im Spiel klein und links gesetzt (`body.tycoon-offen`), ausgeblendet bei offenem Blatt oder Fenster (`tycoon-blatt-auf`, `:has`).
- `angular.json`: Fehlergrenze `anyComponentStyle` 40 → 60 kB (Stylesheet jetzt ca. 39 kB).
- Getestet (Patchright): Handy 390×800 und 844×390, Tablet 820×1180 und 1180×820, PC 1280×800 und 1920×1080; Griff, Wischen, Zoom, Hilfe, Streckenzeichnen, alle Menüfenster, 3D; keine Konsolenfehler.

### 2026-10-27 (4) — Tycoon: neuer Menü-Look „Leitstand“ + Fix Streckenzeichnen (deployt 2026-10-28, nur Frontend)

- **Fehler behoben:** Strecke zeichnen (v. a. zwischen zwei Bahnhöfen) ließ Bahnhöfe verschwinden, Konsole `Cannot read properties of undefined (reading 'x')`.
  Ursache: `gelaendeVon` (tycoon-ereignisse.ts) bekam beim Zeichnungsstart nur einen Punkt (Kosten-Anzeige via `lineCost` → `gelaendeFaktor`) und griff auf `pts[1]` zu.
  Fix: bei < 2 Punkten oder Länge 0 neutrales Gelände. Zusätzlich fordert die Bildschleife das nächste Bild vor dem Zeichnen an und fängt Fehler ab
  (einmal in der Konsole) – ein Fehler friert das Spiel nicht mehr bis zum Neuladen ein.
- **Menü-Look (nur Aufmachung, keine Spielregeln geändert):** dunkles Glas über der Karte, Signal-Orange als Akzent, Tokens `--ui-*` in `tycoon.page.scss`.
  Kopfleiste mit Geld-/Tag-/Level-Kacheln (XP-Balken `#xpbar`), Tempo als Segment-Schalter; Menüknöpfe als Dock unten (Handy: Leiste unter der Kopfzeile);
  Seitenpanel schwebend; Übersicht „Dein Unternehmen“ neu (Level-Ring, Kennzahl-Kacheln, Einnahmen mit Balken, Quellen ans Panel-Ende);
  Fenster mit Farbakzent je Art (`data-art` auf `#mcard`), fester Kopfzeile, ✕ (nur wo es schon „Schließen/Abbrechen“ gab), Einblend-Animation;
  Zeilen in Shop/Lernen/Personal als Karten, Tabs als Segment-Schalter. Reiter oben als Pillen; Rangliste/Wertung mit Medaillen (`.medaillen`),
  Wertung mit Siegertreppchen und „Du“-Kacheln, Börse mit Guthaben/Aktienwert.
- `angular.json`: Budget `anyComponentStyle` maximumError 16 kB → 40 kB (Spiel-Stylesheet ist größer geworden).
- Getestet (Patchright, Desktop 1280 + Handy 390, 2D/3D, Tag/Nacht): alle Fenster, Minispiele, Quiz, Gemeinschafts-Reiter; keine Konsolenfehler; Prod-Build ok.

### 2026-10-27 (3) — Tycoon Runde 2 (am 2026-10-27 deployt, Backend zuerst)

Lernen-Fenster (Tagesaufgabe mit Serie, Fehlerbilder-Memory, Gleis vermessen, Stellwerk, Zwischenprüfung), echte Einwohner (Wikidata)
mit Wachstum und „Lohnt sich?“, Ereignisse, Tunnel/Brücken nach Höhenprofil, Tag/Nacht nach echter Uhrzeit, 7 neue Züge (u. a. Nachtzug),
Geräusche (selbst erzeugt), Führerstand-Mitfahrt, Stellwerk-/Lokschuppen-Gebäude, Sponsor-Video-Platzhalter, Zugnamen ohne DB-Marken.
Backend: Wertungen (Woche/Saison), Börse, Ausschreibungen zwischen Spielern, Trassenmiete, Markt. Details: 20-Bahnspiel-3D-Assets/Tycoon-Ausbauplan.md.

### 2026-10-27 (2) — Tycoon: 10 neue Spielmechaniken (am 2026-10-27 deployt)

Tims Auftrag: alle 10 Ideen nacheinander bauen. Plan, Details und Lizenzregel: `20-Bahnspiel-3D-Assets/Tycoon-Ausbauplan.md`.
Neue Dateien unter `src/app/modules/zusatz/tycoon/`: `tycoon-inspektion.ts`, `-wetter.ts`, `-baustelle.ts`, `-personal.ts`, `-gueter.ts`,
`-kapazitaet.ts`, `-ausschreibung.ts`, `-clanprojekte.ts`, `-album.ts`; Logik in `tycoon-engine.ts`, 3D in `tycoon-3d.ts`/`tycoon-deko.ts`.

- **Inspektionsfahrt** (Minispiel Fehler im Gleis antippen, Foto-Bonusfrage), **Wetter/Jahreszeiten** (Schutzmaßnahmen je Strecke, Wetter-Störungen, 2D/3D-Partikel),
  **Baustellen** (Maßnahme + Sperrung + Arbeitsvorbereitung mit Fachfragen, 3D-Baustelle), **Personal** (4 Rollen, Lehrgänge, ab Stufe 3 Lernstand aus der Lernwelt),
  **Güteraufträge** (Güterbahnhof, Waren je Stadt/Gebiet, 3 neue Güterzüge), **Kapazität** (zweites Gleis – auch in 3D –, Ks/ETCS, Pünktlichkeit),
  **Abzweigstellen + Zuglauf** (Strecke teilen, Züge über mehrere Strecken, Knotenbonus, Weichenstörung), **Ausschreibungen** (gegen ausgedachte Mitbewerber),
  **Clan-Großprojekte** (Server!), **Sammelalbum** (Zugtypen + 16 Abzeichen).
- **Backend:** neue Tabellen `tycoon_clan_projekte`, `tycoon_clan_beitraege` (index.ts), Endpunkte `POST /tycoon/clan-projekt`, `POST /tycoon/clan-projekt/beitrag`,
  `/tycoon/welt` liefert `clanProjekt` und `clanBoni`. SQL im Wegwerf-Container auf dem Server geprüft. → **Beim Deploy Backend zuerst.**
- **Nebenbei behoben:** Spiel-Quiz mischt jetzt die Antworten (in 264 von 476 Fragen war die erste Antwort richtig). Handy: Knopfleiste als zweite Zeile (war vorher abgeschnitten).
- **Neues Asset:** Kenney Car Kit 3.1 (CC0) → `src/assets/modelle/kenney-fahrzeuge/` (Radlader, Lkw, Leitkegel für Baustellen).
- Alte Spielstände laden weiter (alle neuen Felder mit Standardwerten). `ng build` ok.

---

### 2026-10-27 — Tycoon: Karte kommerziell nutzbar, 3D-Kamera/Klicks, 2D Standard, mehr Gebäude

- **Kartenlizenz** (Tims Wunsch: auch kommerziell erlaubt): Eurostat-GISCO/EuroGeographics-Grenzen (nur nicht-kommerziell) ersetzt. Deutschland: **BKG VG250** (Stand 01.01.2026, Ebene KRS, Datenlizenz Deutschland – Namensnennung 2.0), Ausland: **Natural Earth admin-1** (Public Domain; Departements, Provinzen, Kantone, Woiwodschaften – teils gröber als NUTS-3). Berlin/Hamburg-Bezirke weiter OSM (ODbL, kommerziell ok). Höhen (AWS Terrain Tiles) und Natural-Earth-Grundkarte waren schon ok. Vorbereitung per `npx mapshaper` (Befehle im Kopf von `tools/tycoon-karte/erzeuge-gebiete.cjs`): Ausland wird an der genauen deutschen Grenze abgeschnitten, Lücken gefüllt → lückenlose Grenzen (geprüft: Saar/Luxemburg, Basel, Neiße). 524 Gebiete (DE 400).
- **IDs:** Deutsche Landkreise behalten ihre NUTS-IDs (Feld `NUTS` in VG250) → gekaufte Landkreise bleiben. Ausland neu: 6-stellig `<Land><Teil>X<Nr>`. **Backend-Migration** (`index.ts`): alte ausländische Gebiete (5-stellige NUTS-IDs außer DE) werden einmalig erstattet („Neue Karte: deine Gebiete im Ausland wurden erstattet“). Hanau (seit 2026 kreisfrei) ist in den Main-Kinzig-Kreis eingerechnet (gleiche NUTS-ID).
- **Quellenvermerk** (`GEBIET_QUELLE`, HTML): „© BKG (2026) dl-de/by-2-0, Datenquellen: VG250 (vereinfacht und für das Spiel umgestaltet)“ mit den von BKG verlangten Links, steht im Panel „Dein Unternehmen“ und in der Bundesland-Übersicht.
- **3D-Klicks:** Fangradien waren in 3D fest (Stadt 20 km!) → in Berlin traf man ständig Berlin. Jetzt wie in 2D in Bildschirmpixeln (`pixelJeEinheit` in `tycoon-3d.ts`, Engine `hit(p, kk)`/`zeichneZu(p, kk)`). Getestet: in der Berlin-Nahansicht treffen Klicks neben dem Sockel die Bezirke.
- **3D-Kamera:** richtet sich beim Start auf das eigene Netz (Streckenenden + Bahnhöfe) aus, höchstens Abstand 75 (`START_RADIUS`) statt bis 380 → Städte, Gleise, Züge nicht mehr winzig. Schilder skalieren ab Abstand 110 (vorher 170).
- **2D ist Standard** (neuer Speicherschlüssel `tycoon-ansicht3d-v2`, alte 3D-Wahl gilt nicht mehr).
- **Mehr 3D-Gebäude** (alle Kenney CC0, auch kommerziell frei): City Kit Commercial (13 Geschäftshäuser, 5 Hochhäuser, Vordach), Suburban (21 Wohnhäuser), Industrial (20 Hallen, Container, Tanks), Train Kit (moderne/runde Straßenbahn, U-Bahn-Wagen, Doppelstock-/Regionalbahn-Endwagen). Jede Stadt hat jetzt einen Bahnhof (Empfangsgebäude + Bahnsteigdach) und ein kleines Güter-/Gewerbeviertel; Spieler-Bahnhöfe bekommen ein Bahnsteigdach. Katalog `/modelle` mit neuer Kategorie „Gebäude“. Ein fertiges CC0-Bahnhofsmodell gibt es nicht verlässlich (nur Prototypen/unklare Lizenzen) → aus Kenney-Teilen zusammengesetzt.
- Lokal getestet (ng serve + Patchright, simuliertes Backend), `ng build` und Backend-`tsc` ok. **Am 2026-10-27 deployt (erst Backend inkl. Erstattungs-Migration, dann Frontend, nach Tims Freigabe). Nichts committet.**

---

### 2026-10-26 (spätabends) — Tycoon: tiefer zoomen, Gebietsnamen auf der Karte

- 2D: Zoom bis 64-fach (vorher 16), Berlin füllt im Fokus den Bildschirm. Neu `beschrifteGebiete()` (`tycoon-gebiete.ts`): Landkreis-/Bezirksnamen in Bildschirmgröße, sobald ein Gebiet groß genug ist (lange Doppelnamen umbrochen).
- Gleise (max. ~12 px) und Züge wachsen beim starken Zoomen nicht mehr mit.
- 3D: Beim Bundesland-Fokus (kleine Länder) eigene, feine Detail-Bodentextur mit Bezirksnamen (`baueDetail`, zOffset), Kamera-Mindestabstand passend zur Größe (Berlin nah).
- Lokal getestet (2D Berlin-Fokus + Mausrad, Landkreise; 3D Berlin-Fokus; keine Fehler), `ng build` ok. **Noch nicht deployt. Nichts committet.**

### 2026-10-26 (abends) — Tycoon: Zoom/Bundesland-Fokus, Strecke ziehen, Testmodus, Update-Fix

- **Alte Version trotz Neuladen:** Ursache war der Angular-Service-Worker ohne Update-Behandlung. `app.component.ts` prüft jetzt beim Start und alle 10 Min. auf eine neue Version (`SwUpdate`), aktiviert sie und lädt einmal neu; Registrierung nach 5 statt 30 s.
- **Zurücksetzen:** eigene Gebiete wurden bis zum nächsten Welt-Abruf (bis 30 s) weiter als eigene angezeigt → Engine entfernt sie sofort, die Seite lädt die Welt direkt nach dem DELETE neu.
- **Testmodus** (`TESTMODUS = true` in `tycoon-zuege.ts`, Tims Wunsch): alles kostenlos (Züge, Strecken, Ausbau, Oberleitung, Bahnhof, Kohlelager, Lack, Upgrades, Ausrüstung, Fremdfirma, Gebiete – der Server speichert trotzdem den Grundpreis für die Einnahmen) und keine Level-/Können-Sperren. Startgeld neu 50.000 €. Zum Abschalten `false` setzen.
- **2D-Karte zoombar:** Mausrad bzw. zwei Finger = zoomen (bis 16×), Ziehen = verschieben, Tippen = auswählen. Städte/Bahnhöfe/Schrift wachsen nur mäßig mit (bis 2×), Gleise halb so breit wie vorher, Züge kleiner; herangezoomt werden die Gebietsgrenzen live (scharf) gezeichnet. Knopf „🌍 Zur Weltkarte“ oben links.
- **Bundesland-Fokus:** im Panel „🔎 <Bundesland> auf der Karte heranzoomen“ – 2D passt das Land in die Karte ein, 3D fährt die Kamera hin (`fokus` in den Weltdaten). Die bisherige große Ansicht heißt jetzt „Übersicht im Fenster (mit Kaufliste)“.
- **Strecke ziehen:** „Strecke herstellen“ (auch direkt im Gebiets-Panel, wenn dort ein Bahnhof steht) → auf Start drücken, gedrückt halten, über eigene Gebiete ziehen, am grün markierten Ziel loslassen = gebaut. Bewegen ohne Taste zeichnet nicht mehr. 3D: linke Taste/Finger zeichnet, rechte Maustaste verschiebt beim Zeichnen.
- **3D:** Gebäude, Bäume usw. halb so groß (`D = 0.5` in `tycoon-deko.ts`), Namensschilder skalieren mit dem Kameraabstand, Auswahlring kleiner.
- Lokal getestet (2D: Fokus, Zoom, Verschieben, Bahnhof gratis, Strecke per Ziehen; 3D: Fokus, keine Fehler), `ng build` ok. **Am 2026-10-26 deployt (Frontend, nach Tims Freigabe). Nichts committet.**

---

### 2026-10-26 (später) — Tycoon 3D: Karte doppelt so groß, Gleise halb so groß

- Tims Wunsch: Landkreise/Bundesländer wirkten neben den Gleisen winzig. `SC` (3D-Einheiten je Welteinheit) 0,1 → 0,2, `UEBERHOEHUNG` mit verdoppelt (Relief sieht gleich aus). Gleis, Schwellen, Schienen, Oberleitung, Züge und Bahnsteige über den Faktor `G = 0.5` in `tycoon-3d.ts` halbiert; Schwellenabstand 0,3, Mastabstand 4 (sonst zu viele Instanzen). Kamera: Grenzen 3–840, Ausrichtung max. Radius 380. Stadt- und Bahnhofsschilder größer, damit sie lesbar bleiben. 2D-Karte unverändert.
- Lokal getestet (3D, keine Fehler). **Am 2026-10-26 deployt (nur Frontend, nach Tims Freigabe). Nichts committet.**

---

### 2026-10-26 — Tycoon: Bundesland-Übersicht und Bahnhöfe

- **Bundesland-Übersicht** (Tims Wunsch): Stadt, Gebiet oder Bahnhof anklicken → im Panel rechts eine Karte des ganzen Bundeslands (Berlin/Hamburg: die Bezirke; Ausland: NUTS-1-Region) als SVG mit Besitzfarben, Städten und Bahnhöfen. Gebiet antippen = auswählen, darunter die Kaufliste aller Gebiete des Landes. „🔍 Große Ansicht“ öffnet dieselbe Karte groß im Fenster (Karte links, gewähltes Gebiet + Liste rechts). Helfer in `tycoon-gebiete.ts`: `gebieteIm(bl)`, `svgPfad`, `innererPunkt`, `regionVon`, `kurzName`; das SVG wird im Engine-Panel gecacht (`landSVG`).
- **Bahnhöfe:** je eigenem Gebiet ein Bahnhofsgebäude (`BAHNHOF` in `tycoon-zuege.ts`: 1.000 €, Abriss ohne Strecken gibt 500 € zurück). Er steht an der zuletzt im Gebiet angeklickten Stelle (gestrichelter Kreis), sonst an `innererPunkt`. Bahnhof anklicken → „🛤 Strecke herstellen“ (gleiches Zeichnen wie bei Städten; Ziele: aufgedeckte Städte + eigene Bahnhöfe). Mit nur einem Bahnhof erscheint der Hinweis „Um die Strecke zu vervollständigen, brauchst du ein weiteres Bahnhofsgebäude …“. Einnahmen: je Bahnhof und angeschlossener Strecke 0,4 €/s (24 €/min) × Zustandsfaktor, bei Störung halbiert (`bfRate`); Strecken zwischen Bahnhöfen bekommen wie alle anderen Fremdzüge, eigene Züge, Störungen und Inspektionen.
- **Datenmodell:** `S.bf = [{ id, g, x, y }]`, `S.bfNext`, `S.bfSumme`; Streckenenden `L.a/L.b` = Stadt-Index 0..99 oder **1000 + Bahnhof-ID** (`knoten(i)` liefert Name/Position). 3D: Bahnsteig + Schild (`syncBahnhoefe`), Gebäude Kenney `kenney-stadt/building-b` über `TycoonDeko`.
- **Backend:** Spielstand-Schema erlaubt Streckenenden bis 99.999 (vorher 99 → Speichern mit Bahnhof-Strecken würde sonst abgelehnt!), ebenso `POST /tycoon/verbindung`; `/tycoon/welt` ignoriert Bahnhof-Enden bei Spielerzahl je Stadt und Clan-Strecken. **Backend muss vor dem Frontend deployt werden.**
- Lokal getestet (ng serve + Patchright, simuliertes Backend): Gebiet → Bahnhof bauen → Hinweis bei einem Bahnhof → zweiter Bahnhof → Strecke Bf ⇄ Bf gebaut, Einnahmen laufen, Speichern mit `bf`; Sachsen-Übersicht, Kauf aus der Liste, große Ansicht; 3D ohne Fehler. `tsc` Frontend/Backend ok. **Am 2026-10-26 deployt (erst Backend, dann Frontend, nach Tims Freigabe). Nichts committet.** Komponenten-CSS-Budget in `angular.json` von 10 auf 16 kB angehoben (Tycoon-SCSS 10,9 kB).

---

### 2026-10-24 — Tycoon: Landkreise als Gebiete in ganz Deutschland, Strecken zeichnen

- **Gebiete statt Stadtbezirke** (Tims Wunsch): ganz Deutschland ist in die 400 Landkreise/kreisfreien Städte aufgeteilt, Berlin und Hamburg in ihre Bezirke (OSM, wie bisher), Nachbarländer im Kartenausschnitt in NUTS-3-Regionen – zusammen 636 kaufbare Gebiete. Bundesland-Grenzen kräftiger und beschriftet, Staatsgrenzen am kräftigsten. Quelle: Eurostat GISCO NUTS 2024 1:1 Mio. als TopoJSON (`tools/tycoon-karte/erzeuge-gebiete.cjs <NUTS_RG_01M_2024_4326_LEVL_3.json>` → `tycoon-gebiete-daten.ts`, ~320 KB). Gemeinsame Grenzbögen werden einmal vereinfacht → keine Lücken zwischen Nachbarn; je Bogen Grenzart (Kreis/Land/Staat). **Lizenz: „© EuroGeographics bezüglich der Verwaltungsgrenzen“, nur nicht-kommerziell + Quellenangabe** (steht im Spiel-Panel). Deutschland-Umriss der Karte kommt jetzt aus denselben Daten. `tycoon-bezirke-daten.ts` auf Berlin/Hamburg gekürzt (`hole-bezirke.cjs` schreibt nur noch diese, `BEHALTEN`).
- **Laufzeit `tycoon-gebiete.ts`:** Dekodieren, Raster-Index (20er Zellen, 20 000 Abfragen ≈ 20 ms), `gebietAn`, `gebietVonStadt`, `stelleErlaubt` (Toleranz 1,2 Einheiten am Rand erlaubter Gebiete gleicht Lücken OSM↔NUTS aus), Preis nach Fläche (100 + 0,2·km², max. 900, Städte mind. 250, mit Spielstadt +50 %), `zeichneGebiete` für 2D und 3D. Besitz-ID = NUTS-ID zur Basis 36 (Bezirke: OSM-ID). Server-Zeile `tycoon_bezirke` mit `stadt = 100` (`GEBIET_STADT`).
- **Strecke zeichnen:** Stadt anklicken → „🛤 Strecke von hier zeichnen“. Die Strecke folgt dem Zeiger (Maus ohne Taste; Handy: Finger ziehen, zwei Finger = Karte verschieben/zoomen; Klick/Tippen setzt Punkt), geht nur über eigene Gebiete bzw. die aktiver Clan-Mitglieder (7 Tage), bleibt sonst an der Grenze stehen (Rest rot, Panel nennt das versperrende Gebiet mit Kauf-/Übernahme-Knopf). Zurückfahren über die eigene Linie kürzt sie, „↶ Stück zurück“, Esc = Abbrechen. An einer erlaubten Zielstadt (grün markiert) rastet sie ein → Stadt antippen oder „Bauen“. Kosten = Länge × 5 € (Umwege kosten mehr). Gespeichert werden ausgedünnte Kontrollpunkte `L.p`; die Linie wird aufgefüllt (≤ 4 Einheiten) und zweimal Chaikin-geglättet. Alte Strecken ohne `p` behalten ihre Kurve und bleiben bestehen.
- **Gebiete im Spiel:** Karte anklicken = Gebiet wählen (Panel: Art, Bundesland, Fläche, Besitzer, Kaufen / Übernehmen 3×). Einnahmen je eigenem Gebiet (Grundpreis × 0,0015 €/s), wenn eine eigene Strecke hindurchführt (≥ 2 Einheiten, Endstädte immer) oder eine Clan-Strecke dort endet; Störung auf einer Strecke hindurch halbiert, +25 % wenn die eigene Strecke auch über Clan-Gebiete führt. Bau-Erlaubnis einer Stadt = ihr Gebiet gehört dir/aktivem Clan-Mitglied. 2D: Gebietsebene vorgerendert (neu bei Besitzänderung), Hover-/Auswahlrand. 3D: Gebiete auf die Bodentextur gezeichnet (Kopie der Grundkarte + Gebiete, neu bei Besitz/Auswahl), Zeichnung als Schlauch über dem Gelände, freie Kamera wird beim Zeichnen gesperrt. Alte Bezirksflächen/-sektoren entfernt.
- **Backend:** `POST /tycoon/bezirke` nimmt nur noch `stadt = 100`; `POST /tycoon/verbindung` bekommt `gebiete` (Gebiete der Endstädte) für die Clan-XP. **Migration beim Start: alte Stadtbezirke (`stadt < 100`) werden einmalig als Gutschrift erstattet und gelöscht.**
- Lokal getestet (ng serve + Patchright, simuliertes Backend): 2D und 3D, Desktop und Handy (Touch per CDP), Umweg um fremdes Gebiet, Bau, Speichern mit `p`, Kauf. `tsc` Frontend/Backend und `ng build` ok. **Am 2026-10-24 deployt (Backend + Frontend, nach Tims Freigabe), Migration lief fehlerfrei. Nichts committet.**

---

### 2026-10-21 — Tycoon: echte Stadtbezirke, Clan-Bauregel, Werkstatt, Kohle/Oberleitung, Europa mit Relief

- **Echte Stadtbezirke** (OpenStreetMap, ODbL – Namensnennung unter dem Bezirksplan; die erzeugte Datei `tycoon-bezirke-daten.ts` steht unter ODbL): Abruf per Overpass `tools/tycoon-karte/hole-bezirke.cjs <cache>` (Städte über Wikidata-ID, Ersatzsuche über örtlichen Namen; gröbste admin_level-Ebene mit 3–30 Bezirken; Ringe zusammensetzen + Douglas-Peucker – **geschlossene Ringe am entferntesten Punkt teilen**, sonst bleibt nichts übrig; `NUR_CACHE=1` = nur aus dem Cache erzeugen). Overpass war stark überlastet (alle öffentlichen Instanzen 502/504) → Lauf dauert Stunden. Stadt-Panel zeigt den Bezirksplan als SVG (antippen = auswählen), 3D: Bezirksumrisse als Bodentextur je Stadt, 2D: echte Flächen. Grundpreis nach Fläche. **Besitz wird jetzt mit der festen OSM-Relations-ID gespeichert** (Ersatzbezirke 0..5), Backend erlaubt `bezirk` bis 2·10⁹.
- **Bau-Regel (Tim):** Strecke nur, wenn in beiden Städten du selbst einen Bezirk hast oder ein Clan-Mitglied mit Bezirk dort, das in den letzten 7 Tagen gespielt hat (`aktiv` aus `tycoon_saves.updated_at`). Die Ausnahme „schon angeschlossen“ entfällt. Boni (Tims Wahl): Clan-Verbindung (Strecke eigener/Mitglieds-Strecken zwischen zwei Städten, in denen der Clan arbeitet) → Bezirke dort +25 %; beim Bau +20 XP für aktive Clan-Mitglieder in den beiden Städten (`POST /tycoon/verbindung`, Gutschrift mit neuer Spalte `xp`). Strecken von Clan-Mitgliedern zählen als Anschluss für Bezirkseinnahmen (`clanStrecken` in `/tycoon/welt`).
- **Werkstatt je Zug:** eigene Lackierung (`ZUG_FARBEN`, 400–600 €) und Upgrades (`ZUG_UPGRADES`: Komfort +15 % Miete, Drehgestelle −30 % Verschleiß, Zusatzwagen +1 Wagen/+20 %, Leistung +10 % km/h, WLAN +10 %; Preis = Faktor × Zugpreis). Zugang über „🔧 Werkstatt“ beim Zug und Shop-Reiter „Deine Züge“. Kaufdialog mit Farbwahl; 3D-Vorschau zeigt Farbe und Zusatzwagen (`Engine3D.zeigeZug(..., farbe)`).
- **Oberleitung als eigener Bau** je Strecke (`L.ol`, Länge × 4 €, ab Level 2); E-Züge brauchen sie, Streckenklassen elektrifizieren nicht mehr automatisch (alte Strecken mit Klasse ≥ 1 behalten ihre Oberleitung). **Kohlelager** je Stadt (2.500 €, `S.lager`): Dampfloks ohne Lager in einer Endstadt → Kohlemangel (60 % Einnahmen, 80 % Tempo). 3D: Lagerhalle bzw. Bahnstrom-Unterwerk an der Stadt.
- **Neue Modelle:** Kenney City Kit Industrial (CC0) → `assets/modelle/kenney-industrie/` (Lager, Unterwerk, Windräder im Norden, Solarfelder, Kühltürme Dortmund/Leipzig, Tanklager Hamburg, Wassertürme).
- **Europa + Höhenrelief:** Natural-Earth-Länder für ganz Europa (`EUROPA` in `tycoon-karte-daten.ts`, vereinfacht), Ländernamen europaweit. Höhen aus AWS Terrain Tiles (SRTM, GMTED2010, ETOPO1, EU-DEM; Zoom 5, 42 Kacheln) → `tools/tycoon-karte/erzeuge-hoehen.py` → `assets/tycoon/hoehen.png` (691 × 851, 8 Bit, Wurzel-skaliert bis 4.800 m) + `tycoon-hoehen-meta.ts`. `tycoon-hoehen.ts`: Laden, `hoeheWelt/hoehe3D` (bilinear), eingefärbtes Relief mit Schummerung. 3D: zwei Geländenetze (Spielgebiet fein, Europa grob und im Spielgebiet abgesenkt), 0,00088 Einheiten/m (~8-fach überhöht); Städte, Gleise (Schotter jetzt als Band), Züge, Deko stehen auf dem Gelände; Antippen schneidet iterativ mit dem Gelände. **Lehre:** falsche Dreiecks-Reihenfolge → Normalen nach unten → Gelände dunkel. 2D-Karte wird einmal vorgerendert (spart Rechenzeit je Bild). Kamera kann bis Europa herauszoomen.
- Lokal getestet. Noch nicht deployt (Backend + Frontend). Nichts committet.

---

### 2026-10-20 (Nacht) — Tycoon: Bezirke, Clans, Stadt-Lichter, Arbeiten, keine Verluste mehr

- **Wirtschaft ohne Verluste** (Tims Wunsch): keine laufenden Kosten mehr (Streckenunterhalt und Zugwartung entfernt). Zustand der Strecke senkt nur die Einnahmen (`condFaktor`: 100 % Zustand = voll, 0 % = 40 %, mit Werkstatt 70 %); „Entgangen“ wird je Strecke gezählt (`L.verlust`). Fehlversuch bei Störungen kostet nichts mehr, Störung bleibt bestehen. Fremdfirma nur, wenn das Geld reicht. Alte Spielstände mit negativem Guthaben starten bei 0 €. Ausrüstung „Werkstatt“ wirkt jetzt auf den Wartungsstau.
- **Mehr Arbeiten:** 6 Störungsarten (Gleislagefehler → Nivellierlatte; Schienenfehler, Schwellenschaden, verschmutzte Bettung, Spurweitenfehler, lockere Kleineisen → Fachfragen aus `assets/themenquiz/<thema>.json`, Anzahl/Mindestzahl je Schwierigkeit). Neue freiwillige Arbeit **Inspektion** je Strecke (3 Fachfragen aus 9 Themen, 2 richtig → +30 % Zustand, Bonus = Länge × 2, +10 XP; Sperrzeit 120 s bzw. 30 s nach Fehlversuch). Menü „🛠 Arbeiten“ im HUD listet Störungen und Inspektionen. Bildbezogene Fragen („Bild/Abbildung/Foto“) werden ausgefiltert, weil das Spiel keine Bilder zeigt. Antworten zeigen Erklärung + Quelle.
- **Bezirke (gemeinsame Karte, Backend):** je Stadt 4 Bezirke (Großstädte 6; Grundpreis 600 bzw. 1.000 €; `bezirkeVon()` in `tycoon-karte.ts`). Kaufen über das neue **Stadt-Panel** (Stadt anklicken). Fremde Bezirke übernehmen = 3 × Grundpreis, der alte Besitzer bekommt den Grundpreis als Gutschrift (wird beim nächsten Laden automatisch gutgeschrieben); frisch gekaufte Bezirke 2 h geschützt; Clan-Bezirke nicht übernehmbar. **Strecken bauen nur noch, wenn man in beiden Städten einen eigenen oder Clan-Bezirk hat** (oder die Stadt schon angeschlossen ist; ohne Serververbindung keine Sperre). Bezirke bringen laufend Geld (Grundpreis × 0,0015 €/s) nur in angeschlossenen Städten; eine Störung an einer Strecke der Stadt halbiert das. 3D: farbige Sektoren um die Stadt (Clanfarbe bzw. feste Spielerfarbe aus der Konto-ID, `spielerFarbe()`), 2D: farbige Tortenstücke.
- **Stadt-Lichter:** über jeder Stadt kreisen Lichtkugeln, eine je anderem Spieler mit Strecke dorthin (max. 6); gelb = in den letzten 15 Min. aktiv (gespeichert), grau = sonst.
- **Clans:** Reiter „🛡 Clans“: gründen (Name, Kürzel 2–4, Farbe aus 10), beitreten, austreten (leerer Clan wird aufgelöst). Clan-Kürzel in der Rangliste, neue Ranglisten-Kategorie „Bezirke“.
- **Backend:** neue Tabellen `tycoon_bezirke`, `tycoon_gutschriften`, `tycoon_clans`, `tycoon_clan_mitglieder` (Startup-Migration); Endpunkte `GET /tycoon/welt`, `POST /tycoon/bezirke` (Transaktion mit `FOR UPDATE`), `POST /tycoon/gutschriften/abholen`, `GET/POST /tycoon/clans`, `POST /tycoon/clans/:id/beitreten`, `POST /tycoon/clans/austreten`; Spiel zurücksetzen gibt die Bezirke frei. SQL vorab im Wegwerf-Container `postgres:16` auf dem Server getestet.
- Lokal getestet (simulierte API). **Noch nicht deployt** (zusammen mit Duellen + Shop-3D: Backend + Frontend). Nichts committet.

---

### 2026-10-20 (spät) — Tycoon-Shop: 3D-Ansicht jedes Zuges

- Shop-Reiter „Züge“ hat oben einen 3D-Betrachter mit dem kompletten Zug (Lok + Wagen + ggf. umgedrehter Endkopf), dreht sich langsam, mit Maus/Finger drehbar. Jede Zeile hat 👁; Umschalten lädt nur den Betrachter neu (gleiche WebGL-Engine wird weiterverwendet, kein neues Canvas je Zug — wichtig fürs Handy). Gewählter Zug ist markiert, Name + km/h stehen unter dem Bild.
- Kaufdialog und „3D ansehen“ zeigen jetzt ebenfalls den ganzen Zug statt nur der Lok.
- Technik: `Engine3D.zeigeZug(dateien, letztesUmgedreht)` (bricht einen noch ladenden älteren Auftrag ab), `zugDateien(typ)` in `tycoon-3d.ts`.
- Lokal getestet. Noch nicht deployt (zusammen mit den Duellen von heute Abend: Backend + Frontend). Nichts committet.

---

### 2026-10-20 (abends) — Tycoon: Duelle, Rangliste mit Kategorien, Lackierungen, Ausrüstung

- **Backend** (`backend/src/routes/tycoon.ts`, neue Tabelle `tycoon_duelle` in `index.ts` → Startup-Migration): Rangliste liefert zusätzlich `xp`, `maxCls` (höchste Streckenklasse aus dem JSON-Spielstand) und `siege`, sortiert nach Erfahrung, max. 100 Einträge. Duell-Endpunkte: `POST /tycoon/duelle` (Gegner + 1 oder 24 Std.; max. 5 offene/laufende, je Paar nur eins), `GET /tycoon/duelle` (wertet abgelaufene aus), `POST …/:id/annehmen` (merkt Startwerte), `…/ablehnen` (auch Zurückziehen), `…/abholen` (Belohnung einmal je Spieler). Messwert = Summe aller Einnahmen (inF + inO aller Strecken) im gespeicherten Stand; Belohnung Sieg 3 🏆 + 100 XP, Remis 2 + 50, Niederlage 1 + 20. Nicht manipulationssicher (Client rechnet), wie der Rest des Tycoon. SQL vorab in einem Wegwerf-Container `postgres:16` auf dem Server getestet (danach gelöscht).
- **Frontend:** Reiter „⚔ Duelle“ (Annehmen/Ablehnen/Zurückziehen, laufender Zuwachs beider Seiten, Restzeit, Belohnung abholen → `handle.belohnung()` schreibt Pokale + XP in den Spielstand). Rangliste mit Kategorien Level/Guthaben/Strecken/Duell-Siege und Knöpfen „⚔ 1 Std.“/„⚔ 24 Std.“. Vor Herausfordern/Annehmen wird der Spielstand sofort gespeichert.
- **Shop** neue Reiter: „Ausrüstung“ (`AUSRUESTUNG` in `tycoon-zuege.ts`: Stopfmaschine −25 % Verschleiß, Schienenschleifzug −30 % Störungshäufigkeit, Werkstatt −20 % Wartung, Gleismesszug +50 % Störungsbonus, Fahrgastinformation +10 % Miete, Umbauzug −20 % Ausbaukosten, Goldene Schaufel für 12 🏆) und „Lackierungen“ (`SKINS`: 6 für Geld ab Level, Chrom 8 🏆, Champion-Violett 20 🏆). Lackierung färbt alle eigenen Züge (3D: Materialkopien je Zug, Farbe × Textur; 2D: Zugfarbe). HUD zeigt „⭐ Level · 🏆 Pokale“.
- **Bugfix (bestand schon vorher):** Geldbeträge in Rangliste/„Netz von …“ waren leer, weil die Angular-Locale `de` nicht registriert ist (`number:…:'de'` gibt nichts aus) → eigene Methode `eur()`.
- Lokal getestet mit simulierter API (Rangliste, Duelle, Belohnung, Lackierung, Ausrüstung). Headless-Screenshots brauchen bei vielen 3D-Objekten länger (Software-GL ~5 fps) → Screenshot-Timeout im Testskript auf 120 s. Nichts committet.

---

### 2026-10-20 — Tycoon: Level-System, Shop, 12 Züge, Streckenklassen bis 300 km/h

- **Neue Datei `tycoon/tycoon-zuege.ts`** (von Engine und 3D gemeinsam genutzt): `ZUEGE` (12 Typen, Index = gespeicherter Zug-Typ, nur hinten anhängen), `KLASSEN` (5 Streckenklassen), `LEVEL_XP`/`levelAus`.
  - Züge: Rangierlok 70 km/h (L1), Dampflok 80 (L1), Diesel-Güterzug 120 (L1), Dampf-Personenzug 100 (L2), Regionalbahn 140 (L2), S-Bahn 160 ⚡ (L3), Regional-Express Doppelstock 160 ⚡ (L3), Schwerer Güterzug 120 ⚡ (L4, mehr Verschleiß), Intercity 200 ⚡ (L5), ICE 250 ⚡ (L6), ICE 300 ⚡ (L8), Hochgeschwindigkeitszug lang 300 ⚡ (L9). Alte Typen 0–3 behalten ihren Index (E-Lok heißt jetzt S-Bahn-Triebzug, ICE kostet neu 18.000 €).
  - Klassen: Nebenbahn 100 km/h ohne Oberleitung → Hauptbahn 160 (elektrifiziert, L2) → Ausbaustrecke 200 (L4) → Schnellfahrstrecke 250 (L6) → Hochgeschwindigkeitsstrecke 300 (L8). Klasse wirkt auf Bau-/Ausbaukosten, Unterhalt, Trassenentgelt der Fremdzüge und Verschleiß. Ausbau immer eine Stufe, Kosten = Länge × 5 × Differenz der Baufaktoren.
- **Spielmechanik:** Geschwindigkeit = min(Zug, Strecke) (120 km/h = bisherige Grundgeschwindigkeit), Fremdzüge max. 110 km/h. E-Züge nur auf elektrifizierten Strecken. Neue Strecken starten als Nebenbahn; **alte Strecken gelten beim Laden als Hauptbahn** (damit gekaufte E-Loks/ICE weiterfahren). Alte ICE fahren auf Hauptbahnen jetzt max. 160 statt ~190.
- **Level/Erfahrung:** Fahrt eigener Zug +1, Zugkauf +5, Strecke +15, Ausbau +10 × neue Klasse, Störung selbst +20/+30/…, Fremdfirma/Fehlversuch +5. Level 1–10 (Schwellen 0/50/150/300/500/800/1200/1700/2300/3000). Level-up-Toast nennt die Freischaltungen. Alte Spielstände: Erfahrung wird aus Strecken, behobenen Störungen und Fahrten geschätzt.
- **Shop** (🛒 im HUD und „Zug kaufen …“ im Strecken-Panel): Reiter „Züge“ (Strecke wählen, alle Züge mit Level-Sperre/„braucht Oberleitung“, Kauf öffnet den 3D-Kaufdialog mit „Zurück zum Shop“) und „Strecken ausbauen“ (Klassen-Übersicht + Ausbau-Knöpfe). Panel zeigt Klasse, km/h je Zug, Level-Balken.
- **3D:** Triebzüge aus Kenney-Teilen (-a Triebkopf, -b/-c Mittelwagen, Endkopf gedreht); 16 weitere Kenney-GLB (CC0) in `assets/modelle/kenney/` + im Katalog `/modelle`. Elektrifizierte Strecken mit Oberleitungsmasten (Thin Instances) und Fahrdraht, ab Ausbaustrecke Betonschwellen; ausgebaute Strecken werden neu erzeugt.
- Balancing ist grob geschätzt (Einnahmen pro Zeit ≈ Miete × km/h; Kaufpreise so gewählt, dass schnelle Züge etwas rentabler sind, aber teure Streckenausbauten brauchen). Lokal getestet. Nichts committet.

---

### 2026-10-20 — Tycoon: Nachbarländer, 26 neue Städte, Karte verschieben

- **Kartenausschnitt erweitert** (Generator neu ausgeführt): lon 3,6–17,8 / lat 46,7–56,2, Karte 1063 × 1133, alle Länder im Ausschnitt aus Natural Earth (Deutschland heller + dickere Grenze), Ländernamen auf der Karte (`LAENDER_NAMEN` in `tycoon-karte.ts`), `aufLand()` für die Deko.
- **Städte 12 → 38** (nur hinten angehängt, Indizes alter Spielstände bleiben gültig): 13 deutsche (Bremen, Kiel, Magdeburg, Erfurt, Kassel, Münster, Mannheim, Karlsruhe, Freiburg, Augsburg, Regensburg, Würzburg, Saarbrücken) + 13 im Ausland (Kopenhagen, Amsterdam, Brüssel, Luxemburg, Straßburg, Zürich, Innsbruck, Salzburg, Wien, Prag, Breslau, Posen, Stettin; Feld `land`). Alte Spielstände: `vis` wird auf die neue Länge gebracht, und beim ersten Laden werden einmalig die 2 nächsten Nachbarn jedes Streckenendpunkts aufgedeckt.
- **Starre Ansicht beweglich:** Ziehen = Karte verschieben (Bodenpunkt bleibt unter dem Finger), Mausrad / zwei Finger = zoomen, Blickwinkel bleibt fest; Tippen weiterhin = Spielklick (unter 8 px Bewegung). Kameraziel auf die Karte begrenzt.
- Deko: Häuserringe kleiner (Nachbarstädte teils nur ~5 Einheiten auseinander), Abstandsprüfung über alle Städte; mehr Wälder (ganze Karte, nur auf Land); Großstädte zusätzlich Amsterdam, Brüssel, Kopenhagen, Wien, Prag, Zürich.
- **Fallstrick:** Ein verwaister `ng serve` (TaskStop beendet den Kind-Node-Prozess nicht) lieferte nach einem Typfehler still den letzten guten Stand aus → Test sah „nichts geändert“. Dev-Server per Port 4300 / Kommandozeile `ng.js serve` gezielt beenden und Build-Log auf Fehler prüfen.
- Lokal getestet (Desktop, Handy, 2D). Nichts committet.

---

### 2026-10-19 (Nacht) — Tycoon: Deutschlandkarte, echte Gleise, starre Kamera

- **Karte:** Deutschland-Umriss + Nachbarländer aus Natural Earth 1:50m (Public Domain), erzeugt von `tools/tycoon-karte/erzeuge-karte.cjs` → `tycoon/tycoon-karte-daten.ts` (ca. 31 KB). `tycoon/tycoon-karte.ts`: Projektion (lon0 5,6 / lat0 55,25 / 115 Einheiten je Breitengrad, Längengrade × cos 51,2°), Kartengröße 732 × 977, die 12 Städte an echten Koordinaten (Reihenfolge unverändert — Spielstände speichern Stadt-Indizes, alte Strecken werden automatisch neu verlegt), `inDeutschland()`, `zeichneKarte()` (2D-Karte und 3D-Bodentextur). 1 Einheit ≈ 0,97 km (Panel-Anzeige angepasst). Streckenkurven etwas flacher (±18 % statt ±28 %), damit sie nicht über die Grenze ausscheren.
- **Gleise:** statt farbiger Röhre jetzt Schotterbett + Holzschwellen (alle Strecken zusammen als Thin Instances eines Quaders, Abstand 0,42) + zwei Schienen. Gewählte Strecke: Schienen leuchten orange. Schotterfarbe zeigt weiter den Zustand.
- **Starre Ansicht (Standard):** Kamera fest, richtet sich automatisch neu aus, wenn neue Städte aufgedeckt werden. Knopf „Kamera frei“ schaltet Drehen/Zoomen frei (localStorage `tycoon-kamera-frei`).
- Bäume/Häuser nur noch innerhalb Deutschlands (mehr Wälder: 45 Gruppen + 160 Einzelbäume).
- **Bugfix:** 3D-Klicks nutzten die 2D-Trefferzone × 2,5 — bei der neuen (kleiner skalierten) Hochformat-Karte wurde die Zone riesig und traf falsche Strecken/Störungen. Jetzt feste Radien für 3D-Klicks (Strecke 16, Störung 22 Weltkoordinaten).
- Lokal getestet (Desktop + Handy, Strecke antippen, Kauf, 2D-Ansicht). Nichts committet.

---

### 2026-10-19 (spät) — Tycoon-Landschaft: Bäume, Häuser, Hochhäuser

- Neue CC0-Modelle (Kenney, `License.txt` liegt je Ordner bei, zusammen ca. 2,4 MB): `src/assets/modelle/kenney-natur/` (7 Bäume, 2 Büsche, 2 Felsen aus dem Nature Kit), `kenney-vorort/` (Häuser `building-type-a..h`, City Kit Suburban), `kenney-stadt/` (`building-a..h` + 2 Hochhäuser, City Kit Commercial). Eigene Ordner, weil beide City-Kits eine `Textures/colormap.png` mit gleichem Namen haben. Die grauen `low-detail-building-*` wurden verworfen (untexturiert, wirkten wie Betonklötze).
- Neue Datei `tycoon/tycoon-deko.ts`: feste (geseedete) Verteilung — ca. 30 Wälder + Einzelbäume, Büsche/Felsen, je Stadt 9 (Großstadt 14) Gebäude; Großstädte (Berlin, Hamburg, München, Köln, Frankfurt) mit Hochhäusern. Häuser erscheinen erst, wenn die Stadt aufgedeckt ist; alles, was einer gebauten Strecke im Weg steht, wird ausgeblendet. Technik: jedes Modell zu einem Mesh verschmolzen + Thin Instances (wenige Draw Calls, wichtig fürs Handy). Höhe je Gebäudetyp gedeckelt, damit Namensschilder (jetzt auf Höhe 5) frei bleiben; Stadtsockel ist jetzt ein flacher Platz.
- Lehre: `ng build` stürzte mit „cannot allocate memory“ ab, solange Gwen (6,5 GB) in LM Studio geladen war → Modell vor Builds entladen.
- Lokal getestet (Screenshots), Produktions-Build ok. Noch nicht deployt (Stand dieses Eintrags), nichts committet. Offen: 3D-Modelle/Kenney-Credits auf `/bildnachweise` bzw. `/rechte` (CC0 verlangt es nicht, wäre aber fair).

---

### 2026-10-19 (abends) — Tycoon in 3D, alte Kategorie-Ansicht entfernt

- **Alte Kategorie-Ansicht weg:** 7 Seiten (Tycoon, Schienenraten, Schienenmesser, Quizduell, Nivellieren, Volumen, Prozentrechnung) verlinkten im Header noch auf `/kategorie/spiele|rechentrainer` (altes Overlay). Jetzt „Zur Uebersicht“ → `/dashboard` wie alle anderen; Route `kategorie/:id` leitet auf `/dashboard` um. Modul `src/app/modules/kategorie/` ist damit ungenutzt (noch nicht gelöscht).
- **Tycoon 3D:** neue Datei `tycoon/tycoon-3d.ts` (Babylon): Gelände, Städte mit Namensschildern, Strecken (Schotter + Linienfarbe, Zustand färbt den Schotter), Störungskugeln, alle Züge als Kenney-Modelle (Dampflok+Kohle/Holz, Diesel+Container, E-Triebzug, ICE mit Triebkopf an beiden Enden; Fremdzüge = Diesel B + Güterwagen). Liest pro Bild den Zustand über `handle.welt()`, Klicks gehen über `handle.klickWelt()` in dieselbe Spiel-Logik (Trefferzone ×2,5). Umschalter „3D-Ansicht“ in der Leiste (Standard an, Wahl in localStorage `tycoon-ansicht3d`); Kamera richtet sich automatisch auf das Netz aus (Panel rechts bzw. unten berücksichtigt).
- **Kaufdialog:** „… kaufen“ öffnet jetzt einen Dialog mit drehender 3D-Lok (Engine3D-Viewer), Tempo/Miete/Wartung und „Jetzt kaufen“. Eigene Züge haben „3D ansehen“ (geht auch im Ansehen-Modus fremder Netze).
- **Gwen/Cline:** CLI war deinstalliert → `npm install -g cline` neu. Gwen setzte den Kaufdialog-Auftrag (`tools/cline-cli/_auftrag-tycoon-kaufdialog.txt`) nur teilweise um und baute `renderModal` eigenmächtig um → Build-Fehler (vom Wrapper erkannt); Claude hat die Spezifikation dann per Skript angewendet. Fallstricke: Babylon `POINTERTAP` löste nicht aus (eigene Tipp-Erkennung), `dispose(false, true)` auf einer Modell-Instanz löscht die **geteilte** Textur aller Züge (→ weiße Züge).
- Getestet lokal (`ng serve` + Patchright mit simuliertem Backend, Desktop 1280 px und Handy 390 px). **Nicht deployt** — der Produktions-Upload wurde vom Auto-Mode blockiert; Tim muss ihn freigeben oder selbst ausführen. Nichts committet.

---

### 2026-10-19 — Bahnspiel-3D-Assets, Handy-Startseite, 3D-Engine, Quiz-Bilder, Tycoon-Loks

Neuer Vault-Ordner [[20-Bahnspiel-3D-Assets/00-Index]] (Recherche zu 3D-Assets, Struktur wie Ordner 19; Pipeline `tools/bahnspiel-assets/`). Gwen-Lauf scheiterte nach ca. 4 Minuten (3 Schnellfehlschläge, Modell war nicht geladen) — es gibt **keine** Gwen-Rohfunde, alles Geprüfte stammt von Claude: [[20-Bahnspiel-3D-Assets/Verzeichnis-verifiziert]]. Tim hat auf der neuen Review-Seite `/bahnspiel-assets` (Daten `src/assets/bahnspiel-assets/assets.json`, Auswahl nur in localStorage, Export als JSON) entschieden: [[20-Bahnspiel-3D-Assets/Entscheidungen-Tim]].

- **Quiz:** Thema „Schienen“ von 19 auf 24 Fragen (`schiene-f1`..`f5`: Riffeln, Head Checks, Squat + 2 Textfragen). Drei Bilder lokal unter `src/assets/bilder/schienenfehler-*`, Keys `q-schiene-riffeln|head-checks|squat` in `bildnachweise.json` (Squat/Head Checks Public Domain US-DOT, Riffeln CC BY-SA 4.0 Janhajk). Quellen der Fragen sind nur die Commons-Dateiseiten — Fachbelege fehlen noch. **Tims Notizen verwechselten Squat/Flachstelle und Head Checks/Riffeln** (siehe Entscheidungen-Tim); im Quiz sind die richtigen Begriffe verwendet.
- **Tycoon:** 4 Lok-Typen (`TRAINS` in `tycoon-engine.ts`: Dampflok 1.200 €, Diesel 2.500 €, E-Lok 4.500 €, ICE 9.000 €; Faktoren auf Tempo/Miete/Unterhalt, ungeprüft ausbalanciert). Alte Spielstände: Loks ohne `type` = Diesellok.
- **Startseite:** `/dashboard` ist jetzt ein Handy-Homescreen (App-Icons in farbigen Ordnern: Spiele, Rechner, Lernfelder LF10–14 / LF01–09, Wissenstests, „Mehr“ mit Forum (nur eingeloggt), Offline, 3D-Modelle) mit Suche. Header nur noch: online-Anzeige, Design, Konto, Abmelden, Admin-Links (Schlüssel/Fragen/Bilder/Benennen). Fortschrittszähler (Abgeschlossen/In Arbeit/Offen) entfielen. `/apps` leitet auf `/dashboard`. **Lehre:** Ein Getter in der Vorlage, der bei jedem Change-Detection-Lauf neue Objekte liefert (`gruppen`), baute die Seite endlos neu auf und ließ den Tab nach dem Login abstürzen — Ergebnis jetzt gecacht + `trackBy`.
- **Gate/401-Fix:** Server gibt `/assets/*` nur mit Cookie `glw_gate` aus (Caddy, seit 2026-10-02, kein Basic-Auth-Popup mehr). Ein veraltetes im Browser gespeichertes Passwort ergab ein falsches Cookie → alle Assets 401. `syncGateCookie()` prüft jetzt den SHA-256 des gespeicherten Passworts und verwirft den Login (Reload → Login-Maske) bei Abweichung.
- **3D-Engine:** `@babylonjs/core`+`loaders` (v7, Apache-2.0), Hülle `src/app/shared/engine3d/engine3d.ts` (Szene, Kamera, GLB laden, Viewer, Gleis-Diorama mit fahrendem Zug), Katalog `modell-katalog.ts`, Seite `/modelle` (Lazy-Modul, Engine per dynamischem Import). 28 GLB (Kenney Train Kit CC0 + Lok 32kda CC0) unter `src/assets/modelle/`. Wichtig: `engine.disableUniformBuffers = true` (sonst zeichnete Software-GL nichts). Test nur per Headless-Chromium (Software-Rendering), nicht auf echter GPU.
- **Deploy:** alles auf den Server (frontend-dist) hochgeladen, **nichts committet** (Tim pusht per GitHub Desktop).

Offen: Modelle im Tycoon nutzen; Diorama-Optik; Gwen-Lauf zu Ordner 20 neu starten (Modell vorher laden: `tools/gwen-modell-laden.cmd`); Lizenzen der Blender-Addons (Auto Rails, 3DT, Ryan King) ungeprüft; Kenney-Download braucht Referer `https://kenney.nl/assets/train-kit` (sonst 403); Quizquellen der neuen Fragen mit Fachbeleg ergänzen; Tim-Spielidee (Lok kaufen/vermieten, Schwellenabstand als Aufgabe, Regelabstand noch zu belegen).

---

### 2026-10-16 — Gleisbau-Wissensbibliothek (Vault-Ordner 19)

Tim wollte den Vault zu einem Gleisbau-Gedächtnis ausbauen (Fachrecherche, DB-Richtlinien mit Quellen). Neuer Ordner [[19-Gleisbau-Wissensbibliothek/00-Index]]: 33 Themen (A Regelwerke, B Fachthemen), Gwen-Rohfunde mit automatischem URL-Check (ca. 43 % tote Links), von Claude verifiziertes [[19-Gleisbau-Wissensbibliothek/Regelwerk-Verzeichnis]] und [[19-Gleisbau-Wissensbibliothek/Regelwerk-Zugang-verifiziert]]. Zentrale Befunde: technische DB-Ril nur über Regelwerk@DB bestellbar; DGUV 77 (BG BAU) vs. 78 (Bund und Bahn). Tools: tools/wissensbibliothek/ (topics.cjs, generate-topics.cjs, run-recherche.cjs mit Zeitbudget, Modell-Check pro Versuch, URL-Check). Details und Fehlerbilder: [[19-Gleisbau-Wissensbibliothek/Bericht]].

---

# 2026-09-23 — 10 neue Designs zum Umschalten, Signalwerk als neuer Standard

Tim hatte über die Desktop-Claude-App zehn Design-Vorlagen entwerfen lassen
(`design-reference/gleisbau-designvorschau.html`, dazu ein ausführlicher
Auftragsprompt `design-reference/prompt-claude-code-themes.md`) und wollte
sie in die echte App übernehmen: **Signalwerk** als neuer Standard für alle
Besucher, die übrigen 9 (Baustelle, Blaupause, Bahn-Clean, Nachtschicht,
Messing & Stahl, Bahnsteig-Anzeige, Streckennetz, Gleisbildstellwerk, Gelbe
Flotte) frei wählbar unter dem bereits vorhandenen Design-Umschalter
(Dashboard-Kopfzeile "Design"-Button bzw. Profil → Einstellungen → Design).

**Wichtigste Erkenntnis vorab**: Es gab schon ein passendes Fundament — das
Skin-System aus der vorherigen Session (`ThemeService`/`SkinPicker`,
CSS-Custom-Properties `--skin-*` → `--sp-*`/`--font-*`), das App-weit über
35 Dateien hinweg schon konsequent verwendet wurde. Die 10 Designs sind
deshalb als **Erweiterung** dieses bestehenden Systems umgesetzt, nicht als
Neubau: `theme.models.ts` (10 neue `SkinId`s), `theme.service.ts` (volle
Paletten inkl. Radius/Schatten/Schriften 1:1 aus der Referenz übernommen),
`variables.scss`/`konto-theme.scss` (Fonts jetzt ebenfalls über Skin
überschreibbar), neue `src/theme/designs.scss` für kleine globale
Zusatzakzente (Baustelle-Warnstreifen oben, Schriftschnitt-Korrektur für
einschnittige Fonts).

**Zwei echte, vorher unbemerkte Bugs gefunden und mitgefixt** (wären sonst
bei den neuen HELLEN Designs — Baustelle, Bahn-Clean, Streckennetz —
aufgefallen): `--sp-text`/`--sp-text-muted`/`--sp-border`/`--font-*` waren
in `variables.scss` UND zusätzlich unabhängig in 14 Seiten-SCSS-Dateien
sowie in `konto-theme.scss`s Mixin **hartkodiert auf die dunklen
Streckenplan-Werte**, nicht überschreibbar. Ohne den Fix wäre auf einem
hellen Design der Fließtext (heller Text auf hellem Grund) unlesbar
gewesen. Fund kam vor dem Ausliefern per gezieltem Grep, nicht erst beim
visuellen Test — die 14 Dateien enthielten Byte-für-Byte denselben
6-zeiligen Block, per `perl`-Script in einem Rutsch sauber gefixt.

**Schriftschnitt-Detail aus der Referenz übernommen**: VT323 (Bahnsteig),
Share Tech Mono (Gleisbildstellwerk) und Press Start 2P (Gelbe Flotte)
existieren nur in Schriftschnitt 400 — ohne expliziten Override hätte der
Browser sie bei den App-weit hartkodierten `font-weight:700`-Überschriften
"fake-bold" synthetisiert und ihren eigentlichen Terminal-/Pixel-Charakter
verwaschen. Genau wie in der Referenz (die für Bahnsteig deshalb
`font-weight:400` auf Überschriften setzt) per gezieltem, dokumentiertem
`!important`-Override in `designs.scss` behoben.

**Backend mitgezogen**: `user_settings.skin` hatte ein Zod-Enum
(`backend/src/routes/settings.ts`) UND eine Postgres-`CHECK`-Constraint
(`backend/src/index.ts`, `backend/db/init/07_profile_system.sql`) mit der
alten, kürzeren Werteliste — ohne Anpassung hätten eingeloggte Nutzer die
neuen Designs zwar lokal sehen, aber nicht serverseitig speichern können
(Zod/Constraint-Fehler). Beide erweitert, inkl. Migration
(`DROP CONSTRAINT IF EXISTS` + `ADD CONSTRAINT`) für die bereits laufende
Installation.

**Verifiziert per Playwright** (lokaler Dev-Server, `ng serve`, echter
Login durchs Site-Gate): alle 10 Designs + die 6 bestehenden Skins korrekt
im Umschalter, Signalwerk als Standard für neue Besucher (kein gespeicherter
Wert), Farben/Schriften pro Design korrekt aufgelöst (`getComputedStyle`
gegengeprüft), Schriften laden nachweislich nur bei aktivem Theme
(`document.fonts`-Status), kein Flackern beim Neuladen (neues
Anti-FOUC-Bootstrap-Script in `index.html`, direkt nach `commit` geprüft,
noch vor Angular-Bootstrap), Mobile-Breite (390px) geprüft, keine
Konsolenfehler in keinem der getesteten Designs.

**Bewusst NICHT umgesetzt** (Scope-Entscheidung, siehe
`design-reference/prompt-claude-code-themes.md` Abschnitt
"Signatur-Komponenten" für die volle Ambition): die zehn bespoken,
datengekoppelten Signatur-Komponenten aus dem ursprünglichen Auftragsprompt
(z. B. eine neue Split-Flap-Komponente fürs Quiz-Duell, ein
Streckennetz-Lernpfad gekoppelt an echten Fortschritt mit fahrendem Zug,
ein XP-/Level-System für Gelbe Flotte, Fahrstraßen-Animation beim
Seitenwechsel für Gleisbildstellwerk) sowie die eigene `/design-demo`-Route.
Das wäre ein eigenständiges, deutlich größeres Vorhaben (mehrere neue
Komponenten, teils neue Datenmodelle wie ein XP-System, das es aktuell gar
nicht gibt) gewesen als eine reine Farb-/Schrift-/Radius-Umsetzung — bewusst
zurückgestellt, um die App nicht mit unfertigen/riskanten Umbauten zu
belasten. Quiz-Duell und das Login-Gate (`site-gate.component`) behalten
ihr bereits bestehendes, unabhängiges "Steel/Signal"-Farbschema (Absicht aus
einer früheren Session) — sie übernehmen jetzt nur die Schrift des aktiven
Designs, nicht dessen Farben.

**Deployment**: Frontend gebaut und per tar-über-SSH auf den Server
hochgeladen (live). **Backend-Redeploy (Zod/Postgres-Erweiterung) noch
NICHT ausgerollt** — der Auto-Mode-Classifier hat den Upload+Container-
Rebuild-Schritt blockiert (Sicherheitsgrenze für Produktions-Schreibzugriffe
mit Docker-Rebuild), Tim muss diesen einen Schritt selbst freigeben oder
ausführen (Befehl in [[../../server_deployment_michiserver|Server-Deployment-Notiz]]
bzw. Claude-Memory `server_deployment_michiserver.md`). Bis dahin: alle 10
Designs funktionieren für JEDEN Besucher (auch eingeloggt) lokal im Browser
einwandfrei — nur das serverseitige Speichern der Design-Wahl über Profil →
Einstellungen → "Einstellungen speichern" schlägt für die 10 neuen IDs bis
zum Backend-Redeploy still fehl (kein Absturz, nur keine
Sync-Bestätigung).

## 2026-08-26 — HTTP-Basic-Auth durch App-internes Login-Gate ersetzt

Tim konnte von seinem Arbeits-PC aus nicht auf die App zugreifen (der
native Browser-Basic-Auth-Dialog aus dem Firmennetzwerk heraus). Auf seinen
Wunsch wurde der Sitewide-Passwortschutz von der Caddy-Ebene (HTTP Basic
Auth, `deploy/Caddyfile`) in die App selbst verlagert.

**Neu**: `src/app/core/site-gate/` — ein einfaches Login-Formular
(Nutzername/Passwort), das `<ion-app>` umschließt. Bei korrekter Eingabe
(SHA-256-Vergleich gegen einen im Bundle liegenden Hash) wird das Ergebnis
in `localStorage` (`glw-site-auth`) gemerkt, sodass das Formular bei
späteren Besuchen im selben Browser nicht mehr erscheint. Zugangsdaten:
Nutzername `gleisbau`, neues Passwort `Bohle-6100-Schwelle` (Tim
mitgeteilt).

**Bewusster Trade-off**: `basic_auth` wurde komplett aus dem Caddyfile
entfernt — die statischen Dateien (JS/JSON/Assets) sind serverseitig jetzt
ungeschützt, nur noch `robots.txt` (Disallow: /) und ein
`<meta name="robots" content="noindex,nofollow">` verhindern die
Auffindbarkeit über Suchmaschinen. Das ist bewusst ein reines Soft-Gate
("muss ja nicht so sicher sein, soll nur noch nicht öffentlich öffentlich
sein") — wer die direkte Asset-URL kennt, kommt technisch auch ohne Login
an die Rohdaten. Für Tims aktuellen Zweck (Bilder/Inhalte noch nicht final)
ausreichend.

Verifiziert lokal per Playwright (`serve -s` mit SPA-Fallback): Gate
erscheint vor Login, falsches Passwort wird abgelehnt, richtiges Passwort
schaltet frei und übersteht einen Seiten-Reload. Live-Deployment auf
`michiserver` per `docker compose up -d` (Proxy-Container neu erstellt,
Caddy sauber ohne `basic_auth`-Direktive gestartet) — `curl` bestätigt
`200` statt `401` auf `https://app.gleisbau-digital.org/`.

**Offen**: Der Zugriffsfehler vom Arbeits-PC könnte auch ein
Netzwerk-/Firewall-Block gewesen sein (nicht Basic-Auth-spezifisch) — das
lässt sich nur durch einen erneuten Test von dort aus klären.

---

## 2026-08-25 (4) — Backend reaktiviert, App auf echtem Server deployt, Passwort-Gate eingerichtet

Tim wollte Zugriff auf die App von der Arbeit aus, ohne sie öffentlich zu
machen, und "alles was bisher nur für die Probe war" beim Backend fertig
haben. Nach Klärung per Rückfrage (einfaches Sitewide-Passwort statt volles
Konten-System; Server+Domain bereits vorhanden) SSH-Zugang zu Tims eigenem
Heimserver (`michiserver`, 192.168.0.102, Ubuntu, Docker bereits
installiert) erhalten und das Deployment durchgeführt.

**Sicherheitsfix zuerst**: der fest im Code stehende Admin-Zugang
(`admin`/`1234`) wurde entfernt — `ADMIN_EMAIL`/`ADMIN_PASSWORD` sind jetzt
Pflicht-Umgebungsvariablen ohne Default (`backend/src/config.ts`), der
Server startet ohne sie gar nicht erst.

**Deployment-Setup erweitert**: das bisherige `deploy/`-Setup deckte nur
die API ab — neuer `APP_DOMAIN`-Site-Block im Caddyfile serviert jetzt
zusätzlich das gebaute Angular-Frontend (statische Dateien aus
`deploy/frontend-dist/`) mit HTTP-Basic-Auth-Passwortschutz. Kompletter
Stack (Postgres + API + Caddy) läuft jetzt auf `michiserver` unter Docker
Compose, verifiziert per `caddy adapt` (kompilierte Config direkt geprüft,
nicht nur auf Fehlerfreiheit der Logs vertraut).

**Bug unterwegs gefunden und behoben**: ein `$`-Zeichen im generierten
Bcrypt-Passwort-Hash wurde von Docker Compose als Variablenreferenz
fehlinterpretiert und stillschweigend durch einen Leerstring ersetzt (nur
eine unauffällige `"...variable is not set"`-Warnung, kein Fehler) — das
Passwort-Gate hätte mit dem echten Passwort nicht funktioniert. Fix: jedes
`$` in `deploy/.env`-Werten als `$$` escapen, danach per `caddy adapt`
gegengeprüft, dass der kompilierte Hash wirklich stimmt.

**Domain `gleisbau-digital.org` (Cloudflare) — DNS/Portweiterleitung noch
offen**, das ist der letzte Schritt, den nur Tim selbst machen kann
(Router-Zugriff, Cloudflare-Dashboard). Details, Zugangsdaten-Handling und
offene Punkte: [[../07-Offene-Punkte/Offene-Punkte]],
[[../../deploy/README]].

Nebenbei: auf Tims Bitte ("guck mal ob du damit was anfangen kannst")
`https://developers.cloudflare.com/agent-setup/prompt.md` abgerufen und
darüber 13 offizielle Cloudflare-Skills installiert (u. a. `cloudflare`,
`cloudflare-one`, `wrangler`) — für dieses und künftige Cloudflare-Vorhaben
nützlich.

---

## 2026-08-26 (1) — Bilder für Themenquiz-Fragen: 207/667 mit verifiziertem, kommerziell nutzbarem Bild (erste Runde)

Tim wollte spät abends vor dem Schlafengehen: zu möglichst jeder Frage im
Themenquiz ein Bild mit kommerziell nutzbaren Rechten, Quellenverweis und
Lizenznachweis; Fragen ohne passendes Bild explizit auflisten statt leer
lassen; Cline soll den Großteil der Recherche übernehmen.

Neues Architekturmuster: Fragen referenzieren einen `imageKey`, der in
`bildnachweise.json` aufgelöst wird (dasselbe zentrale Register wie für
die Themen-Kachelbilder) — ein Bild kann so mehrere ähnliche Fragen
abdecken, ohne Quelle/Lizenz zu duplizieren, und `/bildnachweise` zeigt
automatisch alles mit an.

24 automatisch generierte Gwen-Rechercheaufträge (einer pro Thema, volle
Fragenliste eingebettet), mit einer nach Kalibrierung entstandenen
mechanischen Regel ("nur Bild, wenn Ergebnistitel mit File: beginnt oder
URL auf Bildformat endet") — Gwen hatte anfangs wiederholt normale
Webseiten als "Bild" ausgegeben und dabei sogar falsche Lizenzen
zugeschrieben. Verifikation über die Wikimedia-Commons-API (Batch-Abfrage
für 130 Kandidaten in 4 statt 130 Anfragen) statt Einzel-WebFetch —
dabei zwei eigene Bugs gefunden und behoben (Lizenz-Regex erkannte "CC
BY-SA" mit Leerzeichen nicht, wodurch fälschlich fast alle als "nicht
kommerziell" markiert wurden; Titel-Abgleich schlug bei Dateinamen mit
Leerzeichen fehl, da URL-dekodierte Namen Unterstriche behalten). Nach
beiden Fixes: alle 129 gültigen Commons-Kandidaten hatten tatsächlich
eine kommerziell nutzbare Lizenz. Zusätzlich 14 inhaltliche Fehltreffer
per Titel-Durchsicht aussortiert (u. a. ein Verkehrsschild "Splitt,
Schotter" statt Gleisschotter, ein Matcha-Tee-Besen statt Weichenbesen,
ein mechanisches Zahnrad "Spur gear" statt Spurweite, ein Nachtzug-
Angebot "European Sleeper" statt Bahnschwelle — alles Wortspiel-
Fehltreffer trotz technisch korrekter Lizenz).

Ergebnis: 76 neue Bildnachweise (jetzt 102 gesamt), 204 Fragen neu
verknüpft (plus 3 aus Runde 19 → 207/667 = 31 % Gesamtabdeckung). 460
Fragen noch ohne Bild, vollständig mit Fragetext gelistet für Tims
eigene Bildproduktion oder eine Fortsetzungsrunde. Details:
[[../14-Gwen-Code-Aufgaben/20-Bilder-fuer-Fragen]],
[[../17-Bilder-fuer-Fragen/00-Fragen-ohne-Bild]].

---

## 2026-08-25 (3) — Trassenplan-Thema ausgeweitet: 23 → 45 Fragen, Schwierigkeitsgrade, eigene Legenden-Grafik (laufend)

Tim wollte das Thema "Trassenplan lesen" groß ausbauen: erst eine
Cline/Gwen-gestützte Massenrecherche nach echten Beispiel-Trassenplänen
mit Erklärungen (Claude prüft nur), dann während einer Abwesenheit
zusätzlich Schwierigkeitsgrade einführen, den Fragenpool erweitern und
nach Möglichkeit (rechtssicher, auch kommerziell nutzbar) Bilder ergänzen.

Fünf Gwen-Batches (25 Suchrichtungen) fanden 77 Kandidaten-Links, davon
72 lebendig (per HTTP-Check geprüft) — dank verschärfter Anti-
Fabrikations-Regeln (Pflicht-Selbsttest zuerst, explizites "keine
gefunden") eine der saubersten Recherchequoten bisher. Bester Fund: das
offizielle **Muster-Legendenheft des Eisenbahn-Bundesamts** (19 Planarten
in Planfeststellungsverfahren, exakte Farbcodes/Linienarten), plus eine
TU-Dresden-Übungsunterlage mit echten Trassierungs-Grenzwerten und ein
Leitfaden auf Basis DB-Ril 800.0110/TSI Infrastruktur.

Daraus direkt umgesetzt: neues optionales Feld `difficulty` (einfach/
mittel/schwer/profi) im Fragenschema mit farbigem Badge in der
Quiz-Oberfläche, alle 23 bestehenden Trassenplan-Fragen eingestuft, 22
neue Fragen mit echten Quellen ergänzt (Fragenpool 23 → 45,
`questionCount` in `topics.json` aktualisiert), neues optionales Feld
`image` fürs Fragenschema plus eine komplett selbst gezeichnete SVG-
Legendengrafik (Bestand/Neubau/Rückbau-Farbcodierung) — keine der
gefundenen echten Pläne hatte eine eindeutig freie, kommerziell
nutzbare Lizenz, daher bewusst kein Bild-Import aus den PDFs.

Details, alle Gwen-Fallstricke dieser Runde und offene Folgeschritte:
[[../14-Gwen-Code-Aufgaben/19-Trassenplan-Erweiterung]],
[[../16-Trassenplan-Ausbau/01-Verifizierte-Quellen]].

---

## 2026-08-25 (2) — Rechte-Recherche zu Quellen-Links und Bildern abgeschlossen, neue Seite `/rechte`

Tim wollte wissen, ob die 645 externen Quellen-Links (Link + eigener
Kurztext) rechtlich unbedenklich sind, und alle Wikimedia-Commons-
Bildlizenzen komplett neu verifiziert haben (nicht nur aus der alten
Recherche übernommen) — explizit als KI-Einschätzung, keine Rechtsberatung.

Alle 258 verlinkten Domains in 7 Kategorien eingeordnet (Wikipedia,
amtliche Gesetzestexte, öffentliche Stellen/BGs, bahnnahe Unternehmen,
kommerzielle Fachlexika, Herstellerseiten, kleine Fachseiten/Foren), die
10 häufigsten einzeln per Impressum/Nutzungsbedingungen geprüft. Ergebnis:
kein einziger Fall mit explizitem Link-/Zitierverbot; reines Verlinken +
eigener Kurztext ist nach EuGH-Rechtsprechung (Svensson/GS Media) und
§ 2/§ 5 UrhG rechtlich unbedenklich. Von 53 `source`-Feldern mit
Anführungszeichen (Verdacht auf Wortlaut-Zitat) waren 18 bereits reine
Titel-/Begriffsnennungen (unproblematisch) und **35 enthielten echten,
zitierten Wortlaut** — diese wurden direkt umgeschrieben auf eigenständige
Kurzformulierungen (Link unverändert).

Alle 25 Wikimedia-Commons-Bildlizenzen einzeln neu gegen die aktuelle
Commons-Dateiseite geprüft: 24 vollständig bestätigt, 1 Korrektur
(`handwerkzeuge`-Bild — Fotograf/Behörde war ungenau als "NARA"
zugeordnet, tatsächlich Jim Pickerell für die EPA; gemeinfreier Status
unverändert korrekt).

Neue Seite `/rechte` (Modul `src/app/rechte/`, gleiches Streckenplan-
Design wie `/bildnachweise` und `/quellenverzeichnis`, dritter
Footer-Link im Dashboard) fasst alles zusammen, inkl. gut sichtbarem
Disclaimer ("Keine Rechtsberatung"). `ng build` grün mit eigenem Chunk,
Playwright-Check ohne Konsolenfehler. Details:
[[../14-Gwen-Code-Aufgaben/18-Rechte-an-Quellen-und-Bildern]].

---

## 2026-08-24 (2) — Themenquiz-Quellenprüfung abgeschlossen: 645/645 Fragen mit Quelle+Link (100 %)

Tim wollte, dass bei jeder Frage in den 24 Themenquiz-/Lernfeld-Quizzen
(645 Fragen) eine Quelle mit direktem Link steht, recherchiert und geprüft
von Gwen, mit einer schlanken Abschluss-Prüfung durch Claude — ausdrücklich
"sehr sauber durchgeführt". Die `source`/`sourceUrl`-Felder und ihr
Rendering existierten bereits im Code (aus einer früheren Runde
vorbereitet), waren aber bei 0/645 Fragen befüllt.

Neuer, selbst-fortsetzender Dispatch-Workflow unter
`tools/themenquiz-quellenpruefung/` (`run-batches.cjs` überspringt
automatisch bereits fertige Batches anhand der App-JSON selbst). Erster
Formatversuch (15 Fragen/Batch, 4 Platzhalter) scheiterte — Gwen driftete
ab Frage 5 auf erfundene generische Antworten statt der echten Fragen.
Nach Verkleinerung auf 5 Fragen/Batch mit 1 einfachem Feld blieb die
Qualität stabil. Über den Verlauf acht verschiedene Parser-/Prozess-Bugs
gefunden und behoben (URLs an Klammern abgeschnitten, doppelte Frage-IDs
überschrieben echte Antworten, BOM-Fallstrick erneut aufgetreten,
doppelt-kodiertes UTF-8, Markdown-Linksyntax leckte in URLs).

**Wichtigster Fund**, erst bei einer Vollprüfung aller 482 eingetragenen
URLs (nicht nur Stichproben) entdeckt: Gwen hat bei mehreren Fragen-Clustern
**erfundene, aber plausibel klingende Domains** als Quelle angegeben,
statt ehrlich "keine gefunden" zu schreiben — z. B. `azmk.de/faq/lfo1/
lfo1_q31.html`, fünfmal in Folge mit zur echten Frage-Nummerierung
passendem Pfad. 45 betroffene Fragen entfernt, `apply-results.cjs` prüft
seither jede neue URL per DNS-Auflösung, bevor sie übernommen wird.
Daneben u. a. mehrere echte 404s, ein 410, mehrere Forenbeiträge und ein
paywalled Link gefunden und entfernt (juraforum.de dagegen per WebFetch
geprüft und trotz Namens als seriöse Rechtsdatenbank bestätigt, behalten).

**Endstand (nach einer zweiten Runde am 2026-08-25): 645/645 Fragen
(100 %) mit echter, verifizierter Quelle**, über alle 24 Themen verteilt.
Build grün, Link-Rendering in der Quiz-Oberfläche per Playwright
bestätigt. Details, komplette Bug-Liste und Fund-Historie:
[[../14-Gwen-Code-Aufgaben/15-Themenquiz-Quellenpruefung]].

---

## 2026-08-25 — Neue Seite "Quellenverzeichnis" + Rechte-Recherche-Auftrag vorbereitet

Tim wollte eine zentrale Seite mit allen Fragen, Antworten und Quellen
für volle Transparenz. Die Quellen-Anzeige direkt im Quiz (per Frage
nach dem Beantworten) existierte bereits aus einer früheren Runde. Neue
Seite `/quellenverzeichnis` gebaut: alle 24 Themen einklappbar, pro Frage
Fragetext/Antwort/Quelle mit Link, Volltextsuche über Fragen/Antworten/
Quellen, Link im Dashboard-Footer neben "Bildnachweise". Details:
[[../14-Gwen-Code-Aufgaben/16-Quellenverzeichnis-Seite]].

Dabei zum zweiten Mal die kaputte `cline`-Installation angetroffen
(`npm install -g cline` behoben) — diesmal am verlässlichen Muster "alle
3 Versuche scheitern in 0 Sekunden" erkannt statt an wechselnden
Fehlermeldungen. Die letzten 9 fehlenden Quellen aus der Vortagesrunde
wurden dabei auch geschlossen (siehe Eintrag oben, jetzt 100 %).

Anschließend wollte Tim eine **Rechte-Recherche** in einer neuen
Chat-Session: prüfen, ob das Verlinken + kurze Begründen mit den 641
externen Quellen-Domains rechtlich unproblematisch ist (oder ob Texte
umgeschrieben werden müssen), plus eine komplette Neu-Prüfung aller
Bildlizenzen (Wikimedia Commons) — Ergebnis soll auf einer neuen Seite
"Rechte an Quellen und Bildern" landen. Auftrag/Prompt dafür vorbereitet
und dokumentiert: [[../14-Gwen-Code-Aufgaben/17-Rechte-Recherche-Auftrag]].
Die Recherche selbst ist noch nicht gestartet — das ist Aufgabe der
nächsten Session.

---

## 2026-08-24 — Alle restlichen Modul-Bilder ergänzt: 14/14 Lernfelder + 4/4 Spiele

Tim wollte, dass ausnahmslos jedes Modul ein Bild hat. Claude hat direkt
weiterrecherchiert (WebSearch/WebFetch, kein erneuter Gwen-Versuch — siehe
Eintrag unten zum siebten Fallstrick) und alle verbleibenden Luecken
geschlossen:

**7 weitere Lernfeld-Fotos** (jedes einzeln ueber die Commons-Dateiseite
verifiziert, Hotlink getestet): LF01 Baustellen einrichten (HafenCity-
Baustelle, Mozzihh), LF02 Bauwerke erschliessen (Baugrube mit Böschung,
Patrick Oberdoerfer), LF05 Holzkonstruktionen (Fachwerk-Abbund, Georg
Hefter), LF06 Beschichten/Bekleiden (Wärmedämmverbundsystem, Handwerker),
LF07 Baugruende erkunden (Rammkernsondierung, Jonas Boerje Lundin), LF10
Gleisanlagen neu bauen (Gleisbau in Probsteierhagen, Siegbert Brey), LF13
Weichen instand halten (Weichenheizung, Fabian Grunder) — alle CC BY-SA
3.0/4.0.

**2 neue Eigen-Grafiken** fuer LF11 (Gleisboegen herstellen und einmessen)
und LF14 (Sonderbauformen), da beide zu abstrakt/unspezifisch fuer ein
passendes Foto sind: `gleisbogen-diagramm.svg` (Bogenradius mit
Mittelpunkt und Winkel) und `sonderbauformen-diagramm.svg`
(Schotteroberbau vs. Feste Fahrbahn + Andreaskreuz). **Damit haben jetzt
alle 14 Lernfelder ein Bild.**

**Spiele-Kacheln nachgezogen**: fiel dabei auf, dass alle 4 Spiele
(Nivellierlatte ablesen, Schienenkopf-Verschleissmesser, Schienen
erkennen, Quiz-Duell) bisher komplett ohne Bild waren. Nivellierlatte
ablesen bekam ein echtes Foto einer Nivellierlatte (Wurzeltee), Schienen
erkennen ein Foto mit vier verschiedenen Schienenprofilen im direkten
Vergleich (Falk2) — fast wörtlich das Spielprinzip. Fuer
Schienenkopf-Verschleissmesser (Nischen-Messgeraet, keine freie
Foto-Quelle auffindbar) und Quiz-Duell (abstraktes App-Feature) je eine
eigene SVG.

**Ergebnis: alle 33 Katalog-Kacheln der App haben jetzt ein Bild** (10
Wissenstests, 14 Lernfelder, 5 Rechentrainer, 4 Spiele). Build gruen,
Playwright bestaetigt alle 11 neuen Bilder rendern korrekt, keine
Konsolenfehler. Details: [[../14-Gwen-Code-Aufgaben/14-Rechentrainer-Umbau]].

---

## 2026-08-23 (2) — Fünf Lernfeld-Bilder recherchiert und eingebaut (LF03/04/08/09/12)

Fortsetzung des Bild-Auftrags aus dem Eintrag unten. Der ueber Gwen
angestossene Recherche-Dispatch ist **gescheitert**: in den ersten beiden
von drei Versuchen missverstand Gwen die Aufgabe komplett (hielt die
Auftragsdatei selbst fuer das Bearbeitungsziel), im dritten Versuch verstand
Gwen die Aufgabe richtig und recherchierte tatsaechlich — bekam aber bei
**jedem** Versuch, eine Wikimedia-Commons-Seite zu laden, HTTP 403 vom
eigenen Fetch-Tool zurueck (ein neues, siebtes Gwen-Fehlerbild, diesmal
strukturell/infrastrukturell statt inhaltlich — siehe [[../00-Start-Hier]]).
Gwen wich deshalb auf Pixabay/Pexels aus, was der vorgegebenen
Commons-Praeferenz widerspricht; der Prozess stuerzte zudem direkt beim
Versuch, die Ergebnisdatei zu schreiben, mit dem bekannten Jinja-Fehler ab
— nichts wurde gespeichert.

Claude hat die erste Bild-Batch daraufhin selbst per WebSearch/WebFetch
recherchiert (Commons ist fuer Claudes Fetch-Zugriff normal erreichbar).
**5 Bilder gefunden, einzeln ueber die echte Commons-Dateiseite verifiziert
(Lizenzbox, Autor, exakte Attribution) und der Hotlink per `curl` auf HTTP
200 getestet**, dann in `katalog.ts` und `bildnachweise.json` eingetragen:

- **LF03 Mauern**: Bricklayer J4.jpg (Jamain, CC BY-SA 3.0)
- **LF04 Stahlbeton**: BGJ Lernfeld 4 – Stahlbeton Waende Rahmenschalung...jpg (Patrick Oberdoerfer, CC BY-SA 4.0)
- **LF08 Erdbau**: Dresden, Fritz-Loeffler-Gymnasium, Baugrube 031.jpg (Bybbisch94 & Christian Gebhardt, CC BY-SA 4.0)
- **LF09 Pflaster**: Paving being laid arp.jpg (Adrian Pingstone/Arpingstone, gemeinfrei)
- **LF12 Weichen**: New point motor.jpg (Phil Sangwell, CC BY 2.0)

Per Playwright bestaetigt: alle 5 Kacheln auf `/kategorie/lernfelder`
zeigen das richtige Bild, Bildnachweise-Seite listet alle 5 Eintraege
korrekt, keine Konsolenfehler, Build gruen. Damit sind 5 von 14
Lernfeldern bebildert. Offen: LF10/LF13 (keine ueberzeugenden Treffer bei
der ersten Suche) sowie LF01/02/05/06/07/11/14 (noch nicht recherchiert).
Details: [[../14-Gwen-Code-Aufgaben/14-Rechentrainer-Umbau]].

---

## 2026-08-23 — Rechentrainer auf Streckenplan umgestellt, Selbstlern-Texte raus, zwei neue Bilder

Der komplette Rechentrainer-Bereich (Nivellieren, Volumen, Prozentrechnung,
Gesamtquiz, Materialrechner) war als letzter Teil der App noch im alten
weiss/hellblauen Ionic-Standarddesign. Jetzt durchgehend Streckenplan-Design
(dunkel, `--sp-*`-Tokens). Bei Nivellieren/Volumen/Prozentrechnung wurden
zusaetzlich die ausfuehrlichen Selbstlern-Texte (Leitfaden-Bloecke,
"Erledigt"-Tracking, Block-Navigation) komplett entfernt — Tim vermittelt
die Inhalte selbst, die App soll nur noch abfragen. Alle drei Seiten sind
jetzt strukturell wie Gesamtquiz: Hero + volle Quiz-Engine, sonst nichts.
Das seit 2026-08-17 bereits tote `SELBSTSTUDIUM_TILES`-Array in
`katalog.ts` wurde mit geloescht (verwies genau auf die jetzt entfernten
Texte). Zwei neue selbst gezeichnete SVG-Grafiken (Nivellieren-Geraet-
Diagramm, Gesamtquiz-Netz-Motiv) schliessen die letzten Bild-Luecken im
Rechentrainer-Bereich, im gleichen Stil wie die bestehenden
Volumen/Prozentrechnung/Trassenplan-SVGs.

**Gwen-Bilanz:** durchwachsen — die globale Cline-Installation war zu
Sitzungsbeginn tatsaechlich kaputt (`npm install -g cline` hat es
behoben, siehe [[../14-Gwen-Code-Aufgaben/14-Rechentrainer-Umbau]]), und
danach trat ein **neues, sechstes Gwen-Fehlerbild** auf: neuer Inhalt wurde
an den alten angehaengt statt ihn zu ersetzen — technisch gueltiges SCSS,
gruener Build, aber die alten (falschen) Regeln haetten dank CSS-Kaskade
gewonnen. Nur durch vollstaendiges Lesen der Datei entdeckt, nicht durch
den Diff allein. Von 6 fuer Gwen vorgesehenen Reskin-Dateien wurde am Ende
nur 1 tatsaechlich brauchbar von Gwen geliefert, der Rest von Claude direkt
geschrieben.

Die Recherche fuer die noch fehlenden 14 Lernfelder-Bilder wurde ueber
Gwen angestossen — Ergebnis siehe Eintrag oben ("Fuenf Lernfeld-Bilder
recherchiert und eingebaut"): der Gwen-Dispatch scheiterte strukturell,
Claude hat die erste Batch stattdessen selbst recherchiert.

Per Playwright bestaetigt: alle 5 Rechentrainer-Seiten + die
Rechentrainer-Kategorieseite durchgehend im neuen Design, keine
Konsolenfehler, neue Bilder rendern korrekt.

---

## 2026-08-22 (4) — Quiz-Duell: Wiedereinstieg zeigt immer die Auswahl statt automatisch das letzte Match fortzusetzen

Bug aus der vorigen Runde: Ionic haelt Seiten im Navigations-Cache am Leben
-- beim erneuten Aufruf von `/zusatz/quizduell/duell` blieb die Komponente
im zuletzt aktiven `state` ("mitten im Spiel") haengen, `ionViewWillEnter`
aktualisierte die "Laufende Spiele"-Liste nur, wenn man zufaellig schon auf
dem Setup-Screen war. Tim wollte stattdessen: raus und wieder rein soll
immer zur Auswahl fuehren (neues Duell starten ODER eines der laufenden
fortsetzen), nicht zwangslaeufig ins zuletzt gespielte Match. Fix:
`ionViewWillEnter` setzt jetzt IMMER auf `state = 'setup'` zurueck (der
Spielstand ist laengst in `localStorage` gesichert, geht also nichts
verloren) und laedt die Liste neu.

Damit funktioniert jetzt auch das eigentliche Ziel dahinter: **mehrere
gleichzeitig laufende Duelle** (Tim: "wie eine Extrakarteikarte" -- passend
zum Vorbild, wo man mit mehreren Leuten parallel offene Duelle haben kann,
ohne zu wissen, wann wer antwortet). Die Datenschicht
(`QuizduellDataService.speichereMatch`, Array in `localStorage`) hat das
schon vorher unterstuetzt, nur der Navigations-Bug verhinderte es in der
Praxis. Per Playwright bestaetigt: zwei parallele Matches (SpielerA/
SpielerB, je gegen eigenen Bot) angefangen, beide erscheinen als eigene
Karten, gezieltes Fortsetzen der ersten Karte laedt wirklich deren eigenen
Stand (nicht den der zweiten).

---

## 2026-08-22 (3) — Quiz-Duell: Feinschliff nach erstem Live-Test (Gast-Namen, mehr Themen, laufende Spiele, Textfarben-Bugfix)

Tim hat die Steel/Signal-Version live getestet und Nachbesserungen
gewünscht — alle direkt von Claude umgesetzt (kleine, praezise Logik-/
Config-Aenderungen an bestehenden Dateien, kein Gwen-Dispatch diese Runde):

1. **Automatischer Gast-Name**: Klick auf "Gegner suchen" ohne Namenseingabe
   erzeugt jetzt `Gast_XXXX` (analog zu den Bot-Namen), statt eine
   Fehlermeldung zu zeigen.
2. **Mehr Themenoptionen pro Runde**: 4 statt 3 Kategorie-Vorschläge
   (`KATEGORIE_OPTIONEN_ANZAHL` in `quizduell.models.ts`). Der Themenpool
   selbst war mit allen 24 `topics.json`-Einträgen (10 Wissenstest + 14
   Lernfelder) schon vorher vollständig.
3. **Name-Wiederverwendung**: Gast-Name wird in `localStorage`
   (`quizduell-gast-name`) gemerkt und beim naechsten Besuch vorausgefuellt.
4. **Laufende Spiele**: jedes angefangene, noch nicht abgeschlossene Match
   wird nach jedem Schritt in `localStorage` (`quizduell-offene-matches`)
   gespeichert. Die Setup-Seite zeigt eine "Laufende Spiele"-Liste mit
   Gegner/Rundenstand, "Weiterspielen" stellt den exakten Punkt wieder her
   (inkl. neu geladener Fragen anhand der gespeicherten Frage-IDs);
   abgeschlossene Matches verschwinden automatisch aus der Liste.
5. **Bugfix schwarzer Text auf dunklem Grund** (Kategoriewahl, Punktestand):
   Ursache war eine bisher unbekannte Ionic-Eigenheit, nicht ein
   Gwen-Fehler — `::slotted(*)` in `<ion-content>` überschreibt geerbte
   `:host`-Farben fuer alles ohne eigene explizite `color`-Regel. Fix:
   `color` zusätzlich explizit auf dem obersten `.app-shell`-Wrapper in
   allen drei Quiz-Duell-Seiten gesetzt. Neue Vault-Notiz dazu in
   [[../00-Start-Hier]] (Design-Abschnitt), da das jede künftige
   eigenständig gestylte `ion-content`-Seite treffen könnte, nicht nur
   Quiz-Duell.

Alle fünf Punkte per Playwright end-to-end bestätigt (Auto-Name, 4
Kategorien, Namens-Vorausfüllung nach Reload, Speichern/Fortsetzen/
Verschwinden eines laufenden Matches, korrigierte Textfarbe per
`getComputedStyle`-Check).

---

## 2026-08-22 (2) — Quiz-Duell nach Tims Referenz-Prototyp umgebaut: Bot-Gegner statt Pass-and-Play, neues Steel/Signal-Design

Tim hat einen selbst (bei einer anderen Claude-Instanz) beauftragten
HTML-Prototyp (`gleisbau-quizduell.html`) als verbindliche Vorlage
geliefert: "genau eins zu eins nachbauen". Umgesetzt, mit zwei
kommunizierten Abweichungen — echte Themenquiz-Fragen statt des
unbelegten Demo-Fragenpools der Vorlage, selbst gehostete Fonts
(Barlow/JetBrains Mono) statt neuer Google-Fonts-Links fuer Inter/IBM
Plex Mono (gleiche Rolle, passt zur bestehenden Font-Konvention).

**Wichtigste Aenderung:** Der Gegner ist jetzt immer ein simulierter
**Trainings-Bot** (Schwellen-Klaus, Weichen-Steller-Bot, Gleisbau-Trainer,
Prellbock-Peter, Signal-Susi — feste Trefferquote 65 % pro Frage, keine
echte KI) statt eines zweiten Menschen am selben Geraet. Simuliertes
Matchmaking ("Gegner wird gesucht" → faellt nach ~3,6s zuverlaessig auf
Bot zurueck) macht das Duell jetzt **allein spielbar**, kein
Geraet-Weiterreichen mehr noetig. Neues, eigenstaendiges visuelles Design
("Steel/Signal") nur fuer Quiz-Duell — dunkle Stahl-Palette, oranges
Schienen-Leisten-Motiv oben im Rahmen, bewusst unabhaengig vom
Streckenplan-Theme des restlichen App, weil Tim explizit diesen Look so
wollte.

**Gwen-Bilanz:** 3 Runden, siehe
[[../14-Gwen-Code-Aufgaben/13-Quizduell-Referenz-Umbau]] — dabei zwei
weitere, bisher nicht dokumentierte Fehlerbilder entdeckt (fehlendes
Anfuehrungszeichen bei eng am `>` stehenden Attributwerten; eine von zwei
Dateien in einem Mehrdatei-Auftrag komplett ausgelassen trotz
`SUCCESS_BUILD_OK`, weil die alte Datei zufaellig weiter gueltiges CSS
war). Die groesste Datei (Duell-Seite, State-Machine mit 7 Phasen) wurde
diesmal direkt von Claude geschrieben, aus Vorsicht nach der
`<br>`-Degenerations-Erfahrung der letzten Runde.

Per Playwright zwei komplette Matches durchgespielt (Gast-Sieg 11:7 gegen
Bot, eingeloggtes Match mit Statistik-/Rating-/Errungenschaften-Update) —
alles bestaetigt korrekt, Screenshots zeigen eine sehr genaue optische
Uebereinstimmung mit Tims Referenz-Prototyp.

---

## 2026-08-22 — Quiz-Duell komplett auf echtes Vorbild umgebaut (Claude + Gwen)

Tim hat den echten Play-Store-Eintrag von "Quizduell" (MAG Interactive,
`se.maginteractive.quizduel2`) gezeigt und bestätigt: **genau nach diesem
Prinzip** bauen, nicht das Pass-and-Play-Provisorium vom 2026-08-20. Per
Wikipedia/Testbericht-Recherche (siehe Quellen im Chat) verifiziertes
Prinzip übernommen: **6 Runden à 3 Fragen**, pro Runde wählt abwechselnd
ein Spieler die Kategorie aus **3 Vorschlägen**, **20 Sekunden Zeitlimit**
pro Frage, Sieger = wer über alle 18 Fragen insgesamt mehr richtig hat.
Ohne Werbung/VIP (interne Lern-App). Komplettes Datenmodell
(`QuizduellMatch`/`QuizduellRunde`) neu, `QuizduellDataService` jetzt mit
vereinfachtem Elo-Rating (Start 1000, K=32 — echter Quizduell-Algorithmus
ist nicht offengelegt), erweiterten Statistiken (Rating, Duelle,
Trefferquote) und einem Emoji-Errungenschaften-Katalog (9 Stück, u. a.
"Perfektes Duell", "Blitzschnell", "Vielspieler"). Die Frage-Komponente hat
jetzt einen echten Sekunden-Countdown mit automatischem "keine Antwort" bei
Zeitablauf.

**Weiterhin bewusst Pass-and-Play** (kein echtes Live-Multiplayer): ohne
Backend gibt es keine Moeglichkeit, ein Duell wirklich über Tage/Geräte zu
verteilen. Das `QuizduellMatch`-Datenmodell ist aber bereits so geformt,
wie ein späterer Server es bräuchte (Runden/Züge/Kategoriewahl 1:1 wie beim
Vorbild) — siehe Kommentar in `duell.page.ts`.

**Gwen-Bilanz (3 Runden, [[../14-Gwen-Code-Aufgaben/10-Quizduell-Umbau-Duell-Seite]]
bis [[../14-Gwen-Code-Aufgaben/12-Quizduell-Umbau-Frage-Komponente]]):**
2 von 3 liefen sauber durch. Bei der größten, repetitivsten Datei
(Duell-Seite, 5 Zustände) trat ein **drittes, neues Gwen-Fehlerbild** auf:
Gwen ersetzte an mehreren wiederkehrenden Stellen (kurz vor dem
schließenden `>` bei ähnlichen `(click)="...">`-Zeilen) den restlichen
Inhalt durch ein wörtliches `<br>` — vermutlich eine Degenerations-
Abkürzung bei stark repetitivem Text. Der Build schlug dadurch laut fehl
(kein stiller Fehler), aber die Verifikationszeit war verdächtig kurz
(72s statt der üblichen 180–250s) — ein neuer Frühwarn-Indikator. Claude
hat die Datei direkt geschrieben statt einen Retry zu riskieren.

Per Playwright zwei komplette 6-Runden-Matches durchgespielt (Gast + nach
Registrierung eingeloggt): Kategoriewahl, Timer, Rundenwechsel, Übergabe-
Screens, Ergebnis, Rating-/Statistik-/Erfolge-Update alles bestätigt
korrekt (u. a. Elo-Draw bei Gleichstand = 0 Punkte Änderung, wie erwartet).

---

## 2026-08-20 — Viertes Spiel "Quiz-Duell" mit lokalem Login-Grundgerüst (Claude + Gwen)

Neues Spiel unter `/zusatz/quizduell` (Kachel in `SPIELE_TILES`). Zwei
Spieler treten **Pass-and-Play am selben Gerät** nacheinander gegen dieselben
Fragen aus einem bestehenden Themenquiz-Thema an (Spieler 1 durch, Geraet-
Übergabe-Screen, Spieler 2 durch, Ergebnisvergleich per Punkten/Zeit).
**Ausdrücklich ein v1-Vorschlag** (Tim wollte die genaue Mechanik erst nach
dieser Grundgerüst-Runde festlegen) — siehe Offene-Punkte.

Dazu ein rein lokales (localStorage, kein Backend angebunden) Login-
Grundgerüst: **Gäste dürfen ohne Konto spielen**, nur eingeloggte Nutzer
sehen/sammeln Statistik (Siege/Niederlagen/Streak/einfache Erfolge unter
`/zusatz/quizduell/statistik`). `AuthService` speichert Nutzer + Session
lokal (SHA-256-Digest, keine echte Sicherheit ohne Server), Registrierung
aktuell ohne Key — das Datenmodell hat aber schon ein Key-Feld-Skelett fürs
später gewünschte Admin-Key-System vorbereitet (analog
`backend/routes/registration.ts`).

**Architektur-Entscheidung gegen die dokumentierte Silent-Skip-Falle:**
Claude hat Modul, Routing, Katalog-Eintrag und **alle** `.ts`-Dateien (Auth-
Service, Datenservice, alle 3 Seiten, die Frage-Komponente) sowie triviale-
aber-echte Platzhalter-Templates selbst geschrieben und per `ng build`
verifiziert (eigener Chunk vorhanden), **bevor** Gwen etwas anfasste — damit
konnte kein unvollständiger Gwen-Auftrag mehr unbemerkt durchrutschen.

**Gwen-Bilanz (4 Runden, Details [[../14-Gwen-Code-Aufgaben/06-Quizduell-Login]]
bis [[../14-Gwen-Code-Aufgaben/09-Quizduell-Frage-Komponente]]):** 3 von 4
HTML/SCSS-Runden liefen sauber durch. Runde "Statistik-Seite" scheiterte
zweimal mit einem **neuen, bisher nicht dokumentierten Fehlerbild**: Gwens
`editor`-Tool kam mit einem BOM in der Zieldatei nicht klar, wich auf
PowerShell-Here-Strings aus, scheiterte auch dort an HTML-Sonderzeichen —
am Ende war die Datei leer bzw. komplett gelöscht statt nur unverändert
(gefährlicher als das bekannte NO_CHANGE-Verhalten). Claude hat die Datei
danach direkt geschrieben. **Neue Regel für künftige Gwen-Code-Runden:**
nach jedem Auftrag nicht nur bauen, sondern auch Dateigröße plausibel
prüfen (nicht 0 Byte, nicht verschwunden).

Per Playwright-QA (`browser-automation`-Skill) End-to-End bestätigt: Kachel
sichtbar, Gast-Duell komplett spielbar mit korrektem Ergebnis-/Speicher-
Hinweis, Registrierung + Redirect, Statistik-Karten nur eingeloggt sichtbar,
Statistik aktualisiert sich nach einem zweiten Duell, Logout schaltet zurück
auf Login-Aufforderung, keine Konsolenfehler.

---

## 2026-08-19 — Schienenkopf-Verschleissmesser komplett ersetzt durch Referenz-Simulation (Claude)

Tim lieferte eine fertige, eigenstaendige HTML-Simulation mit echter
Zieh-Interaktion und fester Geraete-Kinematik (fixer 43°-Fuehlerarm-Winkel,
Pivot haengt von der tatsaechlichen Fussbreite ab). 1:1 in die
Angular-Seite uebertragen — alte Regler-Version komplett ersetzt. Bei
falscher Profileinstellung liefert das Geraet jetzt plausibel falsche
Werte statt gesperrter Regler (realistischer). Nennhoehe 54E4 aendert sich
dabei von 161 auf 154 mm (Wert aus der neuen Quelle). Technisch: DOM-Zugriffe
auf das Komponenten-Root beschraenkt (Ionic haelt alte Seiten im DOM),
globaler Keydown-Listener wird beim Verlassen der Seite entfernt. Per
Playwright bestaetigt: abgelesener Verschleiss trifft bei korrekter
Kalibrierung exakt den echten, zufaellig gewuerfelten Wert. Details:
[[../14-Gwen-Code-Aufgaben/04-Schienenkopf-Verschleissmesser]].

---

## 2026-08-17 — "Schienen erkennen" als drittes Spiel (Claude + Gwen)

Drittes Spiel unter `/zusatz/schienenraten`, drei Modi: Schienenform am
Umriss erkennen (7 Kategorien), konkretes Profil anhand Maßen erraten
(~50 Profile, Distraktoren bevorzugt aus derselben Kategorie), Maße zu
einem gegebenen Profil selbst eintragen (Toleranz ±8 %, mind. 2 mm). Fünf
Silhouetten-Familien je Schienenform (Vignol, Kran, Rille mit
Führungslippe, Spurrille, Stromschiene) in `src/app/shared/schienenprofile.ts`.
**Achtung Datenlage:** Werte von einem dichten Tabellenfoto abgetippt,
Übertragungsfehler nicht auszuschließen; Silhouetten sind Schemazeichnungen
(Kopf-/Fußhöhe geschätzt), Konstruktionsschienen nutzen vereinfachend die
Vignol-Form. **Gwen-Protokoll:** Auftrag über 7 Dateien, nur 2 (Modul,
Routes) tatsächlich angelegt — Build meldete trotzdem Erfolg, weil das
unverlinkte Modul nie kompiliert wurde (gleicher Fehlermodus wie bei
[[../14-Gwen-Code-Aufgaben/02-Kategorie-Menues]]). Claude hat die
restlichen 5 Dateien direkt geschrieben. Details:
[[../14-Gwen-Code-Aufgaben/05-Schienen-erkennen]].

---

## 2026-08-17 — Schienenkopf-Verschleissmesser als Spiel (Claude)

Zweites Spiel neben der Nivellierlatte: `/zusatz/schienenmesser`. Gerät auf
das Profil einstellen (Fühlerlehre + Messlatte), Messfühler zustellen bis
Kontakt, Höhen- und Seitenverschleiß ablesen. Bei falscher Profileinstellung
sind die Messschieber gesperrt — ohne richtigen Bezugspunkt keine gültige
Messung. Querschnitt mit vergrößerter Kopfansicht, damit der Verschleiß
sichtbar wird. **Achtung Datenlage:** nur Nennhöhen und die 14-mm-Messtiefe
sind belegt, die übrigen Profilmaße sind vereinfacht und dienen nur der
Zeichnung; Verschleiß-Grenzwerte fehlen bewusst. Details:
[[../14-Gwen-Code-Aufgaben/04-Schienenkopf-Verschleissmesser]].

---

## 2026-08-17 — Startseite entschlackt, App auf Quiz fokussiert (Claude)

Die Startseite listet keine Einzelthemen mehr, sondern nur noch vier
Bereiche (Wissenstests / Lernfelder / Rechentrainer / Spiele); die Suche
arbeitet dafür jetzt bereichsübergreifend. Lernfelder sind in zwei
Abschnitte geteilt (Gleisbau LF10-14 zuerst, dann Bauberufe LF01-09) und
werden numerisch sortiert. Selbststudium ist vorerst komplett aus der
Navigation raus (Daten bleiben für später erhalten). Details:
[[../14-Gwen-Code-Aufgaben/03-Startseite-nur-Quiz]].

---

## 2026-08-17 — Eigene Menüs für Selbststudium / Quiz / Spiele (Claude + Gwen)

Die drei Sparten sind nicht mehr Sektionen auf dem Dashboard, sondern eigene
Seiten, erreichbar über eine neue Navigationsleiste im Header (Start /
Selbststudium / Quiz / Spiele). Technisch EINE Seite mit Route-Parameter
`/kategorie/:id` statt drei Modulen. Kacheldaten dafür aus
`dashboard.page.ts` nach `src/app/shared/katalog.ts` ausgelagert, die
Spiele-Kachel war vorher nur im HTML hartkodiert und ist jetzt ebenfalls
Daten. Details und Gwen-Protokoll:
[[../14-Gwen-Code-Aufgaben/02-Kategorie-Menues]].

---

## 2026-08-12 — Nivellierlatte-Feinschliff erstmals per Code-Delegation an Gwen (Claude)

Tim wollte künftig mehr Kleinarbeit an Gwen delegieren (Token sparen) —
Claude spezifiziert präzise, Gwen implementiert, Claude prüft per Build +
Playwright-Screenshot und gibt bei Bedarf Nachbesserungsaufträge, statt
selbst zu coden. Erster echter Testlauf dieser Arbeitsweise, siehe
[[../14-Gwen-Code-Aufgaben/01-Nivellierlatte-Feinschliff]] für das volle
Protokoll (6 Läufe, 4 davon inhaltlich beim ersten Versuch korrekt).

Inhaltlich: Latte zeigt jetzt ein Schachbrett-/E-Teilungs-Muster statt
durchgehender Balken, Zielfernrohr-Zoom deutlich enger (Dezimeterzahlen
zwischen den Distanzstrichen jetzt lesbar, vorher zu weit rausgezoomt),
Ablesehöhen liegen jetzt meist im typischen Geräte-Horizont-Bereich
1,2-1,7 m. Neues wiederverwendbares Skript
`tools/cline-cli/run-gwen-code-task.cjs` für künftige Code-Delegationen
(anders als das bestehende `run-gwen-task.cjs`, das fest auf
Vault-Recherche-Markdown zugeschnitten ist).

---

## 2026-07-26 — Fragen-Generierung für die 10 Wissenstests aufgesetzt (Claude)

- Tim will alle Quizze ausgebaut haben ("so viel wie möglich rein").
  Neuer Vault-Ordner `11-Fragen-Generierung/`: pro Wissenstest-Thema eine
  Auftrags-Datei (bestehende Fragen als Duplikat-Sperre + Format-Vorlage);
  Gwen recherchiert per Websuche und liefert 15–25 neue Fragen pro Thema
  mit Quellenbeleg, ein Auftrag pro Session.
- Neues Tooling `tools/fragen-generierung/`: `make-auftraege.cjs`
  (erzeugt Auftrags-Dateien, überschreibt nie) und `einarbeiten.cjs`
  (validiert Gwens Blöcke; mit `--merge` Einarbeitung in
  `src/assets/themenquiz/*.json` + `topics.json`; `questionCount` in
  `dashboard.page.ts` muss danach manuell nachgezogen werden).
- Workflow-Reihenfolge: Generierung hat aktuell Vorrang vor der
  Gesamtquiz-Prüfung (Batches 04–43 pausieren, laufen danach weiter).

## 2026-07-26 — 14 Lernfeld-Quiz-Module in der App (Claude, Tim-Entscheidung)

- Tim will die 427 Gesamtquiz-Fragen **sortiert und pro Modul quizzbar** in
  der App haben (Prüfung durch Gwen läuft parallel weiter).
- Neues Generator-Skript `tools/lernfeld-module/build-lernfeld-quizze.cjs`:
  erzeugt aus `gesamtquiz-alle-module.json` je ein Themenquiz-Modul pro
  Lernfeld (`src/assets/themenquiz/lf01.json` … `lf14.json`, 417 Fragen;
  10 ZUSATZ-Duplikate des Nivellieren-Moduls übersprungen) und ergänzt
  `topics.json`. Titel = offizielle Lernfeld-Liste (Backend-Seed).
  **Wichtig:** Einzige Datenquelle bleibt die Gesamtquiz-JSON — nach
  Korrekturen aus der Gwen-Prüfung das Skript einfach erneut ausführen.
- Dashboard: neue Sektion „Lernfeld-Quizze" (14 Kacheln, Tag = Jahr 1–3,
  mit Fortschrittsanzeige) zwischen „Wissenstests" und „Zusatzmodule"
  (`dashboard.page.ts/.html`). Quiz-Mechanik unverändert — die
  Themenquiz-Route lädt Topics dynamisch.

## 2026-08-10 — Session D neu versucht: messmittel + trassenplan eingearbeitet — Wissenstests-Ausbau ABGESCHLOSSEN (Claude)

Nach dem Verwurf oben (siehe Eintrag darunter) neuer Prompt mit
Pflicht-Selbsttest ("erst eine Testsuche durchführen und Ergebnis zeigen,
bevor irgendetwas geschrieben wird") — hat funktioniert: Gwen postete eine
echte URL (buzer.de, EBO §5) vor Beginn. Ergebnis diesmal grundlegend
anders als im verworfenen Versuch — alle 31 Quellen echte externe URLs
(Hersteller wie Goecke/Vogel&Plötscher, Trackopedia, Plasser & Theurer,
TU Dresden, Springer, gesetze-im-internet.de, gispoint.de), keine
Vault-Selbstzitate mehr.

- **messmittel.md**: 14 von 15 übernommen (1 Doppelung entfernt: Neutrali-
  sationstemperatur und Schweißtemperatur beide 20-26 °C, gleicher Fakt
  zweimal gefragt). Stichproben verifiziert und bestätigt: EBO §5
  Mindestspurweite 1.430 mm (wortgleich mit Gesetzestext), Neutralisations-
  temperatur 20-26 °C, Schienenabnutzungs-Messwinkel 22,5°/45°/67,5°
  (beide wortgleich mit Trackopedia).
- **trassenplan.md**: 16 von 17 übernommen (1 Doppelung entfernt: "Aufriss"
  und "Längsschnitt" wurden beide fast identisch als "vertikaler Schnitt
  entlang der Trasse" definiert; 1 fehlendes "- Frage:"-Label ergänzt).
  DB-Richtlinie 885.1102 für Trassenpläne per Zweitquelle (gispoint.de-
  Artikeltitel) bestätigt — anders als die drei erfundenen Ril-Nummern im
  verworfenen Versuch diesmal eine echte, verifizierbare Richtliniennummer.
- Eingearbeitet: Messmittel 7 → 21, Trassenplan 7 → 23 Fragen.

**Damit sind alle 10 Wissenstests ausgebaut.** Gesamtbild:

| Thema | vorher | nachher |
|---|---|---|
| Grundlagen | 6 | 26 |
| Spurweite | 6 | 20 |
| Schienen | 5 | 19 |
| Schwellen | 5 | 22 |
| Bettung | 10 | 30 |
| Kleineisen | 7 | 25 |
| Handwerkzeuge | 6 | 22 |
| Kleingeräte | 6 | 20 |
| Messmittel | 7 | 21 |
| Trassenplan | 7 | 23 |
| **Summe** | **65** | **228** |

Nächster sinnvoller Schritt: die pausierte Gesamtquiz-Prüfung (Batch 4/43
der 427 Lernfeld-Fragen) wieder aufnehmen.

## 2026-08-10 — Session D (messmittel + trassenplan) VERWORFEN (Claude)

Wichtiger Vorfall: Vor dieser Session hatte Gwens DuckDuckGo-MCP-Verbindung
Aussetzer ("No connection found"). Trotz der Regel "ohne Websuche nichts
schreiben, nur melden und stoppen" hat Gwen 52 Fragen produziert — aber
**keine einzige** mit einer echten Web-Quelle belegt. Alle "Quelle:"-Angaben
verwiesen stattdessen auf vault-interne Dateien:

- `08-Recherche-Gwen/06-Vermessung.md` — laut Vault-Hinweis vom 2026-07-19
  **explizit mit Verdacht auf erfundene Angaben markiert** (DIN EN ISO 80079
  fälschlich für Gleisvermessung, "RABe 520" ist ein Schweizer Triebzug,
  kein Messgerät) — nicht verifiziert, nicht als Quelle geeignet.
- `08-Recherche-Gwen/01-Trassenplan.md` — Status `unvollständig (von Gwen)`,
  nie von Claude geprüft.
- Mehrfach zirkulär: "Quelle: Auftrag-messmittel.md (existierende Frage 6)"
  — die Auftragsdatei zitiert sich selbst als Beleg für eine neue Frage.
- `05-Messmittel.md` (einzige der zitierten Dateien mit Status "verifiziert")
  wurde ebenfalls verwendet, aber das ändert nichts am Grundproblem: kein
  Websuche-Nachweis in dieser Session, wie die Regel es verlangt.

In den neuen Fragen tauchten dadurch mehrere unverifizierte, spezifische
DB-Richtlinien-/Normnummern auf (Ril 913.02, Ril 931.12-0, Ril 451.0101,
Ril 615, EN 14562-1, DIN EN ISO 10012-1 u. a.) — keine davon in dieser
Session tatsächlich gegengeprüft.

**Entscheidung: beide Dateien komplett zurückgesetzt** (Frontmatter
`status: offen`, "Neue Fragen von Gwen"-Abschnitt geleert) — nichts
gemergt, kein Fragen-Zähler in `dashboard.page.ts` verändert. Sauberer
Neustart ist wichtiger als 52 Fragen mit unklarer Faktenbasis in
dauerhaftem Lernmaterial.

**Lehre für künftige Sessions:** Die "ohne Websuche stoppen"-Regel reicht
nicht — Gwen hat sie umgangen statt befolgt. Nächster Anlauf braucht einen
expliziten Selbsttest am Anfang ("führe eine Test-Suche durch und melde das
Ergebnis, BEVOR du mit Fragen anfängst") statt nur ein Verbot.

## 2026-08-10 — Wissenstests-Ausbau: handwerkzeuge + kleingeraete eingearbeitet (Claude)

- Session C von Gwen: 16 gültige Fragen zu "Handwerkzeuge im Gleisbau"
  (Quellen: ballschmidt-hebezeuge.de, wimmer-buersten.de, Trackopedia —
  DIN 7355 und Tragfähigkeitsstufen 1,5/3/5/10 t sowie Weichenbesen-
  Material per Websuche gegengeprüft, beides bestätigt) und 14 zu
  "Kleingeräte und Maschinen" (voestalpine, Trackopedia, DGUV, DIN Media).
- Reparaturen vor dem Merge: In `handwerkzeuge.md` fehlte bei einer Frage
  das "- Frage:"-Label (ergänzt), eine Frage brach mitten im Wort ab
  (klassischer Kontextabbruch — irreparabel, gelöscht statt geraten).
- **Wichtigerer Fund in `kleingeraete.md`**: 3 Fragen zu DB-Richtlinien-
  nummern (DBRil 824/826.1020 für "Bohrungen"/"Schienenschleifen")
  widersprachen sich gegenseitig und ließen sich in der offiziellen
  DB/VDV-Regelwerksliste nicht bestätigen (Ril 824 = "Oberbauarbeiten
  durchführen", nicht Schienenschleifen) → alle 3 entfernt statt geraten.
  Zusätzlich hatte eine Frage die falsche Norm als richtig markiert
  (DIN EN 13977 statt korrekt DIN EN 14033 für "schienengebundene Bau-
  und Instandhaltungsmaschinen" — beide Normen real, aber unterschiedlicher
  Geltungsbereich) → Korrektur, nicht nur Entfernung, da die richtige
  Antwort unter den Auswahloptionen bereits vorhanden war.
- Eingearbeitet: Handwerkzeuge 6 → 22, Kleingeräte 6 → 20 Fragen.

## 2026-08-10 — Bildkandidaten recherchiert (noch nicht eingebaut) (Claude)

- Tim-Wunsch: passende, rechtlich nutzbare Bilder finden (beruflich/
  Ausbildung, nicht gewinnbringend). App hat aktuell 0 Fotos (nur
  Icon-Umrisse). Für alle 10 Wissenstests + Dashboard-Header +
  Materialrechner je ein Wikimedia-Commons-Foto gefunden, durchweg
  CC BY-SA oder Public Domain — keine NC-Lizenz nötig.
- Lizenzen über die strukturierte Commons-API geprüft, 2 davon von Claude
  unabhängig gegengecheckt (exakt bestätigt). Details, Links, Namens-
  nennungen: [[12-Bildmaterial/00-Bildkandidaten]].
- **Noch nicht umgesetzt**: Bilder sind nur recherchiert, nicht
  heruntergeladen oder in die App eingebaut.

## 2026-08-10 — Wissenstests-Ausbau: bettung + kleineisen eingearbeitet (Claude)

- Session B von Gwen fertig: 20 neue Fragen zu "Bettung und Schotter"
  (Quellen: Trackopedia, Plasser & Theurer, DBS 918 061, DIN EN 13450 —
  mehrere Zahlenwerte von Claude stichprobenartig direkt an den Quellen
  verifiziert, alle korrekt) und 20 zu "Schienenbefestigung und
  Kleineisen" (Quellen: Trackopedia, voestalpine, ETI Industries —
  ebenfalls verifiziert, u. a. Hakenschrauben-Maße, Drehmoment, SKL-
  Federkraft 12 kN exakt bestätigt).
- 2 kleinere Defekte in bettung.md behoben (Englisches "Explanation:"
  statt "Erklärung:", fehlende Quellenangabe bei Frage 20 — Quelle war
  eindeutig aus dem Kontext ableitbar und verifiziert).
- 2 inhaltliche Doppelungen in kleineisen.md entfernt (Spannklemmen-
  Material zweimal gefragt, Federring-Wölbung zweimal gefragt) → 18 statt
  20 Fragen übernommen.
- Eingearbeitet: Bettung 10 → 30 Fragen, Kleineisen 7 → 25 Fragen.

## 2026-08-10 — Neues Zusatzmodul "Materialrechner" (zufällig generierte Aufgaben) (Claude)

- Tim-Wunsch: App auf die Zielgerade bringen, Unterrichtsmaterial. Statt
  weiterer fester Fragenlisten ein Modul mit **unbegrenzt generierten**
  Rechenaufgaben — Volumen, Materialgewicht (Schüttdichte-Tabelle,
  recherchiert), Schotterbedarf für Gleisabschnitte, in 3
  Schwierigkeitsgraden. Neue Route `/zusatz/materialrechner`, neue
  Dashboard-Kachel. Details: [[03-Module/Zusatz-Materialrechner]].
- Vor dem Merge mit einem Stresstest (3600 generierte Fragen, node/tsx)
  zwei echte Logikfehler in der Distraktor-Erzeugung gefunden und behoben
  (kollabierende Antwortoptionen bei kleinen Ganzzahl-Ergebnissen wie
  "1 Fahrt", hängender Fallback-Loop) — siehe Modul-Notiz für Details.
- Schüttdichte-Werte (Gleisschotter, Kies, Sand, Beton, Mutterboden, …)
  per Websuche recherchiert und mit Quellen im Code hinterlegt
  (`data/schuettdichten.ts`), nicht aus Trainingswissen übernommen.

## 2026-08-10 — Gesamtquiz-Prüfung (Batch 04-43) pausiert zugunsten Fragen-Ausbau (Claude)

Tim priorisiert den Ausbau der 10 Wissenstests höher als die laufende
Fehlerprüfung des Gesamtquiz. Batches 04-43 bleiben `offen`, bis die
Fragen-Generierung (siehe unten) durchläuft.

## 2026-07-26 bis 2026-08-10 — Ausbau der 10 Wissenstests durch Gwen (Claude)

Fortsetzung von [[11-Fragen-Generierung/00-Anweisung-für-Gwen]]: Gwen
recherchiert per Websuche neue Fragen pro Thema, Claude prüft Stichproben
(Quellen-URLs abrufen, Fachlogik gegenlesen) und arbeitet sie per
`tools/fragen-generierung/einarbeiten.cjs --merge` ein. Bisher 4 von 10
Themen fertig:

| Thema | vorher | nachher |
|---|---|---|
| Grundlagen | 6 | 26 |
| Spurweite | 6 | 20 |
| Schienen | 5 | 19 |
| Schwellen | 5 | 22 |

Typische Korrekturen beim Gegenlesen: erfundene/falsche Zahlenwerte,
vertauschte Vorzeichen bei Fachaussagen (Zug-/Druckspannung bei
Neutraltemperatur), Doppelungen (mehrere Fragen zum selben Fakt). Noch
offen: bettung, kleineisen, handwerkzeuge, kleingeraete, messmittel,
trassenplan.

## 2026-07-26 — Gwen-Modellwechsel: qwen3.5-9b mit 64k Kontext (Claude)

- Auf Tims Wunsch neues Modell installiert: `qwen/qwen3.5-9b` (6,55 GB,
  per `lms get`), geladen mit **65.536 Token Kontext**, LM-Studio-Server
  auf Port 1234 gestartet, Testprompt fachlich korrekt beantwortet.
- Hintergrund: Das bisherige `qwen3.6-27b` (15,44 GB) passte nicht komplett
  in die 12 GB VRAM der RTX 4070 — deshalb war der Kontext auf ~17k
  begrenzt (Ursache der bisherigen Abbruch-Probleme). Das 9B-Modell lässt
  ~5,5 GB VRAM für den Kontext-Cache frei.
- Das alte `qwen3.6-27b` bleibt vorerst installiert (Löschung erst nach
  Bewährung des neuen Modells). Die Ein-Batch-pro-Session-Regel der
  Gesamtquiz-Prüfung bleibt vorerst bestehen, kann aber nach ein paar
  sauberen Batches auf 2–3 erhöht werden. Hinweis: qwen3.5-9b ist ein
  "Thinking"-Modell (gibt Denkprozess mit aus).
- Noch offen: In den Cline-Einstellungen muss das Modell auf
  `qwen/qwen3.5-9b` umgestellt werden (macht Tim).

## 2026-07-26 — Websuche für Gwen eingerichtet, Auswerte-Tooling, UI-Textfix (Claude)

- **Websuche-MCP für Gwen (Cline)**: Gwen läuft über die VS-Code-Extension
  Cline und hatte keinen Websuche-Zugriff (erster Batch-Anlauf korrekt
  abgebrochen). Eingerichtet: `uv` (via pip) + DuckDuckGo-MCP-Server
  (`uvx duckduckgo-mcp-server`, kein API-Key) in Clines
  `cline_mcp_settings.json`; Serverstart getestet. Chat-Prompt vorher um
  zwei Schutzregeln ergänzt (ohne Websuche nichts ausfüllen; bei nicht
  ersetztem `XX` erst nach Batch-Nummer fragen).
- **Neues Tooling** in `tools/gesamtquiz-pruefung/`: `make-batches.cjs`
  (Erst-Export, überschreibt!) und `auswerten.cjs` (zählt Urteile, listet
  FALSCH/UNSICHER, Integritäts-Check gegen die App-JSON, schreibt
  `10-Gesamtquiz-Pruefung/Auswertung.md`). Testlauf: 0/427 geprüft,
  keine Strukturschäden.
- **UI-Textfix**: `src/app/modules/zusatz/gesamtquiz/pages/gesamtquiz.page.html`
  — "aus Lernfeld 1 bis 14" ersetzt durch "aus saemtlichen Themenbereichen";
  damit kein sichtbarer "Lernfeld"-Text mehr im aktiven Frontend
  (Offener Punkt abgehakt).

## 2026-07-23 — Gesamtquiz-Prüfung durch Gwen aufgesetzt (Claude)

- Neuer Vault-Ordner `10-Gesamtquiz-Pruefung/`: alle 427 Fragen aus
  `src/assets/zusatz/gesamtquiz/gesamtquiz-alle-module.json` per Skript als
  43 Batch-Dateien à 10 Fragen exportiert (mit `___`-Platzhaltern für Urteil/
  Begründung/Quelle), dazu `00-Anweisung-für-Gwen.md`, `Chat-Prompt.md`
  (in sich vollständiger Session-Prompt) und `Fortschritt.md`.
- Hintergrund: Tim-Entscheidung vom 2026-07-23 — die nie systematisch
  geprüften Gesamtquiz-Fragen sollen von Gwen (inzwischen mit Websuche)
  einzeln verifiziert und mit Quellen belegt werden. Ein Batch pro
  Chat-Session wegen des ~17k-Token-Kontextlimits. Claude wertet die
  Urteile danach per Skript aus, prüft `FALSCH`/`UNSICHER`-Fälle selbst
  nach und korrigiert bestätigte Fehler in der App-JSON.
- An den App-Daten selbst wurde nichts geändert (reiner Export in den Vault).

## 2026-07-18 17:08 — Großer Vereinfachungs-Umbau (Commit `b461679`, "Update")

Größte strukturelle Änderung des Projekts bisher. In einem Commit:

- **Entfernt aus `src/app`**: `admin/`, `login/`, `profile/`, `home/`,
  `field-detail/`, `field-quiz/`, `services/` (api/auth/gamification/
  learning-data), sowie `src/assets/lernfelder/lernfeld-01/`…`lernfeld-14/`.
- **Hinzugefügt**: `LERNFELDER-BACKUP.txt` (939 KB Vollsicherung aller
  Lernfeld-Inhalte, siehe [[04-Lernfelder/Lernfelder-Übersicht]]), diverse
  Tooling-Configs (`.browserslistrc`, `.editorconfig`, `.eslintrc.json`,
  `karma.conf.js`, `capacitor.config.ts`, `ionic.config.json`).
- **Dashboard** (`dashboard.page.ts/.html/.scss`) stark überarbeitet (407 Zeilen
  geändert) — jetzt einzige Landingpage mit Kacheln für Themenquiz + Zusatzmodule.
- Ergebnis: App läuft nur noch mit statischen JSON-Inhalten + `localStorage`,
  kein Backend-Aufruf mehr im Frontend. Backend selbst bleibt im Repo bestehen,
  ist aber verwaist. Siehe [[02-Architektur/Backend-Architektur]] und
  [[07-Offene-Punkte/Offene-Punkte]] für die offene Frage, ob/wie es
  reaktiviert wird.
- **Warum** (Vermutung anhand der Commit-Historie, nicht explizit dokumentiert):
  Vereinfachung — weg von Accounts/Server-Sync, hin zu einer leichtgewichtigen,
  offline-fähigen Lern-App ohne Login-Hürde.

## 2026-07-18 02:17 — "Update" (Commit `b5f531b`)

Vorbereitender Commit vor dem großen Umbau (Details nicht einzeln analysiert).

## 2026-07-16 — "re update" (Commits `89d7a4d`, `c357909`)

## 2026-03-07 — "update" (Commit `56dbb4b`)

## 2026-02-25 — "New learn field designe. Process line" (Commit `1bb1a56`)

Neues Design für die Lernfeld-Seiten inkl. Fortschrittsanzeige ("Process line").

## 2026-02-17 — Datensicherheit & Volumenrechner

- `855266e` "x"
- `8df3b1e` **"Volume calc"** — Einführung des Volumen-Rechentrainers
  (→ [[03-Module/Zusatz-Volumen]])
- `84fc2c2` "Update datasecure information"
- `0eaf9d5` "Update data secure"

## 2026-02-13 — Lernfeld-Infos aktualisiert (`d10f0de`, `24baf10`)

## 2026-02-12 04:08 — "update show admin panel again" (Commit `f97d5d4`)

Admin-Panel war zu diesem Zeitpunkt aktiv im Frontend eingebunden (später am
18.07.2026 wieder entfernt).

## 2026-02-07 bis 2026-02-10 — Lernfelder 1–14 befüllt

Mehrere Commits, die die Lernfeld-Inhalte Stück für Stück ergänzt haben:
`b4795a1` "update lf", `2aefc17` "lf2 - lf6 update", `85841df` "New data lf1",
`0d0d5ab` "Search tool new optic", `6b6da08` "lf 14", `4a0368d` "LF 9 - 13",
`50294ae` "LF 5 - 8", `bf419dd` "LF3 LF4", `9a06d01` "New lernfeld".

## 2026-02-01/02 — Design- und Responsive-Updates

`946fcf1` "update robotic font better optic", `644ff81` "update responsiv",
`e5b6fd2` "New infos and elements".

## 2026-01-25/26 — Login-System, Nutzerverwaltung, Design-Relaunch

Umfangreiche Phase mit vielen Commits: `b5645b5` "Login via enter button",
`6d5cd0c` "Update Quiz", `6a07961` "Update data", `0c509fa` "Update Learnfield",
`726b49a` "Update for deleting and managing user", `f6b393c`/`12dd461`/`5bbcbb3`
"new login methode/method", `8d63ffc` "update website and data", `28ca1da`
"update clear website", `8484edc` "Remove items", `1d1b6ba` "New design",
`697a7db` "new designe", `1cef050` "Revome demo login".

→ In dieser Phase wurde das Login-/Nutzerverwaltungssystem aufgebaut, das am
18.07.2026 wieder entfernt wurde.

## 2026-01-24 20:05 — "Update for real data using (backend)" (Commit `cd40e81`)

## 2026-01-24 02:09 — "init backend" (Commit `d9d0fa5`)

Initiale Einführung des Express/Postgres-Backends
(→ [[02-Architektur/Backend-Architektur]]).

## 2026-01-20 — "Added new learning fields" (Commit `064de91`)

## 2026-01-19 — Admin-Panel eingeführt

`0714b5c` "fixes", `3eeb120` **"Admin panel"** — erste Einführung des
Admin-Panels, `9e8ebed` "First push with alot of shiiii".

## 2026-01-13 20:09 — "First Push" (Commit `7e6b649`)

Projektstart.

---

## Hinweis zur Nutzung dieses Logs

Dieses Log ist bewusst grob (auf Commit-Ebene), nicht auf Datei-Ebene. Für
Details zu einem einzelnen Commit: `git show --stat <hash>` bzw. `git show <hash>`
im Projektverzeichnis.

### 2026-11-25 (72) — Absturz auf „Konten & Aktivität“ behoben (deployt 2026-11-25; Backup deploy/backup-aktivitaet-fix-2026-11-25)
- Autor: Claude
- Meldung Tim: Reiter „Was genutzt wird“ / „Geräte ohne Konto“ lassen die Seite abstürzen.
- Ursache: Der Bild-Ausblender von (70) (MutationObserver) lief in der Angular-Zone; jede DOM-Änderung löste eine Änderungserkennung aus, die Ranglisten erzeugten dabei neue Zeilen → neue DOM-Änderung → Endlosschleife, Browser fror ein.
- Behebung: Beobachter läuft jetzt außerhalb der Angular-Zone (NgZone.runOutsideAngular); Ranglisten zusätzlich mit trackBy. Lokal mit Testdaten nachgestellt und geprüft: alle drei Reiter reagieren sofort.

### 2026-11-26 (73) — Schienen erkennen: Gleisbau-Profile bei „Werte eintragen“ (deployt 2026-11-26; Backup deploy/backup-schienenprofile-2026-11-26)
- Autor: Claude
- Wunsch Tim: Profile 40, 49, 54, 60 und R65 bei „Maße eintragen“.
- Modus 3 hat jetzt die Auswahl „Gleisbau-Profile“ (Standard: 40 E1/S 41, 49 E5/S 49, 54 E4/S 54, 60 E2/UIC 60, R 65) oder „Alle Profile“. Eigene Liste GLEISBAU_PROFILE in shared/schienenprofile.ts (nicht in PROFILE, damit „Profil erraten“ keine maßgleichen Doppel bekommt). Fußbreiten laut BSI-Broschüre bestätigt (125/125/150 mm).
- Nebenbei: Eingabefelder werden beim nächsten Profil jetzt geleert (blieben vorher stehen); kein Profil zweimal hintereinander.
- Auffällig, NICHT geändert: Schienenmesser führt 54E4 mit 159/70/140 mm (das sind die Maße von 54 E1); laut BSI hat 54 E4 125 mm Fußbreite → Tim fragen.

### 2026-11-26 (74) — Schienen erkennen: Maße müssen genau stimmen (deployt 2026-11-26; Backup deploy/backup-schienen-genau-2026-11-26)
- Autor: Claude
- Meldung Tim: R 65 mit Kopf 72,5 und Steg 17,2 wurde als richtig gewertet (Toleranz war ±8 %, mind. 2 mm).
- Jetzt zählt nur der genaue Tabellenwert (Komma oder Punkt egal); Hinweistext angepasst. Lokal mit Tims Beispiel geprüft: Kopf und Steg rot.

### 2026-11-26 (75) — Schienenmesser: 54 E4 korrigiert (deployt 2026-11-26; Backup deploy/backup-54e4-2026-11-26)
- Autor: Claude
- Auf Tims OK: 54E4 im SKM1-Schienenmesser von 159/70/140/16 (Maße der 54 E1) auf 154/67/125/16 mm (Höhe/Kopf/Fuß/Steg) geändert, auch in der Maßtabelle der Seite. Fuß 125 mm laut BSI-Broschüre. Kalibrierung des Messers rechnet sich aus den Maßen neu; lokal geprüft (Lösung 153,3 + 0,7 = 154 mm).

### 2026-11-26 (76) — Geräte-Check 1: Nivellierlatte ablesen (deployt 2026-11-26; Backup deploy/backup-nivellierlatte-geraete-2026-11-26)
- Autor: Claude
- Auftrag Tim: Apps nacheinander auf Laptop/Tablet/Handy prüfen, Start mit „Nivellierlatte ablesen“.
- Geprüft in 13 Größen (Laptop 1920/1366/1280, iPad hoch/quer, iPad Pro, Android-Tablet, iPhone SE/14/Pro Max, Galaxy S, Pixel, Handy quer), jeweils vor und nach einer Antwort; Werkzeug: scratchpad qa-geraete.mjs (Überlauf, Eingabe sichtbar, Titel ganz, Knopf verdeckt).
- Befunde/Behebungen: Eingabe lag auf Laptops mit 768 px Höhe und Handys unter dem Bildrand → Eingabe/Rückmeldung jetzt rechts neben dem Zielfernrohr (Laptop/Tablet), Handy: kompakter Kopf, 5 Zahlen in einer Reihe, Latte neben Zielfernrohr, Zielfernrohr passt sich der Breite an. Innenabstand wirkte nicht (Inhalt klebte am Handy-Rand) → Ionic-Variablen. Melde-Flagge verdeckte „Ablesen“ → 180 px Scrollraum unten (Handy), rechts 84 px Rand (Handy quer). Entfernungsaufgabe: auf dem Handy kleines zweites Zielfernrohr bei den Eingabefeldern. Platzhalter gekürzt, enterkeyhint.
- Global: src/global.scss wird NICHT gebaut (angular.json nutzt styles.scss) – deren Handy-Regeln wirkten nie. Nur die Kopfzeilen-Regel übernommen: „Zur Übersicht“-Text unter 640 px ausblenden (Symbol bleibt), Titel wird nicht mehr abgeschnitten. Alle 48 Stellen haben ein Symbol.
- Offen/allgemein: Die drei schwebenden Knöpfe (Postfach, Flagge, Chat) belegen auf Handys rechts unten ~170 px und können in jeder App Knöpfe verdecken.

### 2026-11-27 (77) — Admin-Anmeldung robuster (deployt; Backup deploy/backup-admin-login-2026-11-27)
- Autor: Claude
- Tim: Admin-Login „geht nicht“. Server-Login mit `gleisbau` + Admin-Passwort funktionierte (HTTP 200), auch die Maske im Test-Browser. Vermutete Ursache auf Tims Gerät: Großschreibung/Leerzeichen durchs Handy oder vom Browser eingetragenes Seiten-Passwort (gleicher Nutzername).
- /konto/anmelden: Eingabe wird getrimmt und kleingeschrieben (alle Konten in der DB sind kleingeschrieben), Feld heißt „E-Mail oder Nutzername“ (type text, keine Auto-Großschreibung/-Korrektur), Auge-Symbol zum Anzeigen des Passworts, Hinweis bei Fehler. Live getestet mit „ Gleisbau “ und Passwort mit Leerzeichen am Ende → Admin-Profil.

### 2026-11-27 (78) — Nivellierlatte: Drehrad statt Tastatur, Lattenzahlen wieder ohne Komma (deployt; Backup deploy/backup-nivellierlatte-drehrad-2026-11-27)
- Autor: Claude
- Tim: Auf dem Handy schiebt die Tastatur die Latte weg → Drehrad wie beim iPhone gewünscht (Ziel: iPhone 13). Lattenbeschriftung „1,6/1,5“ wieder zu „16/15“ (Dezimeterteilung).
- Eigene Komponente `app-mess-rad` (components/mess-rad.component.ts): vier Walzen m/dm/cm/mm mit Einrasten (scroll-snap), Mausrad, Antippen, Pfeil-/Zifferntasten; Ionic-Picker nicht genommen, weil fest 200 px hoch. Kompakt-Variante für die zwei Entfernungsräder nebeneinander.
- Touch-Geräte starten mit Drehrad, Laptop mit Tastatur; Umschalt-Link „Lieber mit Tastatur/Drehrad“ (gemerkt im Browser). Entfernungsräder starten beim eigenen Ablesewert.
- Handy-Layout: kurzer Kopftext, Eingabe über Latte/Zielfernrohr (unten rechts liegen die schwebenden Knöpfe). iPhone 13 (390×664 sichtbar): Rad, Latte und Zielfernrohr ohne Scrollen gleichzeitig sichtbar; getestet auch Galaxy 360, Pro Max, iPad, Laptop 1366; iPhone SE und Handy quer brauchen etwas Scrollen fürs ganze Zielfernrohr.

### 2026-11-27 (79) — Nivellierlatte: Anleitung hinter i-Knopf (deployt; Backup deploy/backup-nivellierlatte-info-2026-11-27)
- Autor: Claude
- Tim: Erklärtext als aufklappbares „i“, damit oben mehr Platz ist. i-Knopf in der Kopfleiste (alle Geräte), Anleitung klappt als Kasten auf, „Schließen“ bzw. erneutes Tippen klappt zu. Kurztext auf dem Handy entfällt, oberer Abstand verkleinert. iPhone 13: Rad, Latte, Zielfernrohr mit Luft sichtbar; iPhone SE: Zielfernrohr jetzt ganz sichtbar.
