import * as THREE from 'three';
import { drawCrest } from './crest.js';

const SERIF = '"Cormorant Garamond", Georgia, serif';
const SANS = 'Inter, system-ui, sans-serif';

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
  g.font = `600 50px ${SERIF}`;
  wrap(g, art.title, 40, 125, 560, 52, 2);
  g.fillStyle = '#4a433b';
  // museum label: year, medium and size, skipping any that aren't filled in;
  // with none of them, a short line about the work instead
  const details = [art.year, art.medium, art.size].filter((x) => String(x ?? '').trim());
  if (details.length) {
    g.font = `400 26px ${SANS}`;
    details.forEach((d, i) => g.fillText(String(d), 40, 235 + i * 37));
  } else if (art.description) {
    g.font = `400 22px ${SANS}`;
    wrap(g, art.description, 40, 232, 520, 31, 3);
  }
  if (art.available) {
    g.fillStyle = '#b5523b';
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

/** The crest with the studio name beneath, for the entrance (transparent background) */
export function crestSign(studio, tagline) {
  const [c, g] = canvas(2048, 1024);
  drawCrest(g, 1024, 365, 700, { gold: '#a67c3d', ink: '#2a1d12', serif: SERIF });
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#2a1d12';
  g.font = `500 104px ${SERIF}`;
  g.letterSpacing = '26px';
  g.fillText(studio.toUpperCase(), 1024 + 13, 820); // +half spacing: trailing space is added after the last letter
  g.fillStyle = '#7a5a2e';
  g.font = `400 36px ${SANS}`;
  g.letterSpacing = '16px';
  g.fillText(tagline.toUpperCase(), 1024 + 8, 920);
  g.letterSpacing = '0px';
  return finish(c);
}

/** Dark teak with vertical grain, for the carved entrance doors */
export function teak(repeat) {
  const [c, g] = canvas(512, 1024);
  const grd = g.createLinearGradient(0, 0, 512, 0);
  grd.addColorStop(0, '#4a2b18');
  grd.addColorStop(0.5, '#563220');
  grd.addColorStop(1, '#46291a');
  g.fillStyle = grd;
  g.fillRect(0, 0, 512, 1024);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 160; i++) {
    const x = rnd() * 512;
    g.strokeStyle = `rgba(${rnd() < 0.5 ? '25,12,6' : '120,80,50'},${0.08 + rnd() * 0.12})`;
    g.lineWidth = 0.6 + rnd() * 2.2;
    g.beginPath();
    g.moveTo(x, 0);
    for (let y = 0; y <= 1024; y += 64) g.lineTo(x + Math.sin(y * 0.01 + i) * (2 + rnd() * 5), y);
    g.stroke();
  }
  return finish(c, { repeat });
}

/** Warm sandstone for the facade */
export function sandstone(repeat, base = '#e2d2b4') {
  const [c, g] = canvas(512, 512);
  g.fillStyle = base;
  g.fillRect(0, 0, 512, 512);
  const img = g.getImageData(0, 0, 512, 512);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 16;
    img.data[i] += n;
    img.data[i + 1] += n * 0.9;
    img.data[i + 2] += n * 0.7;
  }
  g.putImageData(img, 0, 0);
  // faint ashlar block joints
  g.strokeStyle = 'rgba(120, 95, 60, 0.18)';
  g.lineWidth = 2;
  for (let y = 0; y < 512; y += 128) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(512, y);
    g.stroke();
    const off = (y / 128) % 2 ? 128 : 0;
    for (let x = off; x < 512; x += 256) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y + 128);
      g.stroke();
    }
  }
  return finish(c, { repeat });
}

/** Soft blurred rectangle used as a contact shadow behind frames */
const _shadows = {};
export function softShadow(round = false) {
  if (_shadows[round]) return _shadows[round];
  const [c, g] = canvas(256, 256);
  g.filter = 'blur(18px)';
  g.fillStyle = 'rgba(0,0,0,0.85)';
  if (round) {
    g.beginPath();
    g.arc(128, 128, 88, 0, Math.PI * 2);
    g.fill();
  } else g.fillRect(40, 40, 176, 176);
  _shadows[round] = finish(c);
  return _shadows[round];
}

/** Vertical fade used for soft shading where walls meet the floor */
let _fade;
export function baseShade() {
  if (_fade) return _fade;
  const [c, g] = canvas(4, 256);
  const grd = g.createLinearGradient(0, 256, 0, 0);
  grd.addColorStop(0, 'rgba(40,28,18,0.26)');
  grd.addColorStop(1, 'rgba(40,28,18,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 4, 256);
  _fade = finish(c);
  return _fade;
}

/** Deep red velvet */
export function velvet() {
  const [c, g] = canvas(128, 128);
  g.fillStyle = '#6e1420';
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '160,40,55'},${Math.random() * 0.12})`;
    g.fillRect(Math.random() * 128, Math.random() * 128, 1, 1);
  }
  return finish(c, { repeat: [4, 1] });
}

/** Carved stone lattice (jali): an eight-point star grid with see-through gaps */
export function jali() {
  const [c, g] = canvas(512, 512);
  g.fillStyle = '#d8c39f';
  g.fillRect(0, 0, 512, 512);
  g.globalCompositeOperation = 'destination-out';
  const n = 4;
  const cell = 512 / n;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const cx = (x + 0.5) * cell;
      const cy = (y + 0.5) * cell;
      // eight-pointed star opening
      g.beginPath();
      for (let k = 0; k < 16; k++) {
        const r = k % 2 ? cell * 0.2 : cell * 0.38;
        const a = (k * Math.PI) / 8;
        g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      g.fill();
      // small diamonds between stars
      g.beginPath();
      const dx = x * cell;
      const dy = y * cell;
      g.moveTo(dx, dy - 14);
      g.lineTo(dx + 14, dy);
      g.lineTo(dx, dy + 14);
      g.lineTo(dx - 14, dy);
      g.fill();
    }
  g.globalCompositeOperation = 'source-over';
  const t = finish(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
