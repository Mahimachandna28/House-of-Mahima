/*
 * "From the collection": the paintings travel in a slow, continuous series
 * along a wide, gently curved path. Each one enters from the right, rises to
 * the centre where it is largest, leans and tilts a little as it follows the
 * curve, and leaves on the left, looping seamlessly through all the works.
 *
 * Every card is always fully opaque and sharp; cards are only ever hidden once
 * they are off the edge of the screen, so nothing faded sits behind the series.
 * Hover pauses; on touch screens the row can be swiped.
 */
const SPEED = 54; // px per second, calm but lively
const ENTER = 1.8; // seconds for the series to glide in when the section appears
const DWELL = 2; // phones: seconds each painting rests still in the centre before the next glides in

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const easeOut = (t) => 1 - (1 - t) ** 3;

export function setupDeck({ section, ring, dots, caption, works, onOpen }) {
  const N = works.length;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  ring.innerHTML = works
    .map(
      (a, i) => `<button class="deck-card" data-i="${i}" tabindex="-1" aria-label="${esc(a.title)}">
        <span class="deck-index">${String(i + 1).padStart(2, '0')}</span>
        <span class="deck-art${a.shape === 'round' ? ' round' : ''}"><img src="${esc(a.image)}" alt="" /></span>
        <span class="deck-title">${esc(a.title)}</span>
      </button>`
    )
    .join('');
  dots.innerHTML = works.map(() => '<li></li>').join('');
  const cards = [...ring.children];
  const dotEls = [...dots.children];
  const stage = ring.parentElement;

  // layout, recomputed on resize
  let W, S, L, half, depth, lift, P, phone, tilt;
  const measure = () => {
    const vw = stage.clientWidth || innerWidth;
    W = cards[0].offsetWidth || 260;
    half = vw / 2;
    phone = vw < 700;
    tilt = phone ? 0.55 : 1;
    // spacing between paintings, and a loop long enough that the wrap-around
    // always happens well off-screen
    S = Math.max(W * (phone ? 1.12 : 1.3), (vw + 3 * W) / N);
    L = S * N;
    depth = phone ? 110 : 300; // how far cards recede towards the edges (px)
    lift = phone ? 18 : 58; // how far they drop along the curve (px)
    P = parseFloat(getComputedStyle(stage).perspective) || 1800;
  };

  let offset = 0;
  let enterT = 0; // 0 → 1 while the series glides in
  let playing = false;
  let paused = false;
  let drag = null;
  let vel = 0; // swipe momentum (px/s)
  let front = -1;
  let target = 0; // phones: the painting to rest on
  let dwell = 0;

  function render() {
    const glide = (1 - easeOut(enterT)) * half * 1.6; // series starts shifted right and glides into place
    let f = 0;
    let best = Infinity;
    for (let i = 0; i < N; i++) {
      let x = (((i * S - offset + glide) % L) + L) % L;
      if (x > L / 2) x -= L;
      const t = clamp(x / half, -1.5, 1.5); // -1 … 1 across the screen
      const z = -depth * t * t;
      const y = lift * t * t;
      const ry = -t * 22 * tilt; // turn to follow the curve
      const rz = t * 4.5 * tilt; // gentle roll, like riding the rim of a wheel
      const s = 1 + 0.09 * Math.max(0, 1 - Math.abs(x) / S); // the centre painting is a touch larger
      const c = cards[i];
      // where it lands on screen, to hide it only once it is fully off the edge
      const screenX = (x * P) / (P - z);
      const off = Math.abs(screenX) - (W * s) / 2 > half + 30;
      c.style.visibility = off ? 'hidden' : 'visible';
      c.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`;
      c.style.zIndex = String(1000 - Math.round(Math.abs(x)));
      if (Math.abs(x) < best) (best = Math.abs(x)), (f = i);
    }
    if (f !== front) {
      front = f;
      cards.forEach((c, i) => {
        c.classList.toggle('is-front', i === f);
        c.tabIndex = i === f ? 0 : -1;
      });
      dotEls.forEach((d, i) => (d.className = i === f ? 'is-front' : ''));
      caption.innerHTML = `<strong>${esc(works[f].title)}</strong><span>Click to view</span>`;
      dots.setAttribute('aria-label', `Painting ${f + 1} of ${N}: ${works[f].title}`);
    }
  }

  let raf = 0;
  let last = 0;
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (enterT < 1) enterT = Math.min(1, enterT + dt / ENTER);
    if (!drag) {
      if (phone) {
        // phones: glide to a painting, rest it in the centre, then glide on to the next
        // the rest timer starts only once the painting has settled in the centre
        if (!paused && Math.abs(target - offset) < 2 && (dwell += dt) > DWELL) (dwell = 0), (target += S);
        offset += (target - offset) * (1 - Math.exp(-dt * 4));
      } else if (Math.abs(vel) > 2) {
        offset += vel * dt;
        vel *= Math.exp(-dt * 3);
      } else if (!paused) offset += SPEED * dt;
    }
    render();
    raf = playing ? requestAnimationFrame(tick) : 0;
  }
  const start = () => {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  measure();
  render();
  addEventListener('resize', () => (measure(), render()));

  // glide in when the section comes into view; run only while it is visible
  new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) {
        playing = true;
        start();
      } else {
        playing = false;
        enterT = 0; // glide in again next time
        render();
      }
    },
    { threshold: 0 }
  ).observe(section);
  document.addEventListener('visibilitychange', () => {
    const r = section.getBoundingClientRect();
    if (document.hidden) playing = false;
    else if (r.top < innerHeight && r.bottom > 0) {
      playing = true;
      start();
    }
  });

  // the cursor resting on a painting stops the series; leaving it lets it carry on
  ring.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'mouse' && e.target.closest('.deck-card')) paused = true;
  });
  ring.addEventListener('pointerout', (e) => {
    if (e.pointerType === 'mouse' && !e.relatedTarget?.closest?.('.deck-card')) paused = false;
  });
  stage.addEventListener('pointerleave', () => (paused = false));

  // swipe: drag with a finger or the mouse; the series keeps moving afterwards
  stage.addEventListener('dragstart', (e) => e.preventDefault());
  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = { last: e.clientX, t: performance.now(), moved: 0, id: e.pointerId };
    vel = 0;
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.last;
    const now = performance.now();
    drag.moved += Math.abs(dx);
    if (drag.moved > 8 && !drag.captured) {
      drag.captured = true;
      stage.setPointerCapture?.(e.pointerId);
      stage.classList.add('is-dragging');
    }
    offset -= dx;
    vel = (-dx / Math.max(1, now - drag.t)) * 1000;
    drag.last = e.clientX;
    drag.t = now;
  });
  const end = () => {
    if (!drag) return;
    stage.dataset.dragged = drag.moved > 8 ? '1' : '';
    stage.classList.remove('is-dragging');
    if (performance.now() - drag.t > 120) vel = 0; // held still before letting go: no fling
    drag = null;
    vel = clamp(vel, -1600, 1600);
    // phones: settle on the painting the swipe was heading for
    target = Math.round((offset + vel * 0.18) / S) * S;
    dwell = 0;
    if (phone) vel = 0;
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);

  // trackpad: a sideways two-finger swipe moves the series too
  stage.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // normal page scrolling
      e.preventDefault();
      offset += e.deltaX;
      vel = clamp(e.deltaX * 30, -1200, 1200);
      target = Math.round(offset / S) * S;
      dwell = 0;
    },
    { passive: false },
  );

  // keyboard: arrows step through the series
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') (vel = 0), (offset += S), (target += S);
    else if (e.key === 'ArrowLeft') (vel = 0), (offset -= S), (target -= S);
    else return;
    e.preventDefault();
    render();
    cards[front].focus({ preventScroll: true });
  });

  ring.addEventListener('click', (e) => {
    if (stage.dataset.dragged) return void (stage.dataset.dragged = '');
    const c = e.target.closest('[data-i]');
    if (c) onOpen(+c.dataset.i);
  });
}
