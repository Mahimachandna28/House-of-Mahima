/*
 * Home page effects:
 *  - brushSwash: a dry-brush stroke of paint painted under "House of Mahima"
 *    (the heading itself is revealed by the same stroke, see splash.css)
 *  - setupSpecks: tiny gold and colour flecks drifting through the hero
 *  - setupThread: a thin gold thread that draws itself down the page as you
 *    scroll, weaving from section to section
 * Visitors who prefer reduced motion get everything still: the stroke and the
 * thread are shown already drawn, and the flecks stay put.
 */
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const SVGNS = 'http://www.w3.org/2000/svg';

// ── 2. Brushstroke under the name ───────────────────────────────────────────
export function brushSwash(h1) {
  if (!h1 || h1.querySelector('.swash')) return;
  // a pseudo-random but fixed pattern, so the stroke looks the same every visit
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const inks = ['#b5523b', '#c98a4b', '#d9b36c', '#a8442f', '#e0bf7d'];
  const bristles = [];
  for (let i = 0; i < 15; i++) {
    const y = 8 + i * 6 + (rnd() - 0.5) * 3;
    const x0 = 4 + rnd() * 26; // bristles touch down unevenly…
    const x1 = 930 + rnd() * 66; // …and lift off unevenly, like a real brush
    const w = 10 + rnd() * 8;
    const wob = (rnd() - 0.5) * 9;
    const d = `M${x0.toFixed(1)} ${y.toFixed(1)} C ${(x0 + 280).toFixed(1)} ${(y + wob).toFixed(1)}, ${(x1 - 300).toFixed(1)} ${(y - wob * 0.8).toFixed(1)}, ${x1.toFixed(1)} ${(y + wob * 0.3).toFixed(1)}`;
    bristles.push(
      `<path d="${d}" pathLength="1" stroke="${inks[i % inks.length]}" stroke-width="${w.toFixed(1)}" stroke-opacity="${(0.45 + rnd() * 0.5).toFixed(2)}" style="--bd:${Math.round(rnd() * 140)}ms"/>`,
    );
  }
  const svg = `<svg class="swash" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs><filter id="swash-rough" x="-2%" y="-30%" width="104%" height="160%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035 0.6" numOctaves="2" seed="4"/>
      <feDisplacementMap in="SourceGraphic" scale="9"/>
    </filter></defs>
    <g fill="none" stroke-linecap="round" filter="url(#swash-rough)">${bristles.join('')}</g>
  </svg>`;
  h1.insertAdjacentHTML('beforeend', svg);

  // lay the stroke under the last line of the name, sized to its words
  const el = h1.querySelector('.swash');
  const fit = () => {
    const rects = [];
    const walk = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement.closest('svg') || !n.textContent.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    const range = document.createRange();
    for (let n; (n = walk.nextNode()); ) {
      range.selectNodeContents(n);
      rects.push(...[...range.getClientRects()].filter((r) => r.width > 1));
    }
    if (!rects.length) return;
    const lastBottom = Math.max(...rects.map((r) => r.bottom));
    const line = rects.filter((r) => r.bottom > lastBottom - 4);
    const box = h1.getBoundingClientRect();
    const fs = parseFloat(getComputedStyle(h1).fontSize);
    const left = Math.min(...line.map((r) => r.left)) - box.left - fs * 0.08;
    const right = Math.max(...line.map((r) => r.right)) - box.left + fs * 0.14;
    const bottom = lastBottom - box.top;
    Object.assign(el.style, {
      left: `${left}px`,
      width: `${right - left}px`,
      height: `${fs * 0.5}px`,
      top: `${bottom - fs * 0.74}px`,
      bottom: 'auto',
    });
  };
  fit();
  document.fonts?.ready.then(fit);
  new ResizeObserver(fit).observe(h1);
}

// ── 3. Floating paint specks in the hero ────────────────────────────────────
export function setupSpecks(hero) {
  if (!hero) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-specks';
  canvas.setAttribute('aria-hidden', 'true');
  (hero.querySelector('.hero-photo') || hero.firstElementChild).after(canvas);
  const ctx = canvas.getContext('2d');

  // warm golds, saffron, vermilion, cream and a touch of Adiyogi blue
  const COLORS = ['#f0cf8e', '#e0a85c', '#f6e7cc', '#d0684a', '#e8b9a2', '#9fb6e0', '#f3d9a0'];
  const sprites = COLORS.map((c) => {
    const s = document.createElement('canvas');
    s.width = s.height = 48;
    const g = s.getContext('2d');
    const grad = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    grad.addColorStop(0, '#fff');
    grad.addColorStop(0.12, c);
    grad.addColorStop(0.35, c + '88');
    grad.addColorStop(1, c + '00');
    g.fillStyle = grad;
    g.fillRect(0, 0, 48, 48);
    return s;
  });

  let w = 0, h = 0, dpr = 1, specks = [];
  const make = (anywhere) => {
    const z = Math.random() ** 1.6; // most specks far away and small, a few close and bright
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10 + Math.random() * 40,
      z,
      r: 0.7 + z * 2.6,
      rise: 5 + z * 16, // px per second, drifting slowly upwards
      sway: 6 + Math.random() * 18,
      swayT: 0.15 + Math.random() * 0.35,
      tw: 0.6 + Math.random() * 1.8,
      ph: Math.random() * Math.PI * 2,
      a: 0.35 + z * 0.6,
      s: sprites[(Math.random() * sprites.length) | 0],
    };
  };
  const resize = () => {
    const r = hero.getBoundingClientRect();
    dpr = Math.min(2, devicePixelRatio || 1);
    w = r.width;
    h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const n = Math.round(Math.min(78, Math.max(26, (w * h) / 19000)));
    while (specks.length < n) specks.push(make(true));
    specks.length = n;
  };

  // the cursor nudges the specks a little, more for the near ones (depth)
  let mx = 0, my = 0, px = 0, py = 0;
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = hero.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width - 0.5;
    my = (e.clientY - r.top) / r.height - 0.5;
  });

  let t = 0, last = 0, running = false, visible = true;
  const draw = () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    for (const p of specks) {
      const x = p.x + Math.sin(t * p.swayT + p.ph) * p.sway - px * 30 * p.z;
      const y = p.y - py * 20 * p.z;
      const a = p.a * (0.6 + 0.4 * Math.sin(t * p.tw + p.ph));
      const size = p.r * 6;
      ctx.globalAlpha = a;
      ctx.drawImage(p.s, x - size / 2, y - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
  };
  const frame = (now) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    t += dt;
    px += (mx - px) * (1 - Math.exp(-dt * 2.5));
    py += (my - py) * (1 - Math.exp(-dt * 2.5));
    for (let i = 0; i < specks.length; i++) {
      const p = specks[i];
      p.y -= p.rise * dt;
      if (p.y < -20) specks[i] = make(false);
    }
    draw();
    requestAnimationFrame(frame);
  };
  const update = () => {
    const should = visible && !document.hidden && !reduced();
    if (should && !running) {
      running = true;
      last = 0;
      requestAnimationFrame(frame);
    } else if (!should) running = false;
  };

  new ResizeObserver(() => {
    resize();
    draw();
  }).observe(hero);
  resize();
  draw();
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    update();
  }).observe(hero);
  document.addEventListener('visibilitychange', update);
}

// ── 11. A gold thread down the page ─────────────────────────────────────────
export function setupThread(main) {
  if (!main) return;
  const sections = [...main.children].filter((el) => el.tagName === 'SECTION');
  if (sections.length < 3) return;
  const [hero, ...rest] = sections;

  const svg = document.createElementNS(SVGNS, 'svg');
  svg.classList.add('gold-thread');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.innerHTML = `
    <path class="gt-glow" fill="none"/>
    <path class="gt-line" fill="none"/>
    <g class="gt-knots"></g>
    <circle class="gt-head" r="3.2"/>`;
  main.append(svg);
  const glow = svg.querySelector('.gt-glow');
  const line = svg.querySelector('.gt-line');
  const knotsG = svg.querySelector('.gt-knots');
  const head = svg.querySelector('.gt-head');

  // where a section's content begins and ends, so the thread only crosses in the open space between sections
  const CONTENT = 'h1, h2, h3, p, img, .deck, .works, .frame, .actions, .how, .ticks, .deck-foot, .section-head';
  const span = (sec, top0) => {
    let a = Infinity, b = -Infinity;
    for (const el of sec.querySelectorAll(CONTENT)) {
      const r = el.getBoundingClientRect();
      if (!r.height || !r.width) continue;
      a = Math.min(a, r.top);
      b = Math.max(b, r.bottom);
    }
    const s = sec.getBoundingClientRect();
    if (a === Infinity) (a = s.top + 40), (b = s.bottom - 40);
    return { top: s.top - top0, bottom: s.bottom - top0, a: a - top0, b: b - top0 };
  };

  let total = 0, samples = [], knots = [], drawn = 0, target = 0, raf = 0;

  const build = () => {
    const top0 = main.getBoundingClientRect().top;
    const W = main.clientWidth;
    const H = main.scrollHeight;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.height = `${H}px`;

    const wrap = main.querySelector('.wrap');
    const wrapLeft = wrap ? wrap.getBoundingClientRect().left : 40;
    const gutter = Math.max(9, Math.min(wrapLeft * 0.42, 64));
    const xFor = (side) => (side === 'L' ? gutter : W - gutter);

    const h = hero.getBoundingClientRect();
    const start = { x: W / 2, y: h.bottom - top0 - 2 };
    let d = `M${start.x} ${start.y}`;
    knots = [];
    let prev = { x: start.x, y: start.y };
    const cross = (to) => {
      const dy = to.y - prev.y;
      d += ` C ${prev.x} ${prev.y + dy * 0.62}, ${to.x} ${to.y - dy * 0.62}, ${to.x} ${to.y}`;
      prev = to;
    };
    const run = (x, y1) => {
      // down the side, with a gentle sway like a loose thread
      const n = Math.max(1, Math.round((y1 - prev.y) / 260));
      const step = (y1 - prev.y) / n;
      for (let i = 0; i < n; i++) {
        const sway = (i % 2 ? -1 : 1) * Math.min(10, gutter * 0.5);
        const y0 = prev.y;
        d += ` C ${x + sway} ${y0 + step * 0.35}, ${x + sway} ${y0 + step * 0.65}, ${x} ${y0 + step}`;
        prev = { x, y: y0 + step };
      }
    };

    rest.forEach((sec, k) => {
      const s = span(sec, top0);
      const last = k === rest.length - 1;
      if (last) {
        // the thread ends in a small knot, just above the final invitation
        const end = { x: W / 2, y: Math.max(s.top + 10, s.a - 34) };
        cross(end);
        knots.push(end);
        return;
      }
      const x = xFor(k % 2 ? 'R' : 'L');
      const enter = { x, y: Math.max(s.top + 8, s.a - 16) };
      cross(enter);
      knots.push(enter);
      run(x, Math.min(s.bottom - 8, s.b + 16));
    });

    line.setAttribute('d', d);
    glow.setAttribute('d', d);
    total = line.getTotalLength();
    for (const p of [line, glow]) {
      p.style.strokeDasharray = `${total} ${total}`;
    }

    // a table of (length → y) to find how far to draw for a given scroll position
    samples = [];
    for (let l = 0; l <= total; l += 6) samples.push([l, line.getPointAtLength(l).y]);
    samples.push([total, line.getPointAtLength(total).y]);
    knotsG.innerHTML = knots.map((k, i) => `<g class="gt-knot" data-i="${i}" transform="translate(${k.x} ${k.y})"><circle r="6.5" class="gt-ring"/><path d="M0 -4.2 L4.2 0 L0 4.2 L-4.2 0 Z"/></g>`).join('');
    knots.forEach((k) => (k.len = lenAtY(k.y)));
    if (reduced()) (drawn = target = total), paint();
    else onScroll(true);
  };

  const lenAtY = (y) => {
    let lo = 0, hi = samples.length - 1;
    if (!samples.length || y <= samples[0][1]) return 0;
    if (y >= samples[hi][1]) return total;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (samples[mid][1] <= y) lo = mid;
      else hi = mid;
    }
    const [l0, y0] = samples[lo], [l1, y1] = samples[hi];
    return l0 + ((y - y0) / Math.max(0.001, y1 - y0)) * (l1 - l0);
  };

  const paint = () => {
    const off = Math.max(0, total - drawn);
    line.style.strokeDashoffset = off;
    glow.style.strokeDashoffset = off;
    const tipOn = drawn > 4 && drawn < total - 4 && !reduced();
    head.style.opacity = tipOn ? 1 : 0;
    if (tipOn) {
      const p = line.getPointAtLength(drawn);
      head.setAttribute('cx', p.x);
      head.setAttribute('cy', p.y);
    }
    knotsG.querySelectorAll('.gt-knot').forEach((g, i) => g.classList.toggle('on', drawn >= knots[i].len - 2));
  };

  const tick = () => {
    const diff = target - drawn;
    drawn += Math.abs(diff) < 0.5 ? diff : diff * 0.14;
    paint();
    raf = Math.abs(target - drawn) > 0.5 ? requestAnimationFrame(tick) : 0;
  };
  const onScroll = (jump) => {
    if (reduced()) return;
    const top0 = main.getBoundingClientRect().top;
    // the tip of the thread sits a little below the middle of the screen
    target = lenAtY(innerHeight * 0.68 - top0);
    if (jump === true) (drawn = target), paint();
    else if (!raf) raf = requestAnimationFrame(tick);
  };

  let t;
  const rebuild = () => {
    clearTimeout(t);
    t = setTimeout(build, 120);
  };
  addEventListener('scroll', onScroll, { passive: true });
  new ResizeObserver(rebuild).observe(main);
  addEventListener('load', rebuild);
  document.fonts?.ready.then(rebuild);
  build();
}
