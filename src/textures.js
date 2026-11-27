import * as THREE from 'three';

const SERIF = '"Bodoni Moda", Didot, Georgia, serif';
const SANS = 'Jost, Futura, system-ui, sans-serif';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function finish(c, { repeat } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
}

/** Warm oak planks */
export function woodFloor(repeat) {
  const [c, g] = canvas(1024, 1024);
  const rows = 6;
  const h = c.height / rows;
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let r = 0; r < rows; r++) {
    let x = -rnd() * 400;
    while (x < c.width) {
      const len = 300 + rnd() * 380;
      const l = 40 + rnd() * 9;
      g.fillStyle = `hsl(${26 + rnd() * 6}, ${24 + rnd() * 8}%, ${l}%)`;
      g.fillRect(x, r * h, len, h);
      // grain
      for (let k = 0; k < 14; k++) {
        g.strokeStyle = `rgba(70,40,20,${0.04 + rnd() * 0.07})`;
        g.lineWidth = 1 + rnd() * 2;
        const y = r * h + rnd() * h;
        g.beginPath();
        g.moveTo(x, y);
        g.bezierCurveTo(x + len * 0.3, y + (rnd() - 0.5) * 10, x + len * 0.7, y + (rnd() - 0.5) * 10, x + len, y);
        g.stroke();
      }
      g.fillStyle = 'rgba(40,22,10,0.35)';
      g.fillRect(x, r * h, 2, h);
      x += len;
    }
    g.fillStyle = 'rgba(40,22,10,0.4)';
    g.fillRect(0, r * h, c.width, 2);
  }
  return finish(c, { repeat });
}

/** Barely-there plaster noise for walls */
export function plaster(repeat) {
  const [c, g] = canvas(512, 512);
  g.fillStyle = '#f2eee5';
  g.fillRect(0, 0, 512, 512);
  const img = g.getImageData(0, 0, 512, 512);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 7;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
  return finish(c, { repeat });
}

/** Dark stone for the courtyard outside the entrance */
export function stone(repeat) {
  const [c, g] = canvas(512, 512);
  g.fillStyle = '#3a342e';
  g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 4; x++) {
      const l = 22 + Math.random() * 6;
      g.fillStyle = `hsl(30, 8%, ${l}%)`;
      g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122);
    }
  return finish(c, { repeat });
}

/** Museum wall label beside each painting */
export function plaque(art, index) {
  const [c, g] = canvas(640, 360);
  g.fillStyle = '#fbf9f4';
  g.fillRect(0, 0, 640, 360);
  g.fillStyle = '#8a7f72';
  g.font = `500 22px ${SANS}`;
  g.fillText(String(index + 1).padStart(2, '0'), 40, 60);
  g.fillStyle = '#1f1b17';
  g.font = `400 44px ${SERIF}`;
  wrap(g, art.title, 40, 125, 560, 52, 2);
  g.fillStyle = '#4a433b';
  g.font = `400 26px ${SANS}`;
  g.fillText(`${art.year}`, 40, 235);
  g.fillText(art.medium, 40, 272);
  g.fillText(art.size, 40, 309);
  if (art.available) {
    g.fillStyle = '#9a7b4f';
    g.beginPath();
    g.arc(592, 300, 9, 0, Math.PI * 2);
    g.fill();
  }
  return finish(c);
}

/** Large lettering (entrance sign, end wall) */
export function lettering({ w = 2048, h = 512, bg = null, lines }) {
  const [c, g] = canvas(w, h);
  if (bg) {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const l of lines) {
    g.fillStyle = l.color;
    g.font = l.font;
    if (l.spacing) g.letterSpacing = l.spacing;
    g.fillText(l.text, w / 2, l.y * h);
    g.letterSpacing = '0px';
  }
  return finish(c);
}

function wrap(g, text, x, y, max, lh, maxLines) {
  const words = text.split(' ');
  let line = '';
  let n = 0;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (g.measureText(test).width > max && line) {
      g.fillText(line, x, y + n * lh);
      line = w;
      if (++n >= maxLines) return;
    } else line = test;
  }
  g.fillText(line, x, y + n * lh);
}

export const FONTS = { SERIF, SANS };
