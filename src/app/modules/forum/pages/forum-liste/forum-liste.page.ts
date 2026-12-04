import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ForumApiService, ForumKategorie, ForumThread, KATEGORIE_INFO, avatar, forumFehler, wannText } from '../../forum-api.service';

/** Forum-Übersicht (neu gestaltet 2026-11-15): Kategorien, Suche, Avatare; ohne Konto mit Anzeigenamen. */
@Component({
  selector: 'app-forum-liste',
  templateUrl: './forum-liste.page.html',
  styleUrls: ['./forum-liste.page.scss'],
  standalone: false,
})
export class ForumListePage implements OnInit {
  themen: ForumThread[] = [];
  geladen = false;
  ladefehler = '';
  konto = false;

  readonly kategorien = Object.keys(KATEGORIE_INFO) as ForumKategorie[];
  readonly info = KATEGORIE_INFO;
  filter: ForumKategorie | 'alle' = 'alle';
  suche = '';

  neu = false;
  titel = '';
  text = '';
  kategorie: ForumKategorie = 'fragen';
  sendet = false;
  sendefehler = '';

  name = '';
  nameBearbeiten = false;

  readonly avatar = avatar;
  readonly wann = wannText;

  constructor(private readonly api: ForumApiService, private readonly router: Router) {}

  ngOnInit(): void {
    this.name = this.api.anzeigename;
    this.laden();
  }

  async laden(): Promise<void> {
    try {
      const r = await this.api.themen();
      this.themen = r.threads;
      this.konto = r.ich.konto;
      if (this.konto) this.name = r.ich.name;
      this.ladefehler = '';
    } catch (e) {
      this.ladefehler = forumFehler(e, 'Forum konnte nicht geladen werden.');
    }
    this.geladen = true;
  }

  get sichtbar(): ForumThread[] {
    const q = this.suche.trim().toLowerCase();
    return this.themen.filter(t => (this.filter === 'alle' || t.kategorie === this.filter)
      && (!q || (t.title + ' ' + (t.anfang ?? '') + ' ' + t.authorName).toLowerCase().includes(q)));
  }

  anzahl(k: ForumKategorie): number {
    return this.themen.filter(t => t.kategorie === k).length;
  }

  get brauchtName(): boolean {
    return !this.konto && this.name.trim().length < 2;
  }

  nameSpeichern(): void {
    const n = this.name.trim();
    if (n.length < 2) return;
    this.api.anzeigename = n;
    this.nameBearbeiten = false;
  }

  neuOeffnen(): void {
    this.neu = !this.neu;
    if (this.filter !== 'alle') this.kategorie = this.filter;
  }

  async absenden(): Promise<void> {
    if (this.sendet || this.titel.trim().length < 3 || !this.text.trim() || this.brauchtName) return;
    this.sendet = true;
    this.sendefehler = '';
    try {
      const r = await this.api.themaErstellen(this.titel, this.text, this.kategorie);
      this.router.navigate(['/forum', r.id]);
    } catch (e) {
      this.sendet = false;
      this.sendefehler = forumFehler(e, 'Konnte nicht gespeichert werden.');
    }
  }
}
