import { revealHero } from './hero.js';
import '@fontsource/pinyon-script/400.css';
import './styles/splash.css';

/*
 * Opening animation for the home page:
 *  1. "House of Mahima" in script on a cream screen
 *  2. the cream screen sweeps up, carrying the name, trailed by curved bands of
 *     colour, uncovering the page like a curtain
 *  3. the hero's lines rise into place and the studio photo unveils (src/hero.js)
 * Click, tap or any key skips it. Visitors who prefer reduced motion don't see it.
 * It plays once per visit (sessionStorage), and never when coming from another page of the site.
 */
const HOLD = 1300; // ms the name stays on screen before the sweep
const SWEEP = 1050; // ms for the curtain to pass
const BANDS = ['#b5523b', '#e8c3a5', '#2a1d15', '#8a5a36', '#d6b892', '#c4a26b', '#4a3426'];

export function playSplash() {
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
    revealHero();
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


  let done = false;
  const sheet = el.querySelector('.splash-sheet');
  const reveal = () => revealHero();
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
