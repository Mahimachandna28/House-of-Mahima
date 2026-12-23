// Home hero: the entrance (lines rise, text and buttons follow, the studio photo unveils)
// and a little depth as the visitor moves the mouse or scrolls. CSS does the drawing;
// this file only adds `hero-in` at the right moment and feeds the parallax variables.

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let revealed = false;

/** Start the entrance once the photo is ready (at most 1.4 s wait), so it never unveils an empty frame. */
export function revealHero() {
  if (revealed) return;
  revealed = true;
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const img = hero.querySelector('.hero-frame img');
  const ready = img && !img.complete ? Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 1400))]) : Promise.resolve();
  ready.then(() => requestAnimationFrame(() => hero.classList.add('hero-in')));
}

/** Gentle parallax: the photo and its plate drift apart with the pointer, and the photo glides as the page scrolls. */
export function heroMotion() {
  const hero = document.querySelector('.hero');
  const fig = hero?.querySelector('.hero-figure');
  if (!fig || reduced()) return;

  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let tx = 0, ty = 0, cx = 0, cy = 0, sy = 0, cs = 0, raf = 0;

  const tick = () => {
    cx += (tx - cx) * 0.07;
    cy += (ty - cy) * 0.07;
    cs += (sy - cs) * 0.18;
    fig.style.setProperty('--px', cx.toFixed(4));
    fig.style.setProperty('--py', cy.toFixed(4));
    fig.style.setProperty('--sy', cs.toFixed(1));
    raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.0005 || Math.abs(sy - cs) > 0.1 ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

  if (fine) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      kick();
    });
    hero.addEventListener('pointerleave', () => { tx = ty = 0; kick(); });
  }
  addEventListener('scroll', () => {
    const h = hero.offsetHeight;
    sy = Math.min(scrollY, h);
    kick();
  }, { passive: true });
}
