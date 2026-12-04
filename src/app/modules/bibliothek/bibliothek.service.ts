import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, forkJoin, of } from 'rxjs';
import { catchError, filter, take, timeout } from 'rxjs/operators';
import { GLOSSAR_EINTRAEGE, GLOSSAR_QUELLEN_STAND } from '../zusatz/glossar/data/glossar-eintraege';
import { KATEGORIE_LABELS, glossarId, glossarPruefsumme } from '../zusatz/glossar/models/glossar.models';
import { GlossarFreigabenService } from '../zusatz/glossar/services/glossar-freigaben.service';
import { FORMELSAMMLUNG } from '../berufsschule/formelsammlung/kern/daten';
import { BSI_SETS, KLEINEISEN_SETS, TEILE } from '../zusatz/kleineisen/data/kleineisen-sets';
import { alleAppTiles } from '../../shared/katalog';
import { BibEintrag, BibIndex } from './bibliothek-suche';

interface QuizThema { topicId: string; title: string }
interface QuizDatei { topicId: string; title: string; questions: { id: string | number; question: string; choices: string[]; correctIndex: number; explanation?: string; source?: string; sourceUrl?: string }[] }
interface RechercheDatei {
  erzeugt: string;
  themen: { id: string; titel: string }[];
  eintraege: { id: string; status: 'geprueft' | 'ungeprueft'; thema: string; themaId: string; abschnitt?: string; titel: string; text: string; quelle?: { titel: string; url?: string }; stand?: string; linkTot?: boolean }[];
}

export interface BibDaten { index: BibIndex; eintraege: BibEintrag[]; rechercheStand?: string }

/**
 * Sammelt alles, was die Lernwelt an Gleisbau-Wissen hat, zu einem Suchindex:
 * Glossar, Quizfragen mit Erklärung + Quelle, Formeln der Berufsschule, Kleineisen-Sets,
 * Apps und die Rechercheergebnisse aus dem Wissensspeicher (assets/bibliothek/recherche.json).
 */
@Injectable({ providedIn: 'root' })
export class BibliothekService {
  private laden?: Promise<BibDaten>;

  constructor(private readonly http: HttpClient, private readonly freigaben: GlossarFreigabenService) {}

  daten(): Promise<BibDaten> {
    return (this.laden ??= this.bauen());
  }

  private holen<T>(url: string): Promise<T | null> {
    return firstValueFrom(this.http.get<T>(url).pipe(timeout(15000), catchError(() => of(null))));
  }

  private async bauen(): Promise<BibDaten> {
    this.freigaben.neuLaden();
    const [themen, recherche] = await Promise.all([
      this.holen<QuizThema[]>('assets/themenquiz/topics.json'),
      this.holen<RechercheDatei>('assets/bibliothek/recherche.json'),
    ]);
    const quizDateien = (await Promise.all((themen ?? []).map(t => this.holen<QuizDatei>(`assets/themenquiz/${t.topicId}.json`))))
      .filter((d): d is QuizDatei => !!d);
    // Freigaben kurz abwarten (fällt bei Fehler auf "belegt" zurück)
    const freigaben = await firstValueFrom(forkJoin([this.freigaben.freigaben$.pipe(filter(f => Object.keys(f).length > 0), take(1))])
      .pipe(timeout(2500), catchError(() => of([{}] as [Record<string, { pruefsumme: string }>]))));

    const e: BibEintrag[] = [];

    for (const g of GLOSSAR_EINTRAEGE) {
      const f = freigaben[0][glossarId(g)];
      e.push({
        id: 'g-' + glossarId(g), art: 'glossar', status: f && f.pruefsumme === glossarPruefsumme(g) ? 'geprueft' : 'belegt',
        titel: g.begriff, text: g.definition, thema: KATEGORIE_LABELS[g.kategorie],
        quellen: g.quellen, link: '/zusatz/glossar', stand: GLOSSAR_QUELLEN_STAND,
      });
    }

    for (const d of quizDateien) {
      for (const q of d.questions) {
        const antwort = q.choices?.[q.correctIndex];
        e.push({
          id: `q-${d.topicId}-${q.id}`, art: 'quiz', status: q.source ? 'belegt' : 'ungeprueft',
          titel: q.question, text: [antwort ? `Antwort: ${antwort}.` : '', q.explanation ?? ''].join(' ').trim(),
          thema: d.title, quellen: q.source ? [{ titel: q.source, url: q.sourceUrl || undefined }] : [],
          link: `/themenquiz/${d.topicId}`,
        });
      }
    }

    const fs = FORMELSAMMLUNG;
    const kapitel = new Map(fs.kapitel.map(k => [k.id, k.titel]));
    for (const f of fs.formeln) {
      const vars = f.variablen.map(v => `${v.symbol.replace(/_/g, '')} = ${v.name}${v.einheit ? ` [${v.einheit}]` : ''}`).join(', ');
      const unklar = f.status === 'unklar';
      e.push({
        id: 'f-' + f.id, art: 'formel', status: unklar ? 'ungeprueft' : 'belegt',
        titel: f.titel, text: [`Formel: ${latexText(f.latex)}.`, vars ? `Dabei: ${vars}.` : '', ...f.grenzen, f.hinweis, unklar && f.unklar ? `Noch unklar: ${f.unklar}` : ''].filter(Boolean).join(' '),
        thema: kapitel.get(f.kapitel) ?? 'Formelsammlung', quellen: [{ titel: 'Formelsammlung Berufsschule', stelle: `Stand ${fs.stand}` }],
        link: `/berufsschule/formelsammlung/${f.app}`,
      });
    }

    const teilName = new Map(TEILE.map(t => [t.id, t.name]));
    const sets = [...BSI_SETS, ...KLEINEISEN_SETS];
    const gesehen = new Set<string>();
    for (const s of sets) {
      if (gesehen.has(s.id)) continue;
      gesehen.add(s.id);
      const teile = s.positionen.map(p => `${p.jeAuflager}× ${p.teile.map(id => teilName.get(id) ?? id).join(' oder ')}`).join('; ');
      e.push({
        id: 'k-' + s.id, art: 'kleineisen', status: s.ausVorlage ? 'belegt' : 'ungeprueft',
        titel: `${s.titel}${s.nr ? ` (Set ${s.nr})` : ''}`,
        text: `${s.befestigung} · Schiene ${s.schiene} · Schwelle ${s.schwelle}. Je Auflager: ${teile}. ${s.hinweise.join(' ')}`.trim(),
        thema: 'Kleineisen · ' + s.familie, quellen: [{ titel: s.quelle }], link: '/zusatz/kleineisen',
      });
    }

    for (const t of alleAppTiles()) {
      e.push({
        id: 'a-' + t.id, art: 'app', status: 'belegt', titel: t.title, text: t.description, thema: 'Apps der Lernwelt',
        quellen: [], link: t.link, linkQuery: t.queryParams,
      });
    }

    for (const r of recherche?.eintraege ?? []) {
      e.push({
        id: 'r-' + r.id, art: 'recherche', status: r.status, titel: r.titel,
        text: r.abschnitt && r.abschnitt !== r.titel ? `${r.abschnitt}: ${r.text}` : r.text,
        thema: r.thema, quellen: r.quelle ? [r.quelle] : [], linkTot: r.linkTot, stand: r.stand,
      });
    }

    return { index: new BibIndex(e), eintraege: e, rechercheStand: recherche?.erzeugt };
  }
}

/** LaTeX grob lesbar machen (für Suche + Anzeige) */
function latexText(l: string): string {
  let s = l.replace(/\\quad\s*\(\\text\{unklar\}\)/g, '');
  for (let i = 0; i < 4; i++) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1) / ($2)').replace(/\\sqrt\{([^{}]*)\}/g, '√($1)');
  return s.replace(/\\cdot/g, '·').replace(/\\Delta\s*/g, 'Δ').replace(/\\alpha/g, 'α').replace(/\\pi/g, 'π')
    .replace(/\\text\{([^}]*)\}/g, '$1').replace(/\\(left|right|,|;|quad)/g, ' ').replace(/[{}]/g, '').replace(/_/g, '')
    .replace(/\\/g, '').replace(/\s+/g, ' ').trim();
}
