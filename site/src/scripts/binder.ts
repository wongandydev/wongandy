/**
 * Turns the stacked timeline rendered by ProjectBinder.astro into a flip-book.
 * The current page is mirrored in the URL hash, so every page can be linked to.
 */

const TURN_MS = 700;
const SWIPE_PX = 50;

// A flat page, and one lifted past vertical (where its back face hides it).
const FLAT: Keyframe = { transform: 'rotateY(0deg)', filter: 'brightness(1)' };
const LIFTED: Keyframe = { transform: 'rotateY(-100deg)', filter: 'brightness(.5)' };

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

  function update() {
    pages.forEach((page, i) => {
      page.classList.toggle('is-current', i === current);
      page.inert = i !== current;
    });

    for (const tab of tabs) {
      const active = tab.dataset.tab === pages[current].dataset.year;
      if (active) {
        tab.setAttribute('aria-current', 'true');
        // Scroll the tab strip only; scrollIntoView would move the window too.
        tabBar.scrollTo({ left: tab.offsetLeft - (tabBar.clientWidth - tab.offsetWidth) / 2 });
      } else {
        tab.removeAttribute('aria-current');
      }
    }

    // How far through the binder: the progress rule and the page edges.
    root.style.setProperty('--read', String(current / (pages.length - 1)));

    // The contents page is unnumbered.
    counter.textContent = current === 0 ? 'index' : `${current} / ${pages.length - 1}`;

    // aria-disabled rather than disabled, so keyboard focus stays on the button.
    prev.setAttribute('aria-disabled', String(current === 0));
    next.setAttribute('aria-disabled', String(current === pages.length - 1));
  }

  function goTo(target: number, { focusPage = false } = {}) {
    target = Math.min(Math.max(target, 0), pages.length - 1);
    if (target === current) {
      if (focusPage) pages[current].focus({ preventScroll: true });
      return;
    }
    settle?.();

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
    if (hadFocus || focusPage) to.focus({ preventScroll: true });

    if (reducedMotion.matches) return;

    // Forward lifts the old page away; backward lays the new one back down.
    const turning = forward ? from : to;
    const beneath = forward ? to : from;
    turning.classList.add('is-turning');
    beneath.classList.add('is-beneath');
    const animation = turning.animate(forward ? [FLAT, LIFTED] : [LIFTED, FLAT], {
      duration: TURN_MS,
      easing: 'cubic-bezier(.45,.05,.35,1)',
      fill: 'both',
    });

    const done = () => {
      if (settle !== done) return;
      settle = null;
      animation.cancel();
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

  root.classList.add('is-flip');
  controls.hidden = false;
  update();
  // A deep link scrolled to the page's place in the unstacked list; correct it.
  if (location.hash && pageForHash(location.hash) >= 0) {
    root.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
}
