/**
 * Cookieless analytics, vendor-neutral. Markup opts in with data-track="<event>";
 * every event carries theme, type and hero from <html>. Works with Umami
 * (window.umami.track) or Plausible (window.plausible). With neither loaded
 * (no provider configured, blocked, or no JS) nothing is sent.
 *
 * Proposed six events (the board does not list them; confirm before launch):
 *   hire_cta     any link to /hire/ or "Hire me" button
 *   work_cta     "Selected work" / projects link
 *   contact      mailto link
 *   resume       résumé download
 *   project_open a project card or case study opened
 *   skin_override a visitor arrives with ?theme= or ?type= (design review traffic)
 */
import { SKINS, TYPES } from '../lib/skin';

export const EVENTS = ['hire_cta', 'work_cta', 'contact', 'resume', 'project_open', 'skin_override'] as const;
export type TrackEvent = (typeof EVENTS)[number];

declare global {
  interface Window {
    umami?: { track: (name: string, data?: Record<string, string>) => void };
    plausible?: (name: string, opts?: { props: Record<string, string> }) => void;
  }
}

function context(): Record<string, string> {
  const d = document.documentElement;
  return { theme: d.dataset.theme ?? '', type: d.dataset.type ?? '', hero: d.dataset.hero ?? '' };
}

export function track(name: TrackEvent, extra: Record<string, string> = {}): void {
  const props = { ...context(), ...extra };
  try {
    if (window.umami) window.umami.track(name, props);
    else if (window.plausible) window.plausible(name, { props });
  } catch {
    /* analytics must never break the page */
  }
}

function fire(e: MouseEvent) {
  const el = (e.target as Element | null)?.closest<HTMLElement>('[data-track]');
  const name = el?.dataset.track as TrackEvent | undefined;
  if (name && (EVENTS as readonly string[]).includes(name)) track(name, el?.dataset.trackLabel ? { label: el.dataset.trackLabel } : {});
}
document.addEventListener('click', fire);
// A middle-click opens a link in a new tab without a click event.
document.addEventListener('auxclick', (e) => { if (e.button === 1) fire(e); });

// Only a valid ?theme= / ?type= counts as a design-review visit ('holo' is the board's name for Graphite).
const q = new URLSearchParams(location.search);
const theme = q.get('theme');
const type = q.get('type');
if ((theme && ([...SKINS, 'holo'] as string[]).includes(theme)) || (type && (TYPES as readonly string[]).includes(type))) track('skin_override');
