/*
 * The House of Mahima crest: a monogram "M" beneath a Mughal jharokha arch
 * crowned with a lotus finial, held by two laurel branches.
 * One geometry, drawn two ways: as SVG for the website, and onto a <canvas>
 * for the 3D gallery (fonts inside SVG images aren't available to canvas).
 * Coordinates are in a 200 × 240 box.
 */

// ogee (pointed, S-curved) arch: outer and inner lines
const ARCH_OUTER = 'M44 206 L44 124 C44 92 62 74 82 62 C92 56 98 50 100 38 C102 50 108 56 118 62 C138 74 156 92 156 124 L156 206';
const ARCH_INNER = 'M54 206 L54 127 C54 99 70 84 88 73 C95 69 99 63 100 55 C101 63 105 69 112 73 C130 84 146 99 146 127 L146 206';
// lotus-bud finial (kalash) on the apex
const FINIAL = 'M100 38 C94 34 93 28 100 18 C107 28 106 34 100 38 Z M100 18 L100 9';
const BASE = 'M36 206 L164 206 M40 212 L160 212';
// small cusps (scallops) under the inner arch, typical of a jharokha
const CUSPS = [
  [66, 98],
  [80, 84],
  [100, 76],
  [120, 84],
  [134, 98],
];

// laurel: leaves along a curve from the base up the side of the arch
function laurel(side) {
  const leaves = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    // quadratic curve from base centre outwards and up
    const p0 = [100 - side * 12, 226];
    const p1 = [100 - side * 92, 214];
    const p2 = [100 - side * 70, 96];
    const x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0];
    const y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1];
    const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
    const dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
    const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
    const size = 1 - t * 0.35;
    leaves.push({ x, y, ang: ang + 38, rx: 8.5 * size, ry: 3.3 * size }); // outer leaf
    leaves.push({ x, y, ang: ang - 38, rx: 8.5 * size, ry: 3.3 * size }); // inner leaf
  }
  const stem = `M${100 - side * 12} 226 Q${100 - side * 92} 214 ${100 - side * 70} 96`;
  return { leaves, stem };
}
const LAURELS = [laurel(1), laurel(-1)];

const f = (n) => +n.toFixed(2);

/** The crest as an SVG string. */
export function crestSVG({ gold = '#b08d57', ink = '#1f1b17', label = 'House of Mahima crest' } = {}) {
  const leaves = LAURELS.flatMap((l) =>
    l.leaves.map(
      (e) => `<ellipse cx="${f(e.x + Math.cos((e.ang * Math.PI) / 180) * e.rx)}" cy="${f(e.y + Math.sin((e.ang * Math.PI) / 180) * e.rx)}" rx="${f(e.rx)}" ry="${f(e.ry)}" transform="rotate(${f(e.ang)} ${f(e.x + Math.cos((e.ang * Math.PI) / 180) * e.rx)} ${f(e.y + Math.sin((e.ang * Math.PI) / 180) * e.rx)})"/>`
    )
  );
  const stems = LAURELS.map((l) => `<path d="${l.stem}"/>`).join('');
  const cusps = CUSPS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4"/>`).join('');
  return `<svg class="crest" viewBox="0 0 200 240" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
  <g fill="none" stroke="${gold}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="${ARCH_OUTER}"/><path d="${ARCH_INNER}" stroke-width="1.2"/><path d="${BASE}" stroke-width="1.4"/>
    <path d="${FINIAL}" stroke-width="1.6"/>${stems}
  </g>
  <g fill="${gold}">${cusps}${leaves.join('')}</g>
  <text x="100" y="170" text-anchor="middle" font-family="'Cormorant Garamond', Georgia, serif" font-size="92" font-weight="500" fill="${ink}">M</text>
</svg>`;
}

/** Draw the crest onto a 2D canvas context, centred at (cx, cy), `height` px tall. */
export function drawCrest(g, cx, cy, height, { gold = '#b08d57', ink = '#1f1b17', serif = 'Georgia, serif' } = {}) {
  const s = height / 240;
  g.save();
  g.translate(cx - 100 * s, cy - 120 * s);
  g.scale(s, s);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = gold;
  g.lineWidth = 2.2;
  g.stroke(new Path2D(ARCH_OUTER));
  g.lineWidth = 1.2;
  g.stroke(new Path2D(ARCH_INNER));
  g.lineWidth = 1.4;
  g.stroke(new Path2D(BASE));
  g.lineWidth = 1.6;
  g.stroke(new Path2D(FINIAL));
  g.lineWidth = 2.2;
  for (const l of LAURELS) g.stroke(new Path2D(l.stem));
  g.fillStyle = gold;
  for (const [x, y] of CUSPS) {
    g.beginPath();
    g.arc(x, y, 2.4, 0, Math.PI * 2);
    g.fill();
  }
  for (const l of LAURELS)
    for (const e of l.leaves) {
      const a = (e.ang * Math.PI) / 180;
      g.beginPath();
      g.ellipse(e.x + Math.cos(a) * e.rx, e.y + Math.sin(a) * e.rx, e.rx, e.ry, a, 0, Math.PI * 2);
      g.fill();
    }
  g.fillStyle = ink;
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.font = `500 92px ${serif}`;
  g.fillText('M', 100, 170);
  g.restore();
}
