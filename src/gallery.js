import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import './fonts.js';
import './styles/base.css';
import './styles/viewer.css';
import './styles/gallery.css';

import { artworks, artist } from './artworks.js';
import { buildGallery, HALL } from './scene.js';
import { Walker } from './walker.js';
import { Viewer } from './viewer.js';
import { crestSVG } from './crest.js';
import { Lighting, MOODS, ORDER, moodForHour } from './lighting.js';

const $ = (s) => document.querySelector(s);
const isTouch = matchMedia('(pointer: coarse)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const dur = (s) => (reduced ? 0.01 : s);

// ── Renderer / camera ───────────────────────────────────────
const canvas = $('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
// phones and tablets render at a slightly lower resolution: sharp enough, much smoother and kinder to the battery
renderer.setPixelRatio(Math.min(devicePixelRatio, isTouch ? 1.5 : 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

const scene = new THREE.Scene();
// a soft studio environment so polished floors, brass and lacquer pick up real highlights
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.35;

const camera = new THREE.PerspectiveCamera(58, 1, 0.05, 300);
// visitors start in the courtyard, a couple of steps below the doorway
const START = new THREE.Vector3(0, HALL.eye - 0.3, 11.5);
camera.position.copy(START);

const walker = new Walker(camera, canvas);
walker.pos.copy(START);
Object.assign(walker, Walker.anglesTo(START, new THREE.Vector3(0, 4.4, 0)));

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = camera.aspect < 0.8 ? 74 : camera.aspect < 1.2 ? 66 : 58; // wider view on phones
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// ── Load fonts + artwork, then build the world ─────────────
let world;
document.querySelectorAll('[data-crest]').forEach((el) => (el.innerHTML = crestSVG({ ink: '#f2eee5', gold: '#c4a26b' })));
const enterBtn = $('#enter');
const enterLabel = enterBtn.querySelector('.enter-label');

async function load() {
  await Promise.all([
    document.fonts.load('500 40px "Cormorant Garamond"'),
    document.fonts.load('italic 400 40px "Cormorant Garamond"'),
    document.fonts.load('600 40px "Cormorant Garamond"'),
    document.fonts.load('400 20px Inter'),
    document.fonts.load('500 20px Inter'),
  ]).catch(() => {});

  const manager = new THREE.LoadingManager();
  manager.onProgress = (_, done, total) => (enterLabel.textContent = `Hanging the paintings… ${Math.round((done / total) * 100)}%`);
  const loader = new THREE.TextureLoader(manager);
  const textures = await Promise.all(
    artworks.map((a) =>
      loader.loadAsync(a.image).then((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = renderer.capabilities.getMaxAnisotropy();
        return t;
      })
    )
  );

  // the soft floor mirror is for laptops/desktops; phones get the polished look without it
  world = buildGallery(scene, artworks, textures, artist, { reflections: !isTouch });
  walker.constrain = world.constrain;
  lighting = new Lighting(scene, renderer, world.lights);
  setMood(moodChoice, 0);
  renderer.compile(scene, camera);

  enterBtn.disabled = false;
  enterLabel.textContent = 'Enter the gallery';
  buildCollectionGrid();
}

// ── Time of day ─────────────────────────────────────────────
let lighting;
let moodChoice = 'auto';
try {
  moodChoice = localStorage.getItem('hom-light') || 'auto';
} catch {}
const MOOD_ICONS = {
  auto: '<path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/><path d="M12 8a4 4 0 1 0 0 8z" fill="currentColor"/><circle cx="12" cy="12" r="4"/>',
  morning: '<path d="M4 18h16M7 18a5 5 0 0 1 10 0M12 7v3M5.6 11.6l1.6 1.2M18.4 11.6l-1.6 1.2"/>',
  day: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/>',
  sunset: '<path d="M4 17h16M7 17a5 5 0 0 1 10 0M12 6v4M9.5 8.5 12 6l2.5 2.5M3 20h18"/>',
  night: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
};
const icon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MOOD_ICONS[k]}</svg>`;
function setMood(choice, seconds = 2.2) {
  moodChoice = choice;
  try {
    localStorage.setItem('hom-light', choice);
  } catch {}
  const mood = choice === 'auto' ? moodForHour(new Date().getHours() + new Date().getMinutes() / 60) : choice;
  lighting?.set(mood, dur(seconds));
  const btn = $('#moodBtn');
  btn.innerHTML = icon(choice === 'auto' ? mood : choice);
  btn.setAttribute('aria-label', `Light: ${choice === 'auto' ? `automatic (${MOODS[mood].label.toLowerCase()} now)` : MOODS[mood].label}`);
  btn.title = btn.getAttribute('aria-label');
  document.querySelectorAll('#moodMenu [data-mood]').forEach((b) => b.setAttribute('aria-checked', b.dataset.mood === choice));
}
{
  const menu = $('#moodMenu');
  const now = moodForHour(new Date().getHours() + new Date().getMinutes() / 60);
  menu.innerHTML = [['auto', `Match my time (${MOODS[now].label.toLowerCase()})`], ...ORDER.map((k) => [k, MOODS[k].label])]
    .map(([k, label]) => `<button role="menuitemradio" data-mood="${k}">${icon(k)}<span>${label}</span></button>`)
    .join('');
  const toggle = (open) => {
    menu.hidden = !open;
    $('#moodBtn').setAttribute('aria-expanded', open);
  };
  $('#moodBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    toggle(menu.hidden);
  });
  menu.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mood]');
    if (!b) return;
    setMood(b.dataset.mood);
    toggle(false);
  });
  addEventListener('pointerdown', (e) => !e.target.closest('.mood') && toggle(false));
  addEventListener('keydown', (e) => e.key === 'Escape' && toggle(false));
  // in "auto", follow the clock if the visitor stays a long time
  setInterval(() => moodChoice === 'auto' && setMood('auto', 6), 5 * 60 * 1000);
  setMood(moodChoice, 0);
}

// ── Entering: the doors swing open, then you walk in ────────
let doorAnim = null;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
enterBtn.addEventListener('click', async () => {
  $('#intro').classList.add('gone');
  doorAnim = { t: 0, dur: dur(2.4) };
  await sleep(reduced ? 0 : 900);
  await walker.flyTo(new THREE.Vector3(0, HALL.eye, -2.6), 0, -0.02, dur(4.2));
  walker.enabled = true;
  $('#topbar').classList.add('show');
  $('#hud').classList.add('show');
  $('#hint').textContent = isTouch
    ? 'Drag to look · tap the floor or pinch to walk · tap a painting'
    : 'Drag to look · W A S D or ↑ ↓ to walk · click the floor to walk there · click a painting';
  setTimeout(() => $('#hint').classList.add('faded'), isTouch ? 9000 : 12000);
});

// ── Viewing a painting ──────────────────────────────────────
let current = -1; // index of the painting we're at
let busy = false;

function viewPose(p, extra = 0) {
  const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const fill = 0.7;
  // in the detail view the painting sits behind the overlay, so only a nice framing matters
  const dH = p.h / fill / 2 / tan;
  const dW = p.w / fill / 2 / (tan * camera.aspect);
  const d = Math.min(Math.max(dH, dW, 2.2) + extra, HALL.width - 2);
  const pos = p.center.clone().addScaledVector(p.normal, d);
  pos.y = HALL.eye;
  return { pos, ...Walker.anglesTo(pos, p.center) };
}

// walking distance around the curve (radial change + arc length)
function travel(to) {
  const c = world.center;
  const r0 = Math.hypot(walker.pos.x - c.x, walker.pos.z - c.z);
  const r1 = Math.hypot(to.x - c.x, to.z - c.z);
  const a0 = Math.atan2(walker.pos.z - c.z, walker.pos.x - c.x);
  const a1 = Math.atan2(to.z - c.z, to.x - c.x);
  const da = Math.abs(Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)));
  return Math.abs(r1 - r0) + ((r0 + r1) / 2) * da;
}
const flightTime = (to) => dur(THREE.MathUtils.clamp(travel(to) / 3.2, 0.9, 3.2));
const walkTo = (pos, yaw, pitch, time) => walker.flyTo(pos, yaw, pitch, time ?? flightTime(pos), world.center);

async function goTo(index, { open = false } = {}) {
  if (!world || busy) return;
  busy = true;
  index = (index + artworks.length) % artworks.length;
  const p = world.paintings[index];
  current = index;
  updateTour();
  walker.enabled = false;
  hideHover();
  const pose = viewPose(p, open ? 0 : 1.6);
  await walkTo(pose.pos, pose.yaw, pose.pitch);
  if (open) viewer.open(p, artworks.length);
  else walker.enabled = true;
  busy = false;
}

const viewer = new Viewer($('#viewer'), artist, {
  onClose: () => {
    walker.enabled = true;
    // step back a little so the painting is framed by the room again
    const p = world.paintings[current];
    const pose = viewPose(p, 1.6);
    walkTo(pose.pos, pose.yaw, pose.pitch, dur(0.9));
  },
  onStep: async (dir) => {
    if (busy) return;
    await viewer.close(true);
    goTo(current + dir, { open: true });
  },
  // send enquiries to the shop's enquiry form, with this work preselected
  onEnquire: (art) => {
    try {
      sessionStorage.setItem('enquire', JSON.stringify({ interest: art.available ? 'original' : 'print', title: art.title }));
    } catch {}
    location.href = 'shop.html#enquire';
  },
});

// ── Tour controls ───────────────────────────────────────────
function updateTour() {
  const a = artworks[current];
  $('#tourNow').textContent = a ? `${String(current + 1).padStart(2, '0')} · ${a.title}` : 'Begin the tour';
}
$('#tourNext').addEventListener('click', () => goTo(current + 1));
$('#tourPrev').addEventListener('click', () => goTo(current < 0 ? artworks.length - 1 : current - 1));
$('#tourNow').addEventListener('click', () => current >= 0 && goTo(current, { open: true }));

// ── Picking: hover, click painting, click floor ────────────
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const tag = $('#hoverTag');

const marker = new THREE.Mesh(
  new THREE.RingGeometry(0.22, 0.27, 48),
  new THREE.MeshBasicMaterial({ color: '#1f1b17', transparent: true, opacity: 0.35, depthWrite: false })
);
marker.rotation.x = -Math.PI / 2;
marker.visible = false;
scene.add(marker);

function pick(x, y) {
  ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects([...world.clickables, world.floor], false);
  return hits[0];
}

function hideHover() {
  tag.classList.remove('show');
  canvas.classList.remove('pointing');
  marker.visible = false;
}

let hoverQueued = null;
canvas.addEventListener('pointermove', (e) => {
  if (isTouch || !world || !walker.enabled || walker.drag) return hideHover();
  hoverQueued = [e.clientX, e.clientY];
});
function processHover() {
  if (!hoverQueued) return;
  const [x, y] = hoverQueued;
  hoverQueued = null;
  const hit = pick(x, y);
  const p = hit?.object.userData.painting;
  canvas.classList.toggle('pointing', !!p);
  if (p) {
    tag.innerHTML = `${p.art.title}<small>Click to view up close</small>`;
    tag.style.left = x + 'px';
    tag.style.top = y + 'px';
    tag.classList.add('show');
    marker.visible = false;
  } else {
    tag.classList.remove('show');
    marker.visible = !!hit && hit.distance < 25;
    if (hit) marker.position.set(hit.point.x, 0.005, hit.point.z);
  }
}
canvas.addEventListener('pointerleave', hideHover);

canvas.addEventListener('pointerup', (e) => {
  if (!world || !walker.enabled || busy || walker.moved > 8) return;
  const hit = pick(e.clientX, e.clientY);
  if (!hit) return;
  const p = hit.object.userData.painting;
  if (p) return goTo(p.index, { open: true });
  // walk to the clicked spot on the floor
  const to = world.constrain(new THREE.Vector3(hit.point.x, HALL.eye, hit.point.z));
  // face the direction of travel as you walk there
  const look = Walker.anglesTo(walker.pos, new THREE.Vector3(to.x, HALL.eye, to.z));
  walkTo(to, travel(to) > 1.5 ? look.yaw : walker.yaw, 0);
});

// keep "current" in sync with where the visitor actually is
function nearestPainting() {
  let best = -1, bestD = 3.5;
  world.paintings.forEach((p, i) => {
    const d = Math.hypot(p.center.x - walker.pos.x, p.center.z - walker.pos.z) - 2.5;
    if (d < bestD) (bestD = d), (best = i);
  });
  return best;
}

// ── Panels ──────────────────────────────────────────────────
const panel = $('#panel');
function openPanel(name) {
  panel.hidden = false;
  panel.querySelectorAll('.panel-body').forEach((b) => b.classList.toggle('active', b.dataset.for === name));
  walker.enabled = false;
}
function closePanel() {
  panel.hidden = true;
  if (!viewer.isOpen && !busy) walker.enabled = true;
}
document.querySelectorAll('[data-panel]').forEach((b) => b.addEventListener('click', () => openPanel(b.dataset.panel)));
$('[data-panel-close]').addEventListener('click', closePanel);
panel.addEventListener('click', (e) => e.target === panel && closePanel());
addEventListener('keydown', (e) => e.key === 'Escape' && !panel.hidden && closePanel());
$('[data-home]').addEventListener('click', (e) => {
  e.preventDefault();
  if (!walker.enabled) return;
  current = -1;
  updateTour();
  const to = new THREE.Vector3(0, HALL.eye, -2.6);
  walkTo(to, 0, 0);
});


function buildCollectionGrid() {
  const grid = $('#grid');
  artworks.forEach((a, i) => {
    const b = document.createElement('button');
    b.innerHTML = `<img src="${a.image}" alt="" loading="lazy" /><strong></strong><span></span>`;
    b.querySelector('strong').textContent = a.title;
    b.querySelector('span').textContent = `${a.year} · ${a.medium}`;
    b.addEventListener('click', () => {
      closePanel();
      goTo(i, { open: true });
    });
    grid.appendChild(b);
  });
}

// ── Loop ────────────────────────────────────────────────────
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  walker.update(dt);
  lighting?.update(dt);
  if (doorAnim && world) {
    doorAnim.t = Math.min(1, doorAnim.t + dt / doorAnim.dur);
    world.entrance.setDoors(doorAnim.t);
    if (doorAnim.t >= 1) doorAnim = null;
  }
  if (world) {
    processHover();
    if (walker.enabled && !busy && !walker.flight) {
      const n = nearestPainting();
      if (n !== -1 && n !== current) {
        current = n;
        updateTour();
      }
    }
  }
  renderer.render(scene, camera);
});

load();

// handy for testing in the console
window.__gallery = { goTo, walker, viewer, setMood, get world() { return world; } };
