import '@fontsource/pinyon-script/400.css';
import './styles/splash.css';

/*
 * Opening animation for the home page:
 *  1. "House of Mahima" in script on a cream screen
 *  2. the cream screen sweeps up, carrying the name, trailed by curved bands of
 *     colour, uncovering the page like a curtain
 *  3. the hero heading's letters fade in one by one, then the text and buttons
 * Click, tap or any key skips it. Visitors who prefer reduced motion don't see it.
 * It plays once per visit (sessionStorage), and never when coming from another page of the site.
 */
const HOLD = 1300; // ms the name stays on screen before the sweep
const SWEEP = 1050; // ms for the curtain to pass
const BANDS = ['#b5523b', '#e8c3a5', '#2a1d15', '#8a5a36', '#d6b892', '#c4a26b', '#4a3426'];

export function playSplash() {
  const hero = document.querySelector('.hero');
  let seen = false;
  try {
    seen = !!sessionStorage.getItem('hom-splash-seen');
    sessionStorage.setItem('hom-splash-seen', '1');
  } catch {}
  // only for visitors arriving from outside: coming from another page of the site
  // (Home, the logo, "Back to the website" in the gallery) goes straight to the home page
  let fromSite = false;
  try {
    fromSite = !!document.referrer && new URL(document.referrer).origin === location.origin;
  } catch {}
  if (seen || fromSite || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.remove('splash-pending');
    // no curtain: the heading still writes itself in as the page appears
    if (hero && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      prepareHero(hero);
      requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('hero-in')));
    }
    return;
  }

  // the curtain: cream top (with the name) + curved bands, as one tall shape that slides up
  const B = 9; // band height (vh)
  const D = 8; // depth of each curve (vh)
  const H = 100 + BANDS.length * B + D; // total height (vh)
  const curve = (y) => `Q50 ${y + D} 100 ${y}`;
  const paths = [
    `<path fill="#f7f1e8" d="M0 0 H100 V100 Q50 ${100 + D} 0 100 Z"/>`,
    ...BANDS.map((c, k) => {
      const y = 100 + k * B - 0.4; // a hair of overlap so no seams show
      const y2 = y + B + 0.4;
      return `<path fill="${c}" d="M0 ${y} ${curve(y)} V${y2} Q50 ${y2 + D} 0 ${y2} Z"/>`;
    }),
  ];
  const el = document.createElement('div');
  el.className = 'splash';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `
    <div class="splash-sheet" style="height:${H}vh">
      <svg viewBox="0 0 100 ${H}" preserveAspectRatio="none">${paths.join('')}</svg>
      <p class="splash-name"><span class="in">House <span>of</span> Mahima</span></p>
    </div>`;
  document.body.prepend(el);
  document.documentElement.classList.add('splash-on');
  document.documentElement.classList.remove('splash-pending');

  prepareHero(hero);

  let done = false;
  const sheet = el.querySelector('.splash-sheet');
  const reveal = () => hero?.classList.add('hero-in');
  const finish = () => {
    if (done) return;
    done = true;
    el.remove();
    document.documentElement.classList.remove('splash-on');
    reveal();
  };
  const sweep = () => {
    sheet.style.transition = `transform ${SWEEP}ms cubic-bezier(0.72, 0, 0.28, 1)`;
    sheet.style.transform = `translateY(-${H}vh)`;
    // start the heading as the last bands clear the middle of the screen
    setTimeout(reveal, SWEEP * 0.62);
    setTimeout(finish, SWEEP + 60);
  };
  const timer = setTimeout(sweep, HOLD);
  const skip = () => {
    clearTimeout(timer);
    finish();
  };
  el.addEventListener('pointerdown', skip);
  addEventListener('keydown', skip, { once: true });
}

/* Splits the hero heading into letters and the line under it into words, so they
   can fade in one after another; then a soft gold light passes over "Mahima". */
function prepareHero(hero) {
  const h1 = hero.querySelector('h1');
  let after = 800;
  if (h1) {
    let n = 0;
    const split = (node) => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.append(' ');
            const word = document.createElement('span');
            word.className = 'word';
            for (const ch of part) {
              const s = document.createElement('span');
              s.className = 'ch';
              s.style.setProperty('--d', `${180 + n++ * 45}ms`);
              s.textContent = ch;
              word.append(s);
            }
            frag.append(word);
          });
          child.replaceWith(frag);
        } else split(child);
      }
    };
    h1.setAttribute('aria-label', h1.textContent);
    split(h1);
    after = 180 + n * 45 + 150;
    const last = [...h1.querySelectorAll('.word')].pop();
    last?.classList.add('shine-word');
    last?.querySelectorAll('.ch').forEach((c, i) => c.style.setProperty('--g', `${after + 1100 + i * 80}ms`));
  }
  const lede = hero.querySelector('.lede');
  if (lede) {
    let w = 0;
    const words = (node) => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.append(part);
            const s = document.createElement('span');
            s.className = 'lw';
            s.style.setProperty('--d', `${after + w++ * 28}ms`);
            s.textContent = part;
            frag.append(s);
          });
          child.replaceWith(frag);
        } else words(child);
      }
    };
    words(lede);
    after += w * 28;
  }
  hero.style.setProperty('--after-title', `${after}ms`);
  hero.classList.add('hero-intro');
}
