import { Component, Input } from '@angular/core';

/**
 * Ladeanzeige (Tim, 2026-11-24): eine kleine Draisine fährt auf einem Gleis hin und her –
 * statt des normalen Ionic-Kreisels.
 */
@Component({
  selector: 'app-lade',
  standalone: true,
  template: `
    <div class="ld" role="status" [attr.aria-label]="text || 'Lädt'">
      <div class="ld-strecke">
        <svg class="ld-draisine" viewBox="0 0 40 24" aria-hidden="true">
          <rect x="4" y="12" width="30" height="5" rx="1.5" class="rahmen" />
          <path d="M19 12 L19 5 M13 5 L25 5" class="hebel" />
          <circle cx="11" cy="19" r="3.4" class="rad" />
          <circle cx="27" cy="19" r="3.4" class="rad" />
        </svg>
        <span class="ld-schiene"></span>
      </div>
      @if (text) { <span class="ld-text">{{ text }}</span> }
    </div>
  `,
  styles: [`
    :host { display: block; }
    .ld { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px 0; }
    .ld-strecke { position: relative; width: 120px; height: 30px; }
    .ld-schiene { position: absolute; left: 0; right: 0; bottom: 2px; height: 6px;
      background:
        linear-gradient(180deg, #a9b0b8 0 2px, transparent 2px) top / 100% 6px no-repeat,
        repeating-linear-gradient(90deg, color-mix(in srgb, var(--sp-text, #ccc) 40%, transparent) 0 4px, transparent 4px 10px); }
    .ld-draisine { position: absolute; left: 0; bottom: 4px; width: 36px; height: 22px; animation: ld-fahrt 1.6s ease-in-out infinite alternate; }
    .rahmen { fill: var(--sp-accent, #e2622a); }
    .hebel { stroke: var(--sp-text, #ddd); stroke-width: 2; stroke-linecap: round; fill: none; transform-origin: 19px 12px; animation: ld-pumpen .4s ease-in-out infinite alternate; }
    .rad { fill: #2c2f33; stroke: #9aa1a8; stroke-width: 1.2; }
    .ld-text { font-size: .85rem; color: var(--sp-text-muted, #999); }
    @keyframes ld-fahrt { from { transform: translateX(0); } to { transform: translateX(84px); } }
    @keyframes ld-pumpen { from { transform: rotate(-14deg); } to { transform: rotate(14deg); } }
  `],
})
export class LadeComponent {
  @Input() text = '';
}
