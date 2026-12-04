export type QuizTile = {
  id: string;
  title: string;
  description: string;
  tag: string;
  icon: string;
  link: string;
  topicId?: string;
  questionCount?: number;
  queryParams?: Record<string, string>;
  /**
   * Optionales Foto. Aktuell als Hotlink auf Wikimedia Commons (nicht lokal
   * gehostet) — siehe assets/bilder/bildnachweise.json fuer Lizenz/Quelle.
   * Grund: Bulk-Download loeste Wikimedias Rate-Limit aus (HTTP 429), das
   * Hotlinken einzelner Bilder pro Nutzer-Browser ist der normale, von
   * Wikimedia dafuer vorgesehene Weg. Spaeter ggf. lokal herunterladen mit
   * tools/cline-cli/download-bildkandidaten.cjs (resume-faehig).
   */
  image?: string;
  imageCredit?: string;
  /** Von Tim fachlich geprüft: bekommt auf der Startseite einen Haken (✓). */
  geprueft?: boolean;
};

/**
 * Standard-Freigabe für Gäste (Kurzzeitkonto mit Gast-Passwort), solange der Admin über das
 * Drei-Punkte-Menü auf der Startseite nichts anderes eingestellt hat (core/app-status).
 */
export const GAST_STANDARD_IDS = ['quiz-schotterbett', 'spiel-nivellierlatte'];


export const RECHENTRAINER_TILES: QuizTile[] = [
  {
    id: 'quiz-volumen',
    title: 'Volumen berechnen',
    description: 'Volumen und Gewicht mit 3D-Modellen und Schmierblatt: Trapez mit Schotter, Quader, Zylinder, Kegel, Pyramide und mehr. Dazu das Quiz mit 10 Fragen.',
    tag: 'Quiz',
    icon: 'cube-outline',
    link: '/zusatz/volumen',
    image: 'assets/bilder/volumen-trapezprofil.svg',
    imageCredit: 'Eigene Grafik',
  },
  {
    id: 'quiz-prozentrechnung',
    title: 'Prozentrechnung',
    description: 'Prozentaufgaben leicht bis schwer mit Schmierblatt: Rabatt, MwSt, Zuschlag, Rückrechnung, Neigung in ‰ – plus freier Rechner.',
    tag: 'Quiz',
    icon: 'calculator-outline',
    link: '/zusatz/prozentrechnung',
    image: 'assets/bilder/prozentrechnung-diagramm.svg',
    imageCredit: 'Eigene Grafik',
  },
  {
    id: 'quiz-materialrechner',
    title: 'Materialrechner',
    description: 'Unbegrenzt neue Rechenaufgaben zu Volumen, Materialgewicht und Schotterbedarf, in 3 Schwierigkeitsgraden.',
    icon: 'scale-outline',
    tag: 'Quiz',
    link: '/zusatz/materialrechner',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Loading_bay_at_Hakkila_rail_yard_in_Vantaa%2C_Finland%2C_2021.jpg?width=900',
    imageCredit: 'Coen, CC BY-SA 4.0, via Wikimedia Commons',
  },
  {
    id: 'quiz-weichenrechner',
    title: 'Weichengeometrie-Rechner',
    description: 'Neigung, Weichenwinkel, Zungenlänge und überschlägige Weichenlänge selbst berechnen.',
    icon: 'git-network-outline',
    tag: 'Quiz',
    link: '/zusatz/weichenrechner',
    image: 'assets/bilder/weichenrechner-diagramm.svg',
    imageCredit: 'Eigene Grafik',
  },
  {
    id: 'quiz-schienendehnung',
    title: 'Schienenausdehnungs-Rechner',
    description: 'Thermische Längenänderung von Schienenstahl und Lückenschluss bei Erwärmung berechnen.',
    icon: 'thermometer-outline',
    tag: 'Quiz',
    link: '/zusatz/schienendehnung',
    image: 'assets/bilder/schienendehnung-diagramm.svg',
    imageCredit: 'Eigene Grafik',
  },
  {
    id: 'quiz-schotterbett',
    title: 'Schotterberechnung',
    description: 'Prüfungsnahe Schotter-Aufgaben mit Schottertabelle, Zeichenfläche und Lösungen: Schwellenanzahl, Schotterbedarf und Wagenanzahl.',
    icon: 'layers-outline',
    tag: 'Quiz',
    link: '/zusatz/schotterbett',
    geprueft: true,
    image: 'assets/bilder/schotterbett-diagramm.svg',
    imageCredit: 'Eigene Grafik',
  },
  {
    id: 'quiz-lernfortschritt',
    title: 'Lernfortschritt',
    description: 'Alle Module auf einen Blick — beantwortete Fragen, Trefferquote und Bestwerte.',
    icon: 'stats-chart-outline',
    tag: 'Uebersicht',
    link: '/zusatz/lernfortschritt',
    image: 'assets/bilder/lernfortschritt-diagramm.svg',
    imageCredit: 'Eigene Grafik',
  },
  {
    id: 'quiz-glossar',
    title: 'Fachbegriffe-Glossar',
    description: 'Über 50 Begriffe aus Oberbau, Trassierung, Weichen, Kleineisen und Arbeitssicherheit zum Nachschlagen.',
    icon: 'book-outline',
    tag: 'Uebersicht',
    link: '/zusatz/glossar',
    image: 'assets/bilder/glossar-diagramm.svg',
    imageCredit: 'Eigene Grafik',
  },
  {
    id: 'app-bibliothek',
    title: 'Gleisbau-Bibliothek',
    description: 'Die Suchmaschine nur für Gleisbau: Glossar, Quiz-Wissen, Formeln, Kleineisen und Recherche-Funde mit Quelle durchsuchen.',
    icon: 'library-outline',
    tag: 'Uebersicht',
    link: '/bibliothek',
  },
];

export const SPIELE_TILES: QuizTile[] = [
  {
    id: 'spiel-nivellierlatte',
    title: 'Nivellierlatte ablesen',
    description: 'Wert an der Latte ablesen und eintragen — richtig, wenn nah genug am echten Wert.',
    tag: 'Spiel',
    icon: 'analytics-outline',
    link: '/zusatz/nivellierlatte',
    geprueft: true,
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Nivellierlatte-einfach.JPG?width=900',
    imageCredit: 'Wurzeltee, CC BY-SA 3.0, via Wikimedia Commons',
  },
  {
    id: 'spiel-schienenmesser',
    title: 'Schienenkopf-Verschleissmesser',
    description: 'Geraet auf das Profil einstellen, Messfuehler zustellen und Hoehen- sowie Seitenverschleiss ablesen.',
    tag: 'Spiel',
    icon: 'git-compare-outline',
    link: '/zusatz/schienenmesser',
    image: 'assets/bilder/schienenmesser-diagramm.svg',
    imageCredit: 'Eigene Grafik',
  },
  {
    id: 'spiel-schienenraten',
    title: 'Schienen erkennen',
    description: 'Schienenform und -profil am Querschnitt erkennen, dann die Masse selbst eintragen.',
    tag: 'Spiel',
    icon: 'shapes-outline',
    link: '/zusatz/schienenraten',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Schienenformen_der_Stra%C3%9Fenbahn_Leipzig.jpg?width=900',
    imageCredit: 'Falk2, CC BY-SA 3.0, via Wikimedia Commons',
  },
  {
    id: 'spiel-kleineisen',
    title: 'Kleineisen zusammenstellen',
    description: 'Rippenplatte, Schwellenschraube, Hakenschraube und Co.: Kleineisen je Schwelle selbst zusammenstellen, Stückliste nachschlagen und Bedarf berechnen.',
    tag: 'Spiel',
    icon: 'construct-outline',
    link: '/zusatz/kleineisen',
    image: 'assets/bilder/kleineisen-diagramm.svg',
    imageCredit: 'Eigene Grafik',
  },
  {
    id: 'spiel-tycoon',
    title: 'Gleisbau Tycoon',
    description: 'Baue dein Streckennetz, vermiete Züge, behebe Störungen mit Fachwissen — mit Rangliste und Netz-Ansicht.',
    tag: 'Spiel',
    icon: 'train-outline',
    link: '/zusatz/tycoon',
    image: 'assets/bilder/quizduell-diagramm.svg',
    imageCredit: 'Eigene Grafik',
  },
  {
    id: 'spiel-quizduell',
    title: 'Quiz-Duell',
    description: 'Duellmodus: sieh, wer gerade in welcher Kategorie sucht, und tritt gegen andere Azubis an – gleiche Fragen, Sieger landet im Profil.',
    tag: 'Spiel',
    icon: 'people-outline',
    link: '/zusatz/quizduell',
    image: 'assets/bilder/quizduell-diagramm.svg',
    imageCredit: 'Eigene Grafik',
  },
  {
    id: 'spiel-quizshow',
    title: 'Quiz-Show für Vorträge',
    description: 'Fragen mit Bildern am Beamer zeigen, vom Tablet aus steuern – mit Spannung, Klängen und Finalrunde.',
    tag: 'Vortrag',
    icon: 'tv-outline',
    link: '/zusatz/quizshow',
  },
  {
    id: 'spiel-baumaschinen',
    title: 'Baumaschinen erkennen',
    description: 'Stopfmaschine, Schienenschleifzug, Gleisbaukran und mehr am Foto erkennen.',
    tag: 'Spiel',
    icon: 'construct-outline',
    link: '/zusatz/baumaschinen',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/01%20582%20SIG-Stopfmaschine.jpg?width=900',
    imageCredit: 'Falk2, CC BY-SA 3.0, via Wikimedia Commons',
  },
];

/** Wissenstests — die zehn Themenquizze, didaktisch von Grundlagen zu Spezialthemen sortiert. */
export const WISSENSTEST_TILES: QuizTile[] = [
    {
      id: 'themenquiz-grundlagen',
      title: 'Gleisbau-Grundlagen',
      description: 'Aufbau Eisenbahngleis, Oberbau, Unterbau und Aufgaben des Gleisbauers.',
      tag: 'Grundlagen',
      icon: 'school-outline',
      link: '/themenquiz/grundlagen',
      topicId: 'grundlagen',
      questionCount: 26,
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Gleisbau_in_Schoenberg_(1).jpg?width=900',
      imageCredit: 'Siegbert Brey (Snoopy1964), CC BY-SA 4.0, via Wikimedia Commons',
    },
    {
      id: 'themenquiz-spurweite',
      title: 'Spurweite und Gleisgeometrie',
      description: 'EBO Spurweite, Regelspur 1435 mm, Gleisbogen, Ueberhoehung.',
      tag: 'Geometrie',
      icon: 'resize-outline',
      link: '/themenquiz/spurweite',
      topicId: 'spurweite',
      questionCount: 20,
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Track_gauges_01.jpg?width=900',
      imageCredit: 'Unnerving duck, CC BY-SA 4.0, via Wikimedia Commons',
    },
    {
      id: 'themenquiz-schiene',
      title: 'Schienen',
      description: 'Schienenaufbau, Profil, Waermeausdehnung, verschweisstes Gleis.',
      tag: 'Schiene',
      icon: 'remove-outline',
      link: '/themenquiz/schiene',
      topicId: 'schiene',
      questionCount: 19,
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Thermite_rail_welding_33.jpg?width=900',
      imageCredit: 'Cjp24, CC BY-SA 4.0, via Wikimedia Commons',
    },
    {
      id: 'themenquiz-schwellen',
      title: 'Schwellen',
      description: 'Aufgabe, Arten, Lastverteilung und Spurhaltung.',
      tag: 'Schwellen',
      icon: 'reorder-four-outline',
      link: '/themenquiz/schwellen',
      topicId: 'schwellen',
      questionCount: 34,
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/R%C3%A1kosrendez%C5%91_train_station%2C_sleepers%2C_2020_Zugl%C3%B3.jpg?width=900',
      imageCredit: 'Globetrotter19, CC BY-SA 3.0, via Wikimedia Commons',
    },
    {
      id: 'themenquiz-bettung',
      title: 'Bettung und Schotter',
      description: 'Gleisschotter, Lastverteilung, Entwaesserung, Bettungsquerschnitt, Untergrund und Planum.',
      tag: 'Bettung',
      icon: 'layers-outline',
      link: '/themenquiz/bettung',
      topicId: 'bettung',
      questionCount: 41,
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Workers_manually_levelling_gravel_(Ballast)_in_the_railway_track%2C_Tamil_Nadu_01.jpg?width=900',
      imageCredit: 'PJeganathan, CC BY-SA 4.0, via Wikimedia Commons',
    },
    {
      id: 'themenquiz-kleineisen',
      title: 'Schienenbefestigung und Kleineisen',
      description: 'Spannklemme, Zwischenlage, Rippenplatte und weitere Kleineisen.',
      tag: 'Kleineisen',
      icon: 'construct-outline',
      link: '/themenquiz/kleineisen',
      topicId: 'kleineisen',
      questionCount: 39,
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Clamp_4401.jpg?width=900',
      imageCredit: 'Chris Light, CC BY-SA 4.0, via Wikimedia Commons',
    },
    {
      id: 'themenquiz-handwerkzeuge',
      title: 'Handwerkzeuge im Gleisbau',
      description: 'Gleiswinde, Schienenheber, Schottergabel und Sicherheit.',
      tag: 'Werkzeuge',
      icon: 'hammer-outline',
      link: '/themenquiz/handwerkzeuge',
      topicId: 'handwerkzeuge',
      questionCount: 22,
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/SOUTHERN_RAILWAY_RIGHT-OF-WAY_WORK_CREW_JACK_UP_A_RAIL_THEY_ARE_REMOVING_OLD_TIES_AND_REPLACING_THEM_WITH_NEW_ONES..._-_NARA_-_556898.jpg?width=900',
      imageCredit: 'US-Bundesbehoerde (NARA), gemeinfrei',
    },
    {
      id: 'themenquiz-kleingeraete',
      title: 'Kleingeraete und Maschinen',
      description: 'Schienenbohrmaschine, Trennschleifmaschine und Sicherheit.',
      tag: 'Geraete',
      icon: 'cog-outline',
      link: '/themenquiz/kleingeraete',
      topicId: 'kleingeraete',
      questionCount: 20,
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Work_on_the_railway_line_-_fitting_a_fishplate_-_geograph.org.uk_-_1754311.jpg?width=900',
      imageCredit: 'Evelyn Simak, CC BY-SA 2.0, via Wikimedia Commons/Geograph',
    },
    {
      id: 'themenquiz-messmittel',
      title: 'Messmittel und Vermessung',
      description: 'Spurweitenmessgeraet, Nivelliergeraet, Pfeilhoehe und Temperatur.',
      tag: 'Messen',
      icon: 'speedometer-outline',
      link: '/themenquiz/messmittel',
      topicId: 'messmittel',
      questionCount: 21,
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Measurement_Trolley_832.jpg?width=900',
      imageCredit: 'Chen Melling, CC BY-SA 4.0, via Wikimedia Commons',
    },
    {
      id: 'themenquiz-arbeitssicherheit',
      title: 'Arbeitssicherheit im Gleisbereich',
      description: 'Selbstsicherung, Fremdsicherung, Raeumzeit, Gefahrenraum, Warnkleidung.',
      tag: 'Sicherheit',
      icon: 'shield-checkmark-outline',
      link: '/themenquiz/arbeitssicherheit',
      topicId: 'arbeitssicherheit',
      questionCount: 20,
      image: 'assets/bilder/arbeitssicherheit-diagramm.svg',
      imageCredit: 'Eigene Grafik',
    },
];

/** Gleisbau-spezifische Lernfelder (LF10-14) — der Fokus der App. */
export const GLEISBAU_LERNFELD_TILES: QuizTile[] = [
    {
      id: 'lernfeld-lf10',
      title: 'Gleisanlagen neu bauen',
      description: 'Lernfeld 10, Jahr 2: Gleisaufbau, Schotter, Schwellen, Schienen.',
      tag: 'Jahr 2',
      icon: 'train-outline',
      link: '/themenquiz/lf10',
      topicId: 'lf10',
      questionCount: 24,
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Gleisbau_in_Probsteierhagen_(1).jpg?width=900',
      imageCredit: 'Siegbert Brey (Snoopy1964), CC BY-SA 4.0, via Wikimedia Commons',
    },
    {
      id: 'lernfeld-lf11',
      title: 'Gleisboegen herstellen und einmessen',
      description: 'Lernfeld 11, Jahr 3: Vermessung, Gleislage, Radien.',
      tag: 'Jahr 3',
      icon: 'analytics-outline',
      link: '/themenquiz/lf11',
      topicId: 'lf11',
      questionCount: 23,
      image: 'assets/bilder/gleisbogen-diagramm.svg',
      imageCredit: 'Eigene Grafik',
    },
    {
      id: 'lernfeld-lf12',
      title: 'Weichen montieren und einmessen',
      description: 'Lernfeld 12, Jahr 3: Weichenarten, Einbau, Kontrolle.',
      tag: 'Jahr 3',
      icon: 'git-branch-outline',
      link: '/themenquiz/lf12',
      topicId: 'lf12',
      questionCount: 23,
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/New_point_motor.jpg?width=900',
      imageCredit: 'Phil Sangwell, CC BY 2.0, via Wikimedia Commons',
    },
    {
      id: 'lernfeld-lf13',
      title: 'Weichen bauen und instand halten',
      description: 'Lernfeld 13, Jahr 3: Weichenaufbau, Instandhaltung, sichere Weichenarbeit.',
      tag: 'Jahr 3',
      icon: 'git-network-outline',
      link: '/themenquiz/lf13',
      topicId: 'lf13',
      questionCount: 24,
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Weichenheizung.JPG?width=900',
      imageCredit: 'Fabian Grunder, CC BY-SA 3.0, via Wikimedia Commons',
    },
    {
      id: 'lernfeld-lf14',
      title: 'Sonderbauformen und besondere Gleisanlagen',
      description: 'Lernfeld 14, Jahr 3: Sonderbauformen, Bahnuebergaenge, feste Fahrbahn.',
      tag: 'Jahr 3',
      icon: 'extension-puzzle-outline',
      link: '/themenquiz/lf14',
      topicId: 'lf14',
      questionCount: 24,
      image: 'assets/bilder/sonderbauformen-diagramm.svg',
      imageCredit: 'Eigene Grafik',
    },
];

/** Allgemeines Lernfeld 1 (Baustelle, Sicherheit) -- fuer alle Bauberufe gleich. */
/** Weitere Multiple-Choice-Apps (aus „Rechner & Trainer“ / „Spiele“ hierher verschoben, Tim 2026-11-15). IDs unverändert (Status/Sterne). */
export const MC_ZUSATZ_TILES: QuizTile[] = [
  {
    id: 'quiz-nivellieren',
    title: 'Nivellieren im Gleisbau',
    description: 'Wissen zum Nivellieren im Gleisbau abfragen — Aufbau, Messen und Kontrolle.',
    tag: 'Quiz',
    icon: 'trending-up-outline',
    link: '/zusatz/nivellieren',
    image: 'assets/bilder/nivellieren-diagramm.svg',
    imageCredit: 'Eigene Grafik',
  },
  {
    id: 'quiz-gesamtquiz',
    title: 'Gesamtquiz alle Module',
    description: 'Alle Gleisbau-Fragen gemischt: Themen, Lernfelder 10–14 und Nivellieren.',
    icon: 'trophy-outline',
    tag: 'Quiz',
    link: '/zusatz/gesamtquiz',
    image: 'assets/bilder/gesamtquiz-diagramm.svg',
    imageCredit: 'Eigene Grafik',
  },
  {
    id: 'quiz-pruefungssimulation',
    title: 'Prüfungssimulation',
    description: 'Gemischtes Quiz über alle Lernfelder mit Timer, kein Sofort-Feedback — wie in einer echten Prüfung.',
    icon: 'timer-outline',
    tag: 'Quiz',
    link: '/zusatz/pruefungssimulation',
    image: 'assets/bilder/pruefungssimulation-diagramm.svg',
    imageCredit: 'Eigene Grafik',
  },
];

/** Startseiten-Ordner „Multiple Choice Gleisbau“ (Tim 2026-11-15): alle Quiz-/Multiple-Choice-Apps zum Gleisbau. */
export const MULTIPLE_CHOICE_TILES: QuizTile[] = [...WISSENSTEST_TILES, ...GLEISBAU_LERNFELD_TILES, ...MC_ZUSATZ_TILES];

/** Startseiten-Ordner „Trassenplan“ (Tim 2026-11-15: eigene Gruppe). ID unverändert. */
export const TRASSENPLAN_TILES: QuizTile[] = [
    {
      id: 'themenquiz-trassenplan',
      title: 'Trassenplan',
      description: 'Plan-Generator, Pfeilhöhen und Überhöhungen rechnen und im Plan eintragen, Quiz und Zuordnen.',
      tag: 'Planung',
      icon: 'map-outline',
      link: '/zusatz/trassenplan',
      topicId: 'trassenplan',
      questionCount: 23,
      image: 'assets/bilder/trassenplan-diagramm.svg',
      imageCredit: 'Eigene Grafik',
    },
];

/** LF01–09: seit 2026-11-15 ausgeblendet (Tim: „erstmal raus“) – Daten bleiben, keine Kachel mehr. */
export const BAUBERUFE_TILES: QuizTile[] = [
    {
      id: 'lernfeld-lf01',
      title: 'Baustellen einrichten',
      description: 'Lernfeld 1, Jahr 1: Sicherheit, Organisation, Baustelleneinrichtung.',
      tag: 'Jahr 1',
      icon: 'shield-checkmark-outline',
      link: '/themenquiz/lf01',
      topicId: 'lf01',
      questionCount: 72,
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Baustelle_HafenCity_2101-0036.jpg?width=900',
      imageCredit: 'Mozzihh (Henning Sidow), CC BY-SA 4.0, via Wikimedia Commons',
    },
];

/** Berufsschule – Formelsammlung lernen: Formelfinder, Gemischte Prüfung, Nachschlagen + alle 17 Themen-Apps als eigene Kacheln (einzeln prüf-/freigebbar; Hub-Kachel entfernt, Tim 2026-11-11). */
export const BERUFSSCHULE_TILES: QuizTile[] = [
  {
    id: 'formelsammlung-formelfinder',
    title: 'Formelquiz',
    description: 'Aufgabe lesen, durch die Formelsammlung blättern und die passende Formel antippen – wie in der Prüfung.',
    tag: 'Formelsammlung',
    icon: 'book-outline',
    link: '/berufsschule/formelsammlung/formelquiz',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
  {
    id: 'formelsammlung-pruefung',
    title: 'Gemischte Prüfung',
    description: 'Aufgaben aus allen Formelsammlungs-Themen gemischt auf Zeit, mit Auswertung.',
    tag: 'Formelsammlung',
    icon: 'timer-outline',
    link: '/berufsschule/formelsammlung/pruefung',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
  {
    id: 'formelsammlung-nachschlagen',
    title: 'Formeln nachschlagen',
    description: 'Alle Formeln der Berufsschul-Formelsammlung durchsuchen und nach Kapitel filtern.',
    tag: 'Formelsammlung',
    icon: 'library-outline',
    link: '/berufsschule/formelsammlung/nachschlagen',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
  {
    id: 'formelsammlung-pfeilhoehe',
    title: 'Pfeilhöhe',
    description: 'Gleisbögen mit der Sehne überprüfen: hf = ls²/(8r) und a·b/(2r) – erklären, rechnen, üben, Prüfung.',
    tag: 'Kapitel 01',
    icon: 'analytics-outline',
    link: '/berufsschule/formelsammlung/pfeilhoehe',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
  {
    id: 'formelsammlung-kreisbogen',
    title: 'Kreisbogen von der x-Achse',
    description: 'Ordinaten y genau und mit Näherung – wann ist die Näherung erlaubt?',
    tag: 'Kapitel 02',
    icon: 'radio-button-off-outline',
    link: '/berufsschule/formelsammlung/kreisbogen',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
  {
    id: 'formelsammlung-uebergangsbogen',
    title: 'Übergangsbogen abstecken',
    description: 'Kubische Parabel: Ordinaten y entlang des Übergangsbogens.',
    tag: 'Kapitel 03',
    icon: 'trending-up-outline',
    link: '/berufsschule/formelsammlung/uebergangsbogen',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
  {
    id: 'formelsammlung-ausrundung',
    title: 'Ausrunden von Neigungswechseln',
    description: 'Ausrundungsradius, Tangentenlänge, Kuppe oder Wanne, Absteckmaß y.',
    tag: 'Kapitel 04',
    icon: 'git-commit-outline',
    link: '/berufsschule/formelsammlung/ausrundung',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
  {
    id: 'formelsammlung-gleisverziehung',
    title: 'Gleisverziehungen',
    description: 'S-Verziehung mit und ohne Zwischengerade.',
    tag: 'Kapitel 05',
    icon: 'swap-horizontal-outline',
    link: '/berufsschule/formelsammlung/gleisverziehung',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
  {
    id: 'formelsammlung-temperatur',
    title: 'Temperatur und Kräfte im Gleis',
    description: 'Längenänderung, Spannung und Kraft in der Schiene.',
    tag: 'Kapitel 06',
    icon: 'thermometer-outline',
    link: '/berufsschule/formelsammlung/temperatur',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
  {
    id: 'formelsammlung-atmend',
    title: 'Atmendes Gleisende',
    description: 'Länge des atmenden Bereichs aus Längskraft und Verschiebewiderstand.',
    tag: 'Kapitel 06',
    icon: 'pulse-outline',
    link: '/berufsschule/formelsammlung/atmend',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
  {
    id: 'formelsammlung-fahrzeugkraefte',
    title: 'Kräfte am Fahrzeug',
    description: 'Fliehkraft, Hangabtriebskraft und Vertikalkraft.',
    tag: 'Kapitel 07-09',
    icon: 'speedometer-outline',
    link: '/berufsschule/formelsammlung/fahrzeugkraefte',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
  {
    id: 'formelsammlung-querbeschleunigung',
    title: 'Querbeschleunigung',
    description: 'Freie Seitenbeschleunigung aus v, r und Überhöhung.',
    tag: 'Kapitel 10',
    icon: 'navigate-outline',
    link: '/berufsschule/formelsammlung/querbeschleunigung',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
  {
    id: 'formelsammlung-weichen',
    title: 'Weichen',
    description: 'Zulässige Geschwindigkeit und Zwischengerade in Gleisverbindungen.',
    tag: 'Kapitel 11-12',
    icon: 'git-branch-outline',
    link: '/berufsschule/formelsammlung/weichen',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
  {
    id: 'formelsammlung-ueberhoehung',
    title: 'Überhöhung',
    description: 'u0, Regelüberhöhung, Mindestüberhöhung, Fehlbetrag – und Radius umgestellt.',
    tag: 'Kapitel 13-15',
    icon: 'reorder-three-outline',
    link: '/berufsschule/formelsammlung/ueberhoehung',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
  {
    id: 'formelsammlung-rampen',
    title: 'Überhöhungsrampen',
    description: 'Rampenlänge und Rampenneigung 1 : m gegen Tabelle 7 prüfen.',
    tag: 'Kapitel 16-17',
    icon: 'trending-up-outline',
    link: '/berufsschule/formelsammlung/rampen',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
  {
    id: 'formelsammlung-rampenverlauf',
    title: 'Überhöhung entlang der Rampe',
    description: 'ux an jedem Punkt der geraden und S-förmigen Rampe.',
    tag: 'Kapitel 18',
    icon: 'stats-chart-outline',
    link: '/berufsschule/formelsammlung/rampenverlauf',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
  {
    id: 'formelsammlung-kruemmung',
    title: 'Krümmung und Ruck-Kriterium',
    description: 'Ist ein Übergangsbogen nötig? Entscheidung mit Rechenweg.',
    tag: 'Kapitel 19-20',
    icon: 'help-circle-outline',
    link: '/berufsschule/formelsammlung/kruemmung',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
  {
    id: 'formelsammlung-uebergangslaenge',
    title: 'Mindestlänge Übergangsbogen',
    description: 'Klothoide, Bloss und Schramm im Vergleich.',
    tag: 'Kapitel 21',
    icon: 'bar-chart-outline',
    link: '/berufsschule/formelsammlung/uebergangslaenge',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
  {
    id: 'formelsammlung-zweiggleis',
    title: 'Zweiggleisradius bei Weichen',
    description: 'Innenbogen- und Außenbogenweiche.',
    tag: 'Kapitel 22-23',
    icon: 'git-network-outline',
    link: '/berufsschule/formelsammlung/zweiggleis',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
  {
    id: 'formelsammlung-rampenvolumen',
    title: 'Rampenvolumen im Erdbau',
    description: 'Rampe gegen lotrechte Wand: Zerlegung in Körper und Kurzformel.',
    tag: 'Kapitel A',
    icon: 'cube-outline',
    link: '/berufsschule/formelsammlung/rampenvolumen',
    geprueft: true, // Freigabe 2026-11-15 nach Durchrechnung aller Apps/Modi/Stufen (docs/formelsammlung-freigabe)
  },
];

const ALLE_KATALOG_TILES: QuizTile[] = [
  ...RECHENTRAINER_TILES,
  ...SPIELE_TILES,
  ...WISSENSTEST_TILES,
  ...GLEISBAU_LERNFELD_TILES,
  ...BAUBERUFE_TILES,
  ...BERUFSSCHULE_TILES,
  ...MC_ZUSATZ_TILES,
  ...TRASSENPLAN_TILES,
];

/** Alle lokal gehosteten Kachel-Bilder (assets/...), fuer den Offline-Download. */
export function lokaleKachelBilder(): string[] {
  return [...new Set(
    ALLE_KATALOG_TILES
      .map(t => t.image)
      .filter((img): img is string => !!img && !img.startsWith('http')),
  )];
}

/** Ordner „Mehr“ auf der Startseite. */
export const MEHR_TILES: QuizTile[] = [
  { id: 'app-modelle', title: '3D-Modelle', description: 'Loks, Wagen und Gleise in 3D ansehen, Gleis-Diorama.', tag: 'App', icon: 'cube-outline', link: '/modelle' },
  { id: 'app-offline', title: 'Offline nutzen', description: 'Inhalte für den Betrieb ohne Internet laden.', tag: 'App', icon: 'cloud-offline-outline', link: '/offline' },
];
export const FORUM_TILE: QuizTile = { id: 'app-forum', title: 'Forum', description: 'Austausch mit anderen Lernenden.', tag: 'Community', icon: 'chatbubbles-outline', link: '/forum' };

/** Alle Kacheln der Startseite (für Status/Sichtbarkeit und die Gast-Sperre). */
export function alleAppTiles(): QuizTile[] {
  return [...SPIELE_TILES, ...RECHENTRAINER_TILES, ...BERUFSSCHULE_TILES, ...MULTIPLE_CHOICE_TILES, ...TRASSENPLAN_TILES, FORUM_TILE, ...MEHR_TILES];
}
