/**
 * Cookieless analytics, vendor-neutral. Markup opts in to click events with
 * data-track="<event>"; every event carries theme, type and hero from <html>.
 * Works with Umami (window.umami.track) or Plausible (window.plausible). With
 * neither present (no provider configured, blocked, or no JS) nothing is sent,
 * and nothing is sent from a pinned (?theme=) visit. components/AnalyticsHead.astro
 * does the same for pageviews.
 *
 * The six events:
 *   hire_click    "Hire me", any link to /hire/, and the /hire hero call to action
 *   email_click   mailto links
 *   book_click    the /hire contact section's prefilled project-brief mailto button
 *   resume_click  résumé download
 *   case_open     a case study page loaded (label: project id), from any entry point
 *   scroll_75     the visitor scrolled to 75% of the page height, once per page load
 */
export const EVENTS = ['hire_click', 'email_click', 'book_click', 'resume_click', 'case_open', 'scroll_75'] as const;
export type TrackEvent = (typeof EVENTS)[number];

declare global {
  interface Window {
    awPinned?: () => boolean; // set by components/ThemeHead.astro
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
    if (window.awPinned?.()) return;
    if (window.umami) window.umami.track(name, props);
    else if (window.plausible) window.plausible(name, { props });
  } catch {
    /* analytics must never break the page */
  }
}

function fire(e: MouseEvent) {
  const el = (e.target as Element | null)?.closest<HTMLElement>('[data-track]');
  const name = el?.dataset.track as TrackEvent | undefined;
  if (name && (EVENTS as readonly string[]).includes(name)) track(name);
}
document.addEventListener('click', fire);
// A middle-click opens a link in a new tab without a click event.
document.addEventListener('auxclick', (e) => { if (e.button === 1) fire(e); });

// A case study marks itself with data-case, so every way of arriving counts.
const caseId = document.querySelector<HTMLElement>('[data-case]')?.dataset.case;
if (caseId) track('case_open', { label: caseId });

// Only the visitor's scrolling counts, not the browser's own (a #fragment landing, or a
// restored position). So listen from their first input, or once the page has long settled
// (a scrollbar drag sends no input event).
const INPUTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
let scrolledFar = false;

function onScroll() {
  if (scrollY + innerHeight < document.documentElement.scrollHeight * 0.75) return;
  scrolledFar = true;
  removeEventListener('scroll', onScroll);
  track('scroll_75');
}
function watchScroll() {
  INPUTS.forEach((type) => removeEventListener(type, watchScroll));
  if (!scrolledFar) addEventListener('scroll', onScroll, { passive: true });
}
INPUTS.forEach((type) => addEventListener(type, watchScroll, { passive: true }));
addEventListener('load', () => setTimeout(watchScroll, 2000), { once: true });
