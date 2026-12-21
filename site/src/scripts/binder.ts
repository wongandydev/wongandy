/**
 * Turns the stacked timeline rendered by ProjectBinder.astro into a flip-book.
 * The current page is mirrored in the URL hash, so every page can be linked to.
 */

const SWIPE_PX = 50;

// A page turn: lifting speeds away from rest, laying down settles softly.
const LIFT = { duration: 880, easing: 'cubic-bezier(.46,.03,.52,.96)' };
const LAY = { duration: 980, easing: 'cubic-bezier(.34,.1,.2,1)' };
// Degrees at which a lifted page is gone: just past edge-on to its own hinge.
const LIFTED = 92;
const STEPS = 16;
// How far the cast shadow's soft edge reaches past the page, as a share of its width.
const PENUMBRA = 0.28;

/**
 * Keyframes for a page lifting from flat to gone: the page itself, the light
 * falling across it, and the shadow it throws on the page beneath. They share
 * offsets and easing, so they stay locked together.
 */
function liftFrames(width: number, perspective: number) {
  const page: Keyframe[] = [];
  const shade: Keyframe[] = [];
  const shadow: Keyframe[] = [];
  const dim: Keyframe[] = [];
  for (let i = 0; i <= STEPS; i++) {
    const degrees = (LIFTED * i) / STEPS;
    const angle = (degrees * Math.PI) / 180;
    // Where the free edge appears, with the viewer's eye level with the hinge.
    const edge = (Math.cos(angle) * perspective) / (perspective - width * Math.sin(angle));
    page.push({ transform: `rotateY(${-degrees}deg)` });
    shade.push({ opacity: Math.min(Math.sin(angle) * 1.15, 1) });
    shadow.push({ transform: `translateX(${(Math.max(edge, 0) + PENUMBRA - 1) * 100}%)` });
    dim.push({ opacity: Math.min((LIFTED - degrees) / 34, 1) });
  }
  return { page, shade, shadow, dim };
}

function overlay(page: HTMLElement, className: string) {
  const element = document.createElement('span');
  element.className = className;
  element.setAttribute('aria-hidden', 'true');
  page.append(element);
  return element;
}

interface Options {
  /** Called as a page is turned away. */
  onLeave?: (page: HTMLElement) => void;
}

export function initBinder(root: HTMLElement, { onLeave }: Options = {}) {
  const stack = root.querySelector<HTMLElement>('[data-pages]')!;
  const pages = Array.from(stack.querySelectorAll<HTMLElement>(':scope > [data-page]'));
  const tabBar = root.querySelector<HTMLElement>('[data-tabs]')!;
  const tabs = Array.from(tabBar.querySelectorAll<HTMLAnchorElement>('[data-tab]'));
  const controls = root.querySelector<HTMLElement>('[data-controls]')!;
  const prev = root.querySelector<HTMLButtonElement>('[data-prev]')!;
  const next = root.querySelector<HTMLButtonElement>('[data-next]')!;
  const counter = root.querySelector<HTMLElement>('[data-counter]')!;
  const announce = root.querySelector<HTMLElement>('[data-announce]')!;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /** -1 when the hash names no page here. */
  const pageForHash = (hash: string) => {
    const id = hash.slice(1);
    return id ? pages.findIndex((page) => page.id === id) : 0;
  };

  let current = Math.max(pageForHash(location.hash), 0);
  // Ends the turn in progress, if any.
  let settle: (() => void) | null = null;
  // The pages on show: both while one turns over the other, else the current one.
  let showing: HTMLElement[] = [];

  // The binder is as tall as what it shows, so a short page doesn't float in a tall box.
  function fit() {
    const shown = showing.length ? showing : [pages[current]];
    stack.style.height = `${Math.max(...shown.map((page) => page.offsetHeight))}px`;
  }

  // Scrolls the tab strip only; scrollIntoView would move the window too.
  function centreTab(tab: HTMLElement) {
    const centred = tab.offsetLeft - (tabBar.clientWidth - tab.offsetWidth) / 2;
    tabBar.scrollTo({ left: Math.min(Math.max(centred, 0), tabBar.scrollWidth - tabBar.clientWidth) });
  }
  // A keyboard-focused tab can sit half outside the narrow strip, under its faded edge, ring and all.
  tabBar.addEventListener('focusin', (event) => {
    const tab = event.target as HTMLElement;
    if (tab.matches(':focus-visible')) centreTab(tab);
  });

  function update() {
    pages.forEach((page, i) => {
      page.classList.toggle('is-current', i === current);
      page.inert = i !== current;
    });

    for (const tab of tabs) {
      const active = tab.dataset.tab === pages[current].dataset.year;
      if (active) {
        tab.setAttribute('aria-current', 'true');
        centreTab(tab);
      } else {
        tab.removeAttribute('aria-current');
      }
    }

    // The contents page is unnumbered.
    counter.textContent = current === 0 ? 'index' : `${current} / ${pages.length - 1}`;

    // aria-disabled rather than disabled, so keyboard focus stays on the button.
    prev.setAttribute('aria-disabled', String(current === 0));
    next.setAttribute('aria-disabled', String(current === pages.length - 1));
  }

  // A page is made focusable only as focus is sent to it. Were it focusable in
  // the markup, arriving on a #page link would focus it and draw its frame.
  function focus(page: HTMLElement) {
    page.tabIndex = -1;
    page.focus({ preventScroll: true });
  }

  function goTo(target: number, { focusPage = false } = {}) {
    target = Math.min(Math.max(target, 0), pages.length - 1);
    if (target === current) {
      if (focusPage) focus(pages[current]);
      return;
    }
    settle?.();
    showing = [];

    const from = pages[current];
    const to = pages[target];
    const forward = target > current;
    const hadFocus = from.contains(document.activeElement);

    onLeave?.(from);
    current = target;
    update();
    history.replaceState(null, '', current ? `#${to.id}` : location.pathname + location.search);
    announce.textContent = current
      ? `Page ${current} of ${pages.length - 1}: ${to.dataset.label}`
      : 'Contents';
    if (hadFocus || focusPage) focus(to);

    if (reducedMotion.matches) {
      fit();
      return;
    }
    showing = [from, to];
    fit();

    // Forward lifts the old page away; backward lays the new one back down.
    const turning = forward ? from : to;
    const beneath = forward ? to : from;
    turning.classList.add('is-turning');
    beneath.classList.add('is-beneath');
    const shade = overlay(turning, 'turn-shade');
    const cast = overlay(beneath, 'turn-cast');
    const shadow = overlay(cast, 'turn-shadow');

    const frames = liftFrames(turning.offsetWidth, parseFloat(getComputedStyle(stack).perspective) || 3600);
    const timing: KeyframeAnimationOptions = { ...(forward ? LIFT : LAY), fill: 'both' };
    const play = (element: HTMLElement, lift: Keyframe[]) =>
      element.animate(forward ? lift : [...lift].reverse(), timing);
    const animation = play(turning, frames.page);
    const followers = [play(shade, frames.shade), play(shadow, frames.shadow), play(cast, frames.dim)];

    const done = () => {
      if (settle !== done) return;
      settle = null;
      showing = [];
      fit();
      for (const running of [animation, ...followers]) running.cancel();
      shade.remove();
      cast.remove();
      turning.classList.remove('is-turning');
      beneath.classList.remove('is-beneath');
    };
    settle = done;
    animation.onfinish = done;
  }

  root.addEventListener('click', (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-goto]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = pageForHash(link.hash);
    if (target < 0) return;
    event.preventDefault();
    // detail is 0 for keyboard activation: take those readers to the page.
    goTo(target, { focusPage: event.detail === 0 });
  });

  prev.addEventListener('click', () => goTo(current - 1));
  next.addEventListener('click', () => goTo(current + 1));

  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // Leave the arrows to anything that uses them itself.
    if ((event.target as Element).closest('input, textarea, select, video, [contenteditable], [data-stage-live]')) return;
    if (event.key === 'ArrowRight') goTo(current + 1);
    else if (event.key === 'ArrowLeft') goTo(current - 1);
    else return;
    event.preventDefault();
  });

  let swipeStart: { x: number; y: number } | null = null;
  stack.addEventListener('pointerdown', (event) => {
    // Swipes that start on a running demo belong to the demo.
    const inDemo = (event.target as Element).closest('[data-stage-live]');
    const swipeable = event.pointerType !== 'mouse' && event.isPrimary && !inDemo;
    swipeStart = swipeable ? { x: event.clientX, y: event.clientY } : null;
  });
  stack.addEventListener('pointercancel', () => (swipeStart = null));
  stack.addEventListener('pointerup', (event) => {
    if (!swipeStart) return;
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    goTo(current + (dx < 0 ? 1 : -1));
  });

  window.addEventListener('hashchange', () => {
    const target = pageForHash(location.hash);
    if (target >= 0) goTo(target);
  });

  // Already stacked by the inline script in ProjectBinder.astro; this keeps it so.
  root.dataset.ready = 'true';
  root.classList.add('is-flip');
  controls.hidden = false;
  update();
  fit();
  const sizes = new ResizeObserver(fit);
  for (const page of pages) sizes.observe(page);
  // Ease later changes in height, not the first fit.
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-settled')));
  // A deep link scrolled to the page's place in the unstacked list; correct it.
  if (location.hash && pageForHash(location.hash) >= 0) {
    root.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
}
