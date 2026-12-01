/*
 * "From the collection" as a ring of paintings.
 * When the section scrolls into view, the paintings burst out of a stacked bundle
 * onto a full circle, then keep travelling slowly around it on their own.
 * Hovering (or touching) the ring pauses it; leaving the section and coming back
 * deals the bundle out again.
 */
const SPEED = 10; // degrees per second: one full turn in 36 s
const SCATTER = 1.7; // seconds for the bundle to scatter onto the circle

const clamp = (v) => Math.min(1, Math.max(0, v));
// ease out with a little overshoot, so the cards land with a soft settle
const easeOutBack = (t) => {
  const c = 1.25;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};
const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;

export function setupDeck({ section, ring, dots, caption, works, onOpen }) {
  const N = works.length;
  const STEP = 360 / N;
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

  // the size of the circle: wide and shallow, as wide as the page allows
  let R;
  const measure = () => {
    const w = innerWidth;
    const rx = w < 700 ? w * 0.9 : Math.min(w * 0.43, 700);
    R = { x: rx, z: rx * 0.7 };
  };
  measure();
  addEventListener('resize', measure);

  let spin = 0; // how far the circle has turned (degrees)
  let scatterT = 0; // 0 = bundled, 1 = fully on the circle
  let playing = false; // the section is on screen
  let paused = false; // pointer is over the ring
  let front = -1;

  function render() {
    for (let i = 0; i < N; i++) {
      // each card leaves the bundle a beat after the one before
      const own = clamp((scatterT * SCATTER - i * 0.05) / (SCATTER - (N - 1) * 0.05));
      const s = own <= 0 ? 0 : easeOutBack(own);
      const angle = wrap(i * STEP - spin) * Math.min(1, Math.max(0, s));
      const rad = (angle * Math.PI) / 180;
      const x = R.x * Math.sin(rad) * s;
      const z = R.z * (Math.cos(rad) - 1) * Math.min(1, s);
      // in the bundle each card sits a little higher and askew, like a squared-up deck
      const k = 1 - Math.min(1, s);
      const tilt = k * (i - (N - 1) / 2) * 2.4;
      const lift = k * -i * 3;
      const turn = Math.sin(rad) * 28 * Math.min(1, s); // cards on the sides turn slightly towards you
      const c = cards[i];
      c.style.transform = `translate3d(${x}px, ${lift}px, ${z}px) rotateY(${turn}deg) rotateZ(${tilt}deg)`;
      const depth = (Math.cos(rad) + 1) / 2; // 1 at the front, 0 at the back
      c.style.opacity = k > 0.6 ? 1 : 0.08 + 0.92 * depth ** 2;
      c.style.zIndex = Math.round(depth * 1000) + (N - i);
    }
    // the painting nearest the front
    let f = 0;
    let best = 999;
    for (let i = 0; i < N; i++) {
      const d = Math.abs(wrap(i * STEP - spin));
      if (d < best) (best = d), (f = i);
    }
    if (f !== front) {
      front = f;
      cards.forEach((c, i) => {
        c.classList.toggle('is-front', i === f);
        c.tabIndex = i === f ? 0 : -1;
      });
      dotEls.forEach((d, i) => (d.className = i === f ? 'is-front' : ''));
      const a = works[f];
      caption.innerHTML = `<strong>${esc(a.title)}</strong><span>Click to view</span>`;
      dots.setAttribute('aria-label', `Painting ${f + 1} of ${N}: ${a.title}`);
    }
  }

  let raf = 0;
  let last = 0;
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (scatterT < 1) scatterT = Math.min(1, scatterT + dt / SCATTER);
    if (!paused) spin = (spin + SPEED * dt * (scatterT < 1 ? scatterT : 1)) % 360;
    render();
    raf = playing ? requestAnimationFrame(tick) : 0;
  }
  const start = () => {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  // scatter when the section comes into view; bundle back up once it's fully out of view
  const io = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting && e.intersectionRatio >= 0.3) {
        playing = true;
        start();
      } else if (!e.isIntersecting) {
        playing = false;
        scatterT = 0;
        spin = 0;
        render();
      }
    },
    { threshold: [0, 0.3] }
  );
  io.observe(section);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) playing = false;
    else if (section.getBoundingClientRect().top < innerHeight) {
      playing = true;
      start();
    }
  });

  // pause while the pointer is over the circle (or a finger is on it)
  const deck = ring.parentElement;
  deck.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && (paused = true));
  deck.addEventListener('pointerleave', () => (paused = false));
  deck.addEventListener('touchstart', () => (paused = true), { passive: true });
  deck.addEventListener('touchend', () => setTimeout(() => (paused = false), 1500), { passive: true });

  render();

  ring.addEventListener('click', (e) => {
    const c = e.target.closest('[data-i]');
    if (c) onOpen(+c.dataset.i);
  });
}
