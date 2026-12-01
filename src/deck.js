/*
 * "From the collection" as a deck of cards.
 * The section pins to the screen while you scroll through it. The paintings start
 * squared up like a deck in a hand, are dealt out onto a wide, shallow 3D arc, and
 * then the arc turns with the scroll so each painting comes to the front in turn.
 */
const STEP = 21; // degrees between neighbouring cards on the arc
const SPREAD_UNTIL = 0.16; // share of the scroll spent dealing the deck out
const TURN_UNTIL = 0.94; // the last card reaches the front here, and the arc rests

const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function setupDeck({ section, ring, dots, caption, works, onOpen }) {
  const N = works.length;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  ring.innerHTML = works
    .map(
      (a, i) => `<button class="deck-card" data-i="${i}" tabindex="-1" aria-label="${esc(a.title)}">
        <span class="deck-index">${String(i + 1).padStart(2, '0')}</span>
        <span class="deck-art${a.shape === 'round' ? ' round' : ''}"><img src="${esc(a.image)}" alt="" loading="lazy" /></span>
        <span class="deck-title">${esc(a.title)}</span>
      </button>`
    )
    .join('');
  dots.innerHTML = works.map(() => '<li></li>').join('');
  const cards = [...ring.children];
  const dotEls = [...dots.children];
  // a deck of ten needs a longer scroll than a deck of six
  section.style.setProperty('--deck-scroll', `${Math.max(260, 60 + N * 38)}vh`);

  const pose = (i, p) => {
    const spread = ease(clamp(p / SPREAD_UNTIL));
    const turn = clamp((p - SPREAD_UNTIL) / (TURN_UNTIL - SPREAD_UNTIL)) * STEP * (N - 1);
    return { angle: i * STEP * spread - turn, spread };
  };
  const frontCard = (p) => Math.round(clamp((p - SPREAD_UNTIL) / (TURN_UNTIL - SPREAD_UNTIL)) * (N - 1));

  // the arc is as wide as the page; on phones wider, so neighbours peek in from the edges
  let arc;
  const measure = () => {
    const w = innerWidth;
    const wide = w * (w < 700 ? 1.5 : w < 1300 ? 0.63 : 0.56);
    arc = { wide, deep: wide * 0.55 };
  };
  measure();
  addEventListener('resize', measure);

  const target = () => {
    const r = section.getBoundingClientRect();
    const run = section.offsetHeight - innerHeight;
    return run > 0 ? clamp(-r.top / run) : 0;
  };

  let p = target(); // smoothed progress (a spring towards the scroll position)
  let front = -1;
  let last = performance.now();

  function render() {
    for (let i = 0; i < N; i++) {
      const { angle, spread } = pose(i, p);
      const rad = (angle * Math.PI) / 180;
      const x = arc.wide * Math.sin(rad);
      const z = arc.deep * (Math.cos(rad) - 1);
      // while stacked, each card sits a little higher and askew, like a squared-up deck in a hand
      const tilt = (1 - spread) * (i - (N - 1) / 2) * 1.8;
      const lift = (1 - spread) * -i * 2.5;
      const c = cards[i];
      c.style.transform = `translate3d(${x}px, ${lift}px, ${z}px) rotateY(${angle * 0.75}deg) rotateZ(${tilt}deg)`;
      c.style.opacity =
        spread < 0.05 ? 1 : clamp(1 - (Math.abs(angle) - 70) / 40) * (0.55 + 0.45 * Math.cos((Math.min(Math.abs(angle), 90) * Math.PI) / 180));
      c.style.zIndex = Math.round((200 - Math.abs(angle)) * 10) + (N - i);
    }
    const f = frontCard(p);
    if (f !== front) {
      front = f;
      cards.forEach((c, i) => {
        c.classList.toggle('is-front', i === f);
        c.tabIndex = i === f ? 0 : -1;
      });
      dotEls.forEach((d, i) => (d.className = i === f ? 'is-front' : i < f ? 'is-past' : ''));
      const a = works[f];
      caption.innerHTML = `<strong>${esc(a.title)}</strong><span>Click to view</span>`;
      dots.setAttribute('aria-label', `Painting ${f + 1} of ${N}: ${a.title}`);
    }
  }

  let raf = 0;
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = target();
    p += (t - p) * (1 - Math.exp(-dt * 9)); // soft spring
    if (Math.abs(t - p) < 0.0004) p = t;
    render();
    raf = p === t ? 0 : requestAnimationFrame(tick);
  }
  const wake = () => {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', wake);
  render();

  ring.addEventListener('click', (e) => {
    const c = e.target.closest('[data-i]');
    if (c) onOpen(+c.dataset.i);
  });
}
