/**
 * Home page enhancements. Everything here is optional: without this script the
 * credential card shows its front, the contact links sit beside it, and all
 * content is visible (nothing is hidden until this script has run).
 */
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── Credential card: pointer tilt + flip ──────────────────────────────────
const card = document.querySelector<HTMLElement>('[data-cred]');
if (card) {
  const inner = card.querySelector<HTMLElement>('.cred-inner')!;
  const front = card.querySelector<HTMLElement>('[data-face="front"]')!;
  const back = card.querySelector<HTMLElement>('[data-face="back"]')!;
  let flipped = false;
  let rx = 0;
  let ry = 0;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'cred-flip';
  btn.setAttribute('aria-pressed', 'false');
  btn.setAttribute('aria-label', 'Flip the credential card to see contact details');
  card.insertBefore(btn, inner);
  card.dataset.ready = '';

  const sync = () => {
    card.classList.toggle('is-flipped', flipped);
    btn.setAttribute('aria-pressed', String(flipped));
    // The face turned away is out of the tab order and the accessibility tree.
    front.toggleAttribute('inert', flipped);
    back.toggleAttribute('inert', !flipped);
    if (!reduced) inner.style.transform = `rotateX(${rx}deg) rotateY(${(flipped ? 180 : 0) + ry}deg)`;
  };
  sync();

  btn.addEventListener('click', () => { flipped = !flipped; sync(); });
  // The flip button is inert while flipped so the back links are reachable;
  // a click on the back face (not on a link) flips the card back.
  back.addEventListener('click', (e) => {
    if (!flipped || (e.target as Element).closest('a')) return;
    flipped = false;
    sync();
    btn.focus();
  });
  if (!reduced) {
    card.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      ry = (px - 0.5) * 16 * (flipped ? -1 : 1);
      rx = -(py - 0.5) * 12;
      card.style.setProperty('--sx', `${Math.round(px * 100)}%`);
      sync();
    });
    card.addEventListener('pointerleave', () => { rx = 0; ry = 0; card.style.setProperty('--sx', '50%'); sync(); });
  }
}

// ── Reveal on scroll, as progressive enhancement ──────────────────────────
// Only elements still below the fold are hidden, and only after this script is
// running, so a failure here leaves the whole page visible.
if (!reduced && 'IntersectionObserver' in window) {
  const targets = document.querySelectorAll<HTMLElement>(
    '.home .stack > :not(:first-child), .home .release, .home .steps li, .home .link-card, .home .about-body'
  );
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add('rv-in');
        io.unobserve(e.target);
      }
    }
  });
  targets.forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('rv');
    io.observe(el);
  });
  // Never leave anything hidden: print, or a late failure.
  addEventListener('beforeprint', () => document.querySelectorAll('.rv').forEach((el) => el.classList.add('rv-in')));
}
