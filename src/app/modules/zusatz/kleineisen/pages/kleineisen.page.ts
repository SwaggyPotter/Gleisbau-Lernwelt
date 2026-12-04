import { Component } from '@angular/core';
import { ProfilSyncService } from '../../../../core/auth/services/profil-sync.service';
import {
  ARTEN,
  FAMILIEN,
  KLEINEISEN_SETS,
  KleineisenSet,
  SetPosition,
  TEILE,
  Teil,
  TeilArt,
  artIndex,
  positionKurz,
  positionName,
  positionWofuer,
} from '../data/kleineisen-sets';
import { BildTreffer, ausblendFilterSetzen, bestaetigteBilderSetzen, bilderFuerTeil } from '../data/kleineisen-bilder';
import { BildAusblendenService } from '../../../../core/quiz-aenderungen/bild-ausblenden.service';
import { KleineisenBilderApiService } from '../data/kleineisen-bilder-api.service';

type Modus = 'zusammenstellen' | 'stueckliste' | 'bedarf' | 'bauteile';

interface Auswahl {
  teil: Teil;
  jeSchwelle: number;
}

type Status = 'richtig' | 'menge' | 'falsch' | 'doppelt';

interface Bewertung {
  status: Status;
  sollJeSchwelle: number | null;
}

interface RegalGruppe {
  art: TeilArt;
  name: string;
  teile: Teil[];
}

interface BedarfFrage {
  position: SetPosition;
  eingabe: number | null;
  richtig: boolean | null;
}

const MODUL_KEY = 'zusatz:kleineisen';

@Component({
  selector: 'app-kleineisen',
  templateUrl: './kleineisen.page.html',
  styleUrls: ['./kleineisen.page.scss'],
  standalone: false,
})
export class KleineisenPage {
  readonly sets = KLEINEISEN_SETS;
  readonly familien = FAMILIEN.map((f) => ({ name: f, sets: KLEINEISEN_SETS.filter((s) => s.familie === f) }));
  modus: Modus = 'zusammenstellen';
  punkte: Record<Modus, { richtig: number; versuche: number }> = {
    zusammenstellen: { richtig: 0, versuche: 0 },
    stueckliste: { richtig: 0, versuche: 0 },
    bedarf: { richtig: 0, versuche: 0 },
    bauteile: { richtig: 0, versuche: 0 },
  };

  // ---- Bauteile mit Bildern ----
  galerie = this.galerieBauen();
  mitBild = 0;
  mitGenauemBild = 0;
  readonly anzahlTeile = TEILE.length;
  /** Großansicht: Bilder eines Teils, aktuelles Bild */
  zoom: { titel: string; bilder: BildTreffer[]; index: number } | null = null;

  // ---- Zusammenstellen ----
  setId = this.zufallsSet().id;
  regal: RegalGruppe[] = [];
  auswahl: Auswahl[] = [];
  bewertung: Map<string, Bewertung> | null = null;
  fehlend: SetPosition[] = [];
  loesungSichtbar = false;

  // ---- Stückliste ----
  listeSetId = KLEINEISEN_SETS[0].id;
  schwellenAnzahl: number | null = 100;

  // ---- Bedarf ----
  bedarfSet!: KleineisenSet;
  bedarfSchwellen = 0;
  bedarfFragen: BedarfFrage[] = [];
  bedarfAusgewertet = false;

  readonly positionKurz = positionKurz;
  readonly positionName = positionName;
  readonly positionWofuer = positionWofuer;

  constructor(
    private readonly bilderApi: KleineisenBilderApiService,
    private readonly bildAusblenden: BildAusblendenService,
  ) {
    ausblendFilterSetzen((url) => this.bildAusblenden.istAusgeblendet(url));
    this.bildAusblenden.geaendert$.subscribe(() => {
      this.galerie = this.galerieBauen();
      this.bilderZaehlen();
    });
    this.bilderZaehlen();
    this.neuesZusammenstellen();
    this.neueBedarfsAufgabe();
    // vom Admin bestätigte Bildvorschläge dazuholen (2026-11-24)
    this.bilderApi.bestaetigte().subscribe((bilder) => {
      if (!bilder.length) return;
      bestaetigteBilderSetzen(bilder);
      this.galerie = this.galerieBauen();
      this.bilderZaehlen();
    });
  }

  private galerieBauen() {
    return ARTEN.map((a) => ({
      name: a.name,
      wofuer: a.wofuer,
      teile: TEILE.filter((t) => t.art === a.id).map((teil) => ({ teil, bilder: bilderFuerTeil(teil.id, teil.art) })),
    })).filter((g) => g.teile.length > 0);
  }

  private bilderZaehlen(): void {
    this.mitBild = TEILE.filter((t) => bilderFuerTeil(t.id, t.art).length > 0).length;
    this.mitGenauemBild = TEILE.filter((t) => bilderFuerTeil(t.id, t.art).some((b) => b.genau)).length;
  }

  setModus(m: Modus): void {
    this.modus = m;
  }

  private zufallsSet(): KleineisenSet {
    // Zufallsaufgaben nur mit fachlich geprüften Mengen (BSI-Sets sind abgeleitet, siehe kleineisen-sets.ts)
    const geprueft = this.sets.filter((x) => x.ausVorlage);
    const pool = geprueft.length ? geprueft : this.sets;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // ===================== Zusammenstellen =====================

  get aktivesSet(): KleineisenSet {
    return this.sets.find((s) => s.id === this.setId) ?? this.sets[0];
  }

  neuesZusammenstellen(): void {
    this.auswahl = [];
    this.bewertung = null;
    this.fehlend = [];
    this.loesungSichtbar = false;
    this.regal = ARTEN.map((a) => ({
      art: a.id,
      name: a.name,
      teile: this.mische(TEILE.filter((t) => t.art === a.id)),
    })).filter((g) => g.teile.length > 0);
  }

  zufallsAuftrag(): void {
    let neu = this.zufallsSet();
    if (this.sets.length > 1) while (neu.id === this.setId) neu = this.zufallsSet();
    this.setId = neu.id;
    this.neuesZusammenstellen();
  }

  istGewaehlt(teil: Teil): boolean {
    return this.auswahl.some((a) => a.teil.id === teil.id);
  }

  teilUmschalten(teil: Teil): void {
    if (this.bewertung) return;
    const i = this.auswahl.findIndex((a) => a.teil.id === teil.id);
    if (i >= 0) {
      this.auswahl.splice(i, 1);
    } else {
      this.auswahl.push({ teil, jeSchwelle: 2 });
      this.auswahl.sort((x, y) => artIndex(x.teil.art) - artIndex(y.teil.art));
    }
  }

  menge(a: Auswahl, delta: number): void {
    if (this.bewertung) return;
    a.jeSchwelle = Math.max(1, Math.min(40, a.jeSchwelle + delta));
  }

  pruefen(): void {
    const set = this.aktivesSet;
    const bew = new Map<string, Bewertung>();
    const belegt = new Set<SetPosition>();
    for (const a of this.auswahl) {
      const p = set.positionen.find((x) => x.teile.includes(a.teil.id));
      if (!p) {
        bew.set(a.teil.id, { status: 'falsch', sollJeSchwelle: null });
      } else if (belegt.has(p)) {
        // zweite Alternative derselben Position: nur eine davon wird gebraucht
        bew.set(a.teil.id, { status: 'doppelt', sollJeSchwelle: null });
      } else {
        belegt.add(p);
        const soll = p.jeAuflager * 2;
        bew.set(a.teil.id, { status: soll === a.jeSchwelle ? 'richtig' : 'menge', sollJeSchwelle: soll });
      }
    }
    this.bewertung = bew;
    this.fehlend = set.positionen.filter((p) => !belegt.has(p));
    const ok = this.allesRichtig;
    this.punkte.zusammenstellen.versuche++;
    if (ok) this.punkte.zusammenstellen.richtig++;
    ProfilSyncService.lokalZaehlen(MODUL_KEY, ok);
  }

  get allesRichtig(): boolean {
    return !!this.bewertung && this.fehlend.length === 0
      && [...this.bewertung.values()].every((b) => b.status === 'richtig');
  }

  get anzahlRichtig(): number {
    return this.bewertung ? [...this.bewertung.values()].filter((b) => b.status === 'richtig').length : 0;
  }

  bewertungVon(teil: Teil): Bewertung | undefined {
    return this.bewertung?.get(teil.id);
  }

  nochmal(): void {
    this.bewertung = null;
    this.fehlend = [];
  }

  // ===================== Stückliste =====================

  get listeSet(): KleineisenSet {
    return this.sets.find((s) => s.id === this.listeSetId) ?? this.sets[0];
  }

  summeJeSchwelle(set: KleineisenSet): number {
    return set.positionen.reduce((s, p) => s + p.jeAuflager * 2, 0);
  }

  private anzahl(): number | null {
    const n = this.schwellenAnzahl;
    if (n === null || n === undefined || !Number.isFinite(n) || n < 0) return null;
    return Math.round(n);
  }

  gesamt(p: SetPosition): number | null {
    const n = this.anzahl();
    return n === null ? null : n * p.jeAuflager * 2;
  }

  summeGesamt(set: KleineisenSet): number | null {
    const n = this.anzahl();
    return n === null ? null : n * this.summeJeSchwelle(set);
  }

  // ===================== Bedarf =====================

  neueBedarfsAufgabe(): void {
    this.bedarfSet = this.zufallsSet();
    const auswahl = [10, 12, 15, 20, 24, 25, 30, 40, 50, 60, 75, 80, 100, 120, 150, 200, 250, 300];
    this.bedarfSchwellen = auswahl[Math.floor(Math.random() * auswahl.length)];
    this.bedarfFragen = this.mische(this.bedarfSet.positionen)
      .slice(0, 3)
      .map((position) => ({ position, eingabe: null, richtig: null }));
    this.bedarfAusgewertet = false;
  }

  bedarfSoll(f: BedarfFrage): number {
    return this.bedarfSchwellen * f.position.jeAuflager * 2;
  }

  get bedarfAllesAusgefuellt(): boolean {
    return this.bedarfFragen.every((f) => f.eingabe !== null && f.eingabe !== undefined && `${f.eingabe}` !== '');
  }

  bedarfPruefen(): void {
    for (const f of this.bedarfFragen) {
      f.richtig = Number(f.eingabe) === this.bedarfSoll(f);
      this.punkte.bedarf.versuche++;
      if (f.richtig) this.punkte.bedarf.richtig++;
      ProfilSyncService.lokalZaehlen(MODUL_KEY, f.richtig);
    }
    this.bedarfAusgewertet = true;
  }

  // ===================== Bilder =====================

  /** Bilder zu einer Position der Stückliste (bei Alternativen die des ersten Teils mit Bild) */
  positionBilder(p: SetPosition): BildTreffer[] {
    for (const id of p.teile) {
      const t = TEILE.find((x) => x.id === id);
      if (!t) continue;
      const b = bilderFuerTeil(t.id, t.art);
      if (b.length) return b;
    }
    return [];
  }

  zeigeBilder(titel: string, bilder: BildTreffer[]): void {
    if (bilder.length) this.zoom = { titel, bilder, index: 0 };
  }

  zoomBlaettern(delta: number): void {
    if (!this.zoom) return;
    const n = this.zoom.bilder.length;
    this.zoom.index = (this.zoom.index + delta + n) % n;
  }

  // ===================== Hilfen =====================

  private mische<T>(arr: T[]): T[] {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
}
