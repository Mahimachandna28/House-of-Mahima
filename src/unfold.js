/*
 * Shop, "Original paintings": the collection unfolds.
 * When the shop page opens, the painting cards gather into a 3D ring (seen from a little above) that turns
 * three full rounds and then keeps drifting slowly. Nothing more happens until the visitor scrolls down
 * (or taps the ring): that first scroll opens the collection instead of moving the page. Each card glides
 * out, turns to face the visitor and settles into its place in the grid; the titles, details and hearts fade
 * in, and the page scrolls normally again.
 *
 * Once per page view, as soon as the paintings have loaded and the grid is on screen with the page at rest.
 * If the paintings are slow to load, the grid simply appears without the animation.
 * It is skipped for reduced motion, when the page opens on a painting (?work=) or on another part of
 * the page (#commissions, #enquire…), and when the browser can't animate in 3D.
 * Nothing about the cards changes: the same elements animate from the ring into their own place.
 */
const INTRO = 1000; // ms for the cards to gather into the ring
const ROUNDS = 3; // full turns of the ring
const SPIN = 9000; // ms for those turns
const DRIFT = 10; // deg per second the ring keeps turning afterwards, until the visitor scrolls
const SPREAD = 1500; // ms for a card to travel from the ring to its place
const STAGGER = 50; // ms between cards leaving the ring
const TILT = -19; // deg: the ring is seen from slightly above
const FAN = -10; // deg: each card turned a little, so the ring looks layered
const SWING = 34; // deg each card swings as it goes round; it always faces the visitor, never shows its back for long
const WAIT = 5000; // ms to wait for the paintings to load before giving up on the animation
const HINT_AFTER = 1600; // ms before "Scroll to open the collection" appears

const easeInOut = (p) => 0.5 - Math.cos(Math.PI * p) / 2;
const easeOut = (p) => 1 - (1 - p) ** 3;
const spreadEase = 'cubic-bezier(.2,.75,.25,1)';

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
  const ringH = Math.max(80, Math.min(avail * 0.34, gr.width * (gr.width < 600 ? 0.38 : 0.28), 200));
  const boxes = frames.map((f) => f.getBoundingClientRect());
  if (boxes.some((b) => b.width < 8 || b.height < 8)) return done(grid, cards);
  const scales = boxes.map((b) => Math.min(ringH / b.height, (ringH * 1.15) / b.width));
  const widths = boxes.map((b, i) => b.width * scales[i]);
  const n = frames.length;
  const R = Math.max(ringH * 0.9, Math.min((widths.reduce((a, b) => a + b, 0) * 1.3) / (2 * Math.PI), gr.width * 0.42 - Math.max(...widths) / 2));
  // keep the whole ring inside the visible part of the grid: the near cards hang lower and look
  // bigger (perspective), the far ones sit higher and look smaller
  const lift = R * Math.sin((-TILT * Math.PI) / 180);
  const up = lift * 0.8 + ringH * 0.45 + 8;
  const down = lift * 1.15 + ringH * 0.8 + 52; // with room for the hint underneath
  const cy = top + up + Math.max(0, (avail - up - down) / 2);
  grid.style.perspectiveOrigin = `${cx - gr.left}px ${cy - gr.top}px`;
  grid.classList.add('unfolding', 'ring-live');
  grid.classList.remove('unfold-wait');

  // a card on the ring at angle `turn`, facing `face` degrees away from the visitor
  const T = (dx, dy, tilt, turn, r, face, s) =>
    `translate3d(${dx}px, ${dy}px, 0px) rotateX(${tilt}deg) rotateY(${turn}deg) translateZ(${r}px) rotateY(${face - turn}deg) scale(${s})`;
  const faceAt = (turn) => FAN + SWING * Math.sin((turn * Math.PI) / 180);

  const cardsData = frames.map((f, i) => {
    const b = boxes[i];
    // the painting and its back fade in, not the card itself: fading the card would flatten the 3D ring
    const back = document.createElement('span');
    back.className = 'frame-back';
    back.setAttribute('aria-hidden', 'true');
    f.append(back);
    for (const el of [f.querySelector('img'), back]) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: INTRO * 0.7, easing: 'ease-out', fill: 'backwards' });
    return { f, i, dx: cx - (b.left + b.width / 2), dy: cy - (b.top + b.height / 2), base: (360 / n) * i, s: scales[i] };
  });

  // how far the ring has turned after t ms: three rounds, gently speeding up and slowing down, then a slow drift
  const spinAt = (t) => (t < SPIN ? ROUNDS * 360 * easeInOut(t / SPIN) : ROUNDS * 360 + ((t - SPIN) / 1000) * DRIFT);
  const pose = (c, t) => {
    const k = easeOut(Math.min(1, t / INTRO)); // gathering into the ring
    const turn = c.base - 30 * (1 - k) + spinAt(t);
    return { turn, r: R * (0.82 + 0.18 * k), dy: c.dy + 30 * (1 - k), s: c.s * (0.94 + 0.06 * k) };
  };

  const t0 = performance.now();
  let raf = 0;
  let phase = 'ring';
  const frame = (now) => {
    const t = now - t0;
    for (const c of cardsData) {
      const p = pose(c, t);
      c.f.style.transform = T(c.dx, p.dy, TILT, p.turn, p.r, faceAt(p.turn), p.s);
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  // "Scroll to open the collection", under the ring
  const hint = document.createElement('p');
  hint.className = 'unfold-hint';
  hint.innerHTML = 'Scroll to open the collection <span aria-hidden="true">↓</span>';
  hint.style.top = `${cy - gr.top + down - 34}px`;
  grid.append(hint);
  const hintTimer = setTimeout(() => hint.classList.add('show'), HINT_AFTER);

  // the first scroll down (wheel, swipe, keys, scrollbar) or a tap on the ring opens the collection;
  // the page itself doesn't move until the cards have landed
  let touchY = null;
  const KEYS = ['ArrowDown', 'PageDown', 'End', ' ', 'Spacebar'];
  const onWheel = (e) => {
    if (phase === 'done') return;
    if (e.deltaY > 0 || phase === 'spread') e.preventDefault();
    if (e.deltaY > 0) open();
  };
  const onTouchStart = (e) => (touchY = e.touches[0]?.clientY ?? null);
  const onTouchMove = (e) => {
    if (phase === 'done' || touchY == null) return;
    const up = touchY - (e.touches[0]?.clientY ?? touchY); // finger moving up = scrolling down
    if (up > 0 || phase === 'spread') e.preventDefault();
    if (up > 6) open();
  };
  const onKey = (e) => {
    if (phase === 'done' || !KEYS.includes(e.key) || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    e.preventDefault();
    open();
  };
  const startY = scrollY;
  const onScroll = () => {
    if (phase === 'ring' && Math.abs(scrollY - startY) > 4) open();
  };
  addEventListener('wheel', onWheel, { passive: false });
  addEventListener('touchstart', onTouchStart, { passive: true });
  addEventListener('touchmove', onTouchMove, { passive: false });
  addEventListener('keydown', onKey);
  addEventListener('scroll', onScroll, { passive: true });
  grid.addEventListener('click', onTap, true);
  function onTap(e) {
    if (phase !== 'ring') return;
    e.preventDefault();
    e.stopPropagation();
    open();
  }
  const release = () => {
    phase = 'done';
    removeEventListener('wheel', onWheel);
    removeEventListener('touchstart', onTouchStart);
    removeEventListener('touchmove', onTouchMove);
    removeEventListener('keydown', onKey);
    removeEventListener('scroll', onScroll);
    grid.removeEventListener('click', onTap, true);
  };

  function open() {
    if (phase !== 'ring') return;
    phase = 'spread';
    cancelAnimationFrame(raf);
    clearTimeout(hintTimer);
    hint.classList.remove('show');
    setTimeout(() => hint.remove(), 600);
    grid.classList.remove('ring-live');
    const t = performance.now() - t0;
    const now = cardsData.map((c) => ({ c, p: pose(c, t) }));
    // the card nearest the front leaves first, then the rest around the ring
    now.sort((a, b) => Math.cos((b.p.turn * Math.PI) / 180) - Math.cos((a.p.turn * Math.PI) / 180));
    let left = now.length;
    now.forEach(({ c, p }, k) => {
      const end = Math.ceil(p.turn / 360) * 360; // keep turning the same way to face front
      const start = T(c.dx, p.dy, TILT, p.turn, p.r, faceAt(p.turn), p.s);
      c.f.style.transform = '';
      const a = c.f.animate(
        [
          { transform: start },
          { transform: T(c.dx * 0.55, c.dy * 0.55 - 30, TILT * 0.4, p.turn + (end - p.turn) * 0.65, p.r * 0.5, faceAt(p.turn) * 0.3, p.s + (1 - p.s) * 0.6), offset: 0.55 },
          { transform: T(0, 0, 0, end, 0, 0, 1) },
        ],
        { duration: SPREAD, delay: k * STAGGER, easing: spreadEase, fill: 'backwards' }
      );
      a.finished.then(() => {
        cards[c.i].classList.add('unfold-in');
        if (--left === 0) {
          release(); // the page scrolls normally again
          setTimeout(() => done(grid, cards), 900);
        }
      });
    });
  }
}

function done(grid, cards) {
  grid.classList.remove('unfold-wait', 'unfolding', 'ring-live');
  grid.querySelector('.unfold-hint')?.remove();
  grid.style.perspectiveOrigin = '';
  grid.querySelectorAll('.frame-back').forEach((b) => b.remove());
  cards.forEach((c) => c.classList.remove('unfold-in'));
}
