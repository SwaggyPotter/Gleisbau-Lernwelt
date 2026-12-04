/**
 * Animationen an/aus (Tim, 2026-11-24). Standard: an – außer das Gerät wünscht „Bewegung reduzieren“.
 * Aus = Klasse `glw-ohne-animation` am <html>; dann laufen keine Effekte (Sterne, Konfetti, Lok …).
 */
const KEY = 'glw-animationen';

export function animationenGewaehlt(): 'an' | 'aus' | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'an' || v === 'aus' ? v : null;
  } catch {
    return null;
  }
}

function systemWenigBewegung(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** true = Effekte sollen laufen */
export function animationenAn(): boolean {
  const g = animationenGewaehlt();
  if (g) return g === 'an';
  return !systemWenigBewegung();
}

export function animationenAnwenden(): void {
  try {
    document.documentElement.classList.toggle('glw-ohne-animation', !animationenAn());
  } catch {
    // ohne DOM nichts zu tun
  }
}

export function setzeAnimationen(an: boolean): void {
  try {
    localStorage.setItem(KEY, an ? 'an' : 'aus');
  } catch {
    // ohne Speicher gilt die Wahl nur bis zum Neuladen
  }
  animationenAnwenden();
}
