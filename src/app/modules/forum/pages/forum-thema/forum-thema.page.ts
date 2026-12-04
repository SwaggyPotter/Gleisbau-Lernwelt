import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ForumApiService, ForumPost, ForumThread, KATEGORIE_INFO, avatar, forumFehler, wannText } from '../../forum-api.service';

/** Ein Forum-Thema mit Beiträgen (neu gestaltet 2026-11-15). */
@Component({
  selector: 'app-forum-thema',
  templateUrl: './forum-thema.page.html',
  styleUrls: ['./forum-thema.page.scss'],
  standalone: false,
})
export class ForumThemaPage implements OnInit {
  id = 0;
  thread: ForumThread | null = null;
  posts: ForumPost[] = [];
  ladefehler = '';
  antwort = '';
  sendet = false;
  fehler = '';
  loeschBestaetigung: string | null = null;
  name = '';
  konto = false;

  readonly info = KATEGORIE_INFO;
  readonly avatar = avatar;
  readonly wann = wannText;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly api: ForumApiService,
  ) {}

  ngOnInit(): void {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.name = this.api.anzeigename;
    this.laden();
    // Konto? (dann ist kein Anzeigename nötig)
    this.api.themen().then(r => { this.konto = r.ich.konto; if (this.konto) this.name = r.ich.name; }).catch(() => {});
  }

  async laden(): Promise<void> {
    try {
      const r = await this.api.thema(this.id);
      this.thread = r.thread;
      this.posts = r.posts;
      this.ladefehler = '';
    } catch (e) {
      this.ladefehler = forumFehler(e, 'Thema nicht gefunden.');
    }
  }

  get brauchtName(): boolean {
    return !this.konto && this.name.trim().length < 2;
  }

  nameSpeichern(): void {
    if (this.name.trim().length >= 2) this.api.anzeigename = this.name;
  }

  async senden(): Promise<void> {
    if (this.sendet || !this.antwort.trim()) return;
    if (this.brauchtName) { this.fehler = 'Bitte zuerst einen Anzeigenamen eingeben.'; return; }
    this.nameSpeichern();
    this.sendet = true;
    this.fehler = '';
    try {
      await this.api.antworten(this.id, this.antwort);
      this.antwort = '';
      await this.laden();
    } catch (e) {
      this.fehler = forumFehler(e, 'Konnte nicht gesendet werden.');
    }
    this.sendet = false;
  }

  async beitragLoeschen(p: ForumPost): Promise<void> {
    const key = `p${p.id}`;
    if (this.loeschBestaetigung !== key) { this.loeschBestaetigung = key; return; }
    try {
      await this.api.beitragLoeschen(p.id);
      this.loeschBestaetigung = null;
      await this.laden();
    } catch (e) {
      this.fehler = forumFehler(e, 'Löschen nicht möglich.');
    }
  }

  async themaLoeschen(): Promise<void> {
    if (this.loeschBestaetigung !== 'thread') { this.loeschBestaetigung = 'thread'; return; }
    try {
      await this.api.themaLoeschen(this.id);
      this.router.navigate(['/forum']);
    } catch (e) {
      this.fehler = forumFehler(e, 'Löschen nicht möglich.');
    }
  }
}
