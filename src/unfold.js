/*
 * Shop, "Original paintings": the collection unfolds.
 * The painting cards first stand in a slow 3D ring (seen from a little above, the far ones showing
 * their dark backs), then each one glides out, turns to face the visitor and settles into its place
 * in the grid; the titles, details and hearts fade in after.
 *
 * It plays each time the shop page is opened (once per page view, never again on scrolling), as soon as
 * the paintings have loaded and the grid is on screen with the page at rest. If the paintings are slow to load,
 * the grid simply appears without the animation rather than animating empty cards.
 * It is skipped for reduced motion, when the page opens on a painting (?work=) or on another part of
 * the page (#commissions, #enquire…), and when the browser can't animate in 3D.
 * Nothing about the cards changes: the same elements animate from the ring into their own place.
 */
const RING = 1900; // ms the ring turns
const SPREAD = 1500; // ms for a card to travel from the ring to its place
const STAGGER = 70; // ms between cards leaving the ring
const TILT = -19; // deg: the ring is seen from slightly above
const FAN = -14; // deg: each card turned a little, so the ring looks layered
const FACE = 0.78; // how much each card turns back toward the visitor, so the paintings (not their backs) are seen
const SPIN = 70; // deg the ring turns before it opens
const WAIT = 5000; // ms to wait for the paintings to load before giving up on the animation

const ease = { ring: 'cubic-bezier(.3,.05,.55,1)', spread: 'cubic-bezier(.2,.75,.25,1)' };

export function unfold(grid) {
  if (!grid || !grid.children.length) return;
  const skip =
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !('animate' in Element.prototype) ||
    !CSS.supports('transform-style', 'preserve-3d') ||
    new URLSearchParams(location.search).has('work') ||
    (location.hash && location.hash !== '#originals');
  if (skip) return;

  const cards = [...grid.children];
  grid.classList.add('unfold-wait');
  cards.forEach((c) => c.classList.remove('reveal')); // the unfolding replaces the usual fade-up
  // start loading every painting now; the ring needs them all
  const imgs = cards.flatMap((c) => [...c.querySelectorAll('img')]);
  imgs.forEach((img) => (img.loading = 'eager'));
  const loaded = Promise.race([
    Promise.all(
      imgs.map((img) =>
        img.complete && img.naturalWidth
          ? true
          : new Promise((r) => {
              img.addEventListener('load', () => r(true), { once: true });
              img.addEventListener('error', () => r(false), { once: true });
            })
      )
    ).then((all) => all.every(Boolean)),
    new Promise((r) => setTimeout(() => r(false), WAIT)),
  ]);

  // start once the visitor has stopped scrolling with the grid on screen
  // (not while a jump link carries the page past it)
  let inView = false;
  let timer;
  const arm = () => {
    clearTimeout(timer);
    if (inView) timer = setTimeout(go, 260);
  };
  const io = new IntersectionObserver(
    ([e]) => {
      inView = e.isIntersecting;
      arm();
    },
    { rootMargin: '0px 0px -28% 0px' }
  );
  io.observe(grid);
  addEventListener('scroll', arm, { passive: true });

  async function go() {
    io.disconnect();
    removeEventListener('scroll', arm);
    // every painting needs to be there (and its real size known) before the ring forms
    if (!(await loaded)) return done(grid, cards);
    await Promise.all(imgs.map((i) => i.decode().catch(() => 0)));
    play(grid, cards);
  }
}

function play(grid, cards) {
  const frames = cards.map((c) => c.querySelector('.frame'));
  const gr = grid.getBoundingClientRect();
  const header = document.querySelector('.site-header')?.getBoundingClientRect().bottom || 0;
  const top = Math.max(gr.top, header + 8);
  const bottom = Math.min(gr.bottom, innerHeight);
  // if the grid has already scrolled out of view, or a painting has no size, just show it
  if (bottom - top < 120) return done(grid, cards);

  // the ring sits in the middle of the part of the grid that's on screen
  const avail = bottom - top;
  const cx = gr.left + gr.width / 2;
  const ringH = Math.max(84, Math.min(avail * 0.4, gr.width * 0.3, 220));
  const boxes = frames.map((f) => f.getBoundingClientRect());
  if (boxes.some((b) => b.width < 8 || b.height < 8)) return done(grid, cards);
  const scales = boxes.map((b) => Math.min(ringH / b.height, (ringH * 1.15) / b.width));
  const widths = boxes.map((b, i) => b.width * scales[i]);
  const n = frames.length;
  const R = Math.max(ringH * 0.9, Math.min((widths.reduce((a, b) => a + b, 0) * 1.3) / (2 * Math.PI), gr.width * 0.42 - Math.max(...widths) / 2));
  // keep the whole ring inside the visible part of the grid: the near cards hang lower and look
  // bigger (perspective), the far ones sit higher and look smaller
  const lift = R * Math.sin((-TILT * Math.PI) / 180);
  const up = lift * 0.85 + ringH * 0.45 + 16;
  const down = lift + ringH * 0.68 + 16;
  const cy = top + up + Math.max(0, (avail - up - down) / 2);
  grid.style.perspectiveOrigin = `${cx - gr.left}px ${cy - gr.top}px`;
  grid.classList.add('unfolding');
  grid.classList.remove('unfold-wait');

  // place a card on the ring at angle `turn`, then turn it back toward the visitor by FACE of that angle
  const T = (dx, dy, tilt, turn, r, fan, s, face = FACE) =>
    `translate3d(${dx}px, ${dy}px, 0px) rotateX(${tilt}deg) rotateY(${turn}deg) translateZ(${r}px) rotateY(${fan - face * turn}deg) scale(${s})`;

  const runs = frames.map((f, i) => {
    const b = boxes[i];
    const dx = cx - (b.left + b.width / 2);
    const dy = cy - (b.top + b.height / 2);
    const base = (360 / n) * i;
    const from = base - SPIN;
    const ring = f.animate(
      [
        { transform: T(dx, dy + 30, TILT, from - 12, R * 0.82, FAN, scales[i] * 0.94) },
        { transform: T(dx, dy + 8, TILT, from - 4, R * 0.96, FAN, scales[i]), offset: 0.3 },
        { transform: T(dx, dy, TILT, base, R, FAN, scales[i]) },
      ],
      { duration: RING, easing: ease.ring, fill: 'both' }
    );
    // fade in the painting and its back, not the card itself: fading the card would flatten it
    // and the far side of the ring would show the paintings reversed instead of their backs
    const back = document.createElement('span');
    back.className = 'frame-back';
    back.setAttribute('aria-hidden', 'true');
    f.append(back);
    for (const el of [f.querySelector('img'), back]) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: RING * 0.35, easing: 'ease-out', fill: 'backwards' });
    // face front by the shortest turn
    const end = Math.round(base / 360) * 360;
    return { f, i, dx, dy, base, end, s: scales[i], ring };
  });

  // the card closest to the front leaves first, then the rest around the ring
  const order = runs
    .map((r) => ({ r, d: Math.abs(((((r.base % 360) + 540) % 360) - 180) - 180) }))
    .sort((a, b) => a.d - b.d)
    .map((x) => x.r);

  let left = runs.length;
  order.forEach((r, k) => {
    const delay = RING + k * STAGGER;
    const spread = r.f.animate(
      [
        { transform: T(r.dx, r.dy, TILT, r.base, R, FAN, r.s) },
        { transform: T(r.dx * 0.55, r.dy * 0.55 - 30, TILT * 0.4, r.base + (r.end - r.base) * 0.65, R * 0.5, FAN * 0.3, r.s + (1 - r.s) * 0.6, FACE + (1 - FACE) * 0.6), offset: 0.55 },
        { transform: T(0, 0, 0, r.end, 0, 0, 1, 1) },
      ],
      { duration: SPREAD, delay, easing: ease.spread } // the ring holds its last pose until then
    );
    spread.finished.then(() => {
      r.ring.cancel();
      cards[r.i].classList.add('unfold-in');
      if (--left === 0) setTimeout(() => done(grid, cards), 900);
    });
  });
}

function done(grid, cards) {
  grid.classList.remove('unfold-wait', 'unfolding');
  grid.style.perspectiveOrigin = '';
  grid.querySelectorAll('.frame-back').forEach((b) => b.remove());
  cards.forEach((c) => c.classList.remove('unfold-in'));
}
