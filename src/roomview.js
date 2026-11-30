import './styles/roomview.css';

/*
 * "See it on your wall": shows an artwork at its true size in a furnished room,
 * or on a photo of the visitor's own wall (the photo never leaves their device).
 * Rooms are drawn in centimetres: origin at the centre of the wall where it meets
 * the floor, y pointing down, so the wall is y < 0.
 */
const PX = 3; // SVG units per cm (the room view is 1600 × 1000 units, about 5.3 × 3.3 m)
const ROOMS = {
  living: { label: 'Living room', floor: '#b48a62', above: -107 },
  bedroom: { label: 'Bedroom', floor: '#cbbba7', above: -145 },
  study: { label: 'Study', floor: '#8d6748', above: -128 },
  entry: { label: 'Entryway', floor: '#cfc6b8', above: -112 },
};
const WALLS = [
  ['Warm white', '#efe9df'],
  ['Greige', '#d6cdbf'],
  ['Sage', '#b7c0a9'],
  ['Dusty blue', '#a8b6c3'],
  ['Clay', '#c79479'],
  ['Charcoal', '#4a4643'],
];
const FRAMES = [
  ['black', 'Black frame'],
  ['gold', 'Gold frame'],
  ['none', 'No frame'],
];

const plant = (x) => `<g>
  <rect x="${x - 13}" y="-40" width="26" height="40" rx="3" fill="#c9b7a0"/><rect x="${x - 15}" y="-42" width="30" height="5" rx="2" fill="#b7a38a"/>
  ${[[-14, -80, -25], [10, -88, 22], [-4, -112, -6], [16, -120, 30], [-18, -122, -32], [4, -140, 8], [-10, -98, -14]].map(([dx, y, r]) => `<ellipse cx="${x + dx}" cy="${y}" rx="9" ry="26" transform="rotate(${r} ${x + dx} ${y})" fill="#5f7a52"/>`).join('')}
  <path d="M${x} -40 V-130" stroke="#4d6343" stroke-width="1.5"/></g>`;

const lamp = (x, top) => `<g>
  <circle cx="${x}" cy="${top - 42}" r="70" fill="url(#rv-glow)"/>
  <path d="M${x - 6} ${top} Q${x - 10} ${top - 14} ${x - 3} ${top - 26} H${x + 3} Q${x + 10} ${top - 14} ${x + 6} ${top} Z" fill="#c4a27a"/>
  <path d="M${x - 17} ${top - 26} L${x + 17} ${top - 26} L${x + 11} ${top - 52} L${x - 11} ${top - 52} Z" fill="#f3ead8"/></g>`;

const FURNITURE = {
  living: `
    <rect x="-130" y="6" width="260" height="34" rx="2" fill="#e3d6c1" opacity=".75"/><rect x="-124" y="10" width="248" height="26" rx="1" fill="none" stroke="#b9a586" stroke-width="1"/>
    <ellipse cx="0" cy="1" rx="128" ry="5" fill="rgba(0,0,0,.18)"/>
    ${plant(-165)}
    <rect x="-112" y="-62" width="24" height="56" rx="9" fill="#5d6b63"/><rect x="88" y="-62" width="24" height="56" rx="9" fill="#5d6b63"/>
    <rect x="-100" y="-86" width="200" height="50" rx="11" fill="#66766d"/>
    ${[0, 1, 2].map((i) => `<rect x="${-96 + i * 64.5}" y="-80" width="62" height="40" rx="9" fill="#728379"/>`).join('')}
    <rect x="-102" y="-46" width="204" height="26" rx="7" fill="#7b8c82"/><rect x="-102" y="-25" width="204" height="17" rx="5" fill="#6a7a71"/>
    <path d="M-34 -46 V-20 M34 -46 V-20" stroke="#66766d" stroke-width="1"/>
    <rect x="-103" y="-8" width="4" height="8" fill="#3b2f25"/><rect x="99" y="-8" width="4" height="8" fill="#3b2f25"/>
    <rect x="-86" y="-66" width="26" height="25" rx="4" fill="#c27a5b" transform="rotate(-8 -73 -53)"/><rect x="58" y="-66" width="26" height="25" rx="4" fill="#efe3cf" transform="rotate(8 71 -53)"/>
    <ellipse cx="145" cy="1" rx="22" ry="3" fill="rgba(0,0,0,.16)"/>
    <rect x="143" y="-56" width="4" height="55" fill="#7a5a3c"/><ellipse cx="145" cy="-1" rx="13" ry="2.5" fill="#7a5a3c"/><ellipse cx="145" cy="-57" rx="26" ry="3.5" fill="#8b6a4a"/>
    ${lamp(145, -58)}`,
  bedroom: `
    <ellipse cx="0" cy="1" rx="112" ry="5" fill="rgba(0,0,0,.18)"/>
    <rect x="-96" y="-120" width="192" height="120" rx="14" fill="#a99a8a"/>
    ${Array.from({ length: 5 }, (_, i) => Array.from({ length: 2 }, (_, j) => `<circle cx="${-72 + i * 36}" cy="${-100 + j * 22}" r="1.6" fill="#8e8072"/>`).join('')).join('')}
    <rect x="-82" y="-84" width="68" height="26" rx="11" fill="#f7f3ec"/><rect x="14" y="-84" width="68" height="26" rx="11" fill="#f7f3ec"/>
    <rect x="-102" y="-62" width="204" height="48" rx="9" fill="#ffffff"/><rect x="-102" y="-44" width="204" height="16" fill="#b9746a" opacity=".9"/>
    <rect x="-100" y="-15" width="200" height="15" rx="2" fill="#6e5947"/>
    ${[-1, 1].map((sx) => `<ellipse cx="${sx * 137}" cy="1" rx="30" ry="3" fill="rgba(0,0,0,.15)"/><rect x="${sx * 137 - 25}" y="-55" width="50" height="55" rx="3" fill="#d8c8b1"/><path d="M${sx * 137 - 21} -36 H${sx * 137 + 21}" stroke="#bfae95"/><circle cx="${sx * 137}" cy="-45" r="1.6" fill="#a68a5f"/>${lamp(sx * 137, -55)}`).join('')}`,
  study: `
    <ellipse cx="0" cy="1" rx="88" ry="5" fill="rgba(0,0,0,.18)"/>
    <rect x="-24" y="-104" width="48" height="34" rx="9" fill="#3d3a36"/><rect x="-3" y="-70" width="6" height="8" fill="#2a2825"/>
    <rect x="-72" y="-78" width="144" height="5" rx="1.5" fill="#7a5638"/>
    <rect x="-69" y="-73" width="3.5" height="73" fill="#5c412b"/><rect x="65.5" y="-73" width="3.5" height="73" fill="#5c412b"/>
    <rect x="22" y="-73" width="44" height="34" fill="#6f4e33"/><path d="M22 -56 H66" stroke="#5c412b"/><circle cx="44" cy="-64" r="1.4" fill="#c4a27a"/><circle cx="44" cy="-47" r="1.4" fill="#c4a27a"/>
    <ellipse cx="-56" cy="-79" rx="9" ry="2" fill="#2b2b2b"/><path d="M-56 -79 L-50 -112 L-36 -116" stroke="#2b2b2b" stroke-width="2.2" fill="none"/><path d="M-40 -123 L-28 -109 L-42 -103 Z" fill="#2b2b2b"/>
    <rect x="30" y="-90" width="28" height="5" fill="#8b4a3b"/><rect x="33" y="-95" width="24" height="5" fill="#2f4858"/><rect x="31" y="-99" width="26" height="4" fill="#c9b27e"/>
    ${plant(150)}`,
  entry: `
    <ellipse cx="0" cy="1" rx="70" ry="4" fill="rgba(0,0,0,.16)"/>
    <rect x="-62" y="-82" width="124" height="6" rx="1.5" fill="#2f2a25"/>
    <rect x="-58" y="-76" width="4" height="76" fill="#b8904f"/><rect x="54" y="-76" width="4" height="76" fill="#b8904f"/>
    <rect x="-58" y="-26" width="116" height="3" fill="#b8904f"/>
    <path d="M28 -82 Q22 -96 30 -112 H42 Q50 -96 44 -82 Z" fill="#e8dccb"/>
    ${[[-30, 34], [-8, 46], [14, 38]].map(([dx, h]) => `<path d="M36 -110 Q${36 + dx * 0.4} ${-110 - h * 0.6} ${36 + dx} ${-110 - h}" stroke="#6a5845" stroke-width="1.2" fill="none"/><circle cx="${36 + dx}" cy="${-110 - h}" r="2.4" fill="#e2b9b0"/>`).join('')}
    <rect x="-46" y="-89" width="30" height="4" fill="#d9cbb5"/><rect x="-44" y="-93" width="26" height="4" fill="#8f6e55"/>
    <ellipse cx="-31" cy="-35" rx="16" ry="3" fill="rgba(0,0,0,.12)"/><path d="M-46 -26 h30 l-4 -12 h-22 Z" fill="#c9b7a0"/>`,
};

function parseSize(size, aspect = 0.8) {
  const m = String(size).match(/([\d.]+)\s*[×x]\s*([\d.]+)\s*(cm|in)?/i);
  // size not filled in yet: assume the long side is 60 cm, keeping the painting's proportions
  if (!m) return aspect >= 1 ? { w: 60, h: 60 / aspect, known: false } : { w: 60 * aspect, h: 60, known: false };
  const k = m[3] && m[3].toLowerCase() === 'in' ? 2.54 : 1;
  return { w: +m[1] * k, h: +m[2] * k, known: true };
}

export class RoomView {
  constructor() {
    this.room = 'living';
    this.wall = WALLS[0][1];
    this.frame = 'black';
    this.photo = null;
    this.photoScale = 1.6;
    this.offset = { x: 0, y: 0 };
    this.build();
  }

  build() {
    const el = document.createElement('section');
    el.className = 'rv';
    el.hidden = true;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'See it on your wall');
    el.innerHTML = `
      <div class="rv-card">
        <header class="rv-head">
          <div><h2>See it on your wall</h2><p class="rv-note"></p></div>
          <button class="rv-close" aria-label="Close">✕</button>
        </header>
        <div class="rv-stage">
          <svg class="rv-svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <radialGradient id="rv-glow"><stop offset="0" stop-color="#fff4d6" stop-opacity=".55"/><stop offset="1" stop-color="#fff4d6" stop-opacity="0"/></radialGradient>
              <linearGradient id="rv-light" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".08"/></linearGradient>
              <filter id="rv-shadow" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="2.2"/></filter>
            </defs>
            <g class="rv-room">
              <rect class="rv-wall" width="1600" height="1000"/>
              <rect width="1600" height="780" fill="url(#rv-light)"/>
              <g transform="translate(800 780) scale(${PX})">
                <rect class="rv-floor" x="-300" y="0" width="600" height="90"/>
                <rect x="-300" y="0" width="600" height="90" fill="url(#rv-light)" opacity=".6"/>
                <rect x="-300" y="-9" width="600" height="9" fill="#f6f2ea"/><rect x="-300" y="-9" width="600" height="1" fill="#e4ddd0"/>
                <g class="rv-furniture"></g>
              </g>
            </g>
            <image class="rv-photo" x="0" y="0" width="1600" height="1000" preserveAspectRatio="xMidYMid slice" visibility="hidden"/>
            <g transform="translate(800 780) scale(${PX})"><g class="rv-art" tabindex="0" role="img"></g></g>
          </svg>
          <p class="rv-drag">Drag the painting to move it</p>
        </div>
        <div class="rv-controls">
          <div class="rv-group" role="group" aria-label="Room">
            ${Object.entries(ROOMS).map(([k, r]) => `<button class="rv-chip" data-room="${k}">${r.label}</button>`).join('')}
            <label class="rv-chip rv-upload">Your own wall<input type="file" accept="image/*" hidden /></label>
          </div>
          <div class="rv-row">
            <div class="rv-group rv-swatches" role="group" aria-label="Wall colour">
              ${WALLS.map(([n, c]) => `<button class="rv-swatch" data-wall="${c}" style="--c:${c}" aria-label="${n} wall" title="${n}"></button>`).join('')}
            </div>
            <label class="rv-size" hidden>Size <input type="range" min="0.4" max="4" step="0.05" /></label>
            <div class="rv-group" role="group" aria-label="Frame">
              ${FRAMES.map(([k, n]) => `<button class="rv-chip" data-frame="${k}">${n}</button>`).join('')}
            </div>
          </div>
        </div>
      </div>`;
    document.body.append(el);
    this.el = el;
    const $ = (s) => el.querySelector(s);
    this.svg = $('.rv-svg');
    this.artG = $('.rv-art');

    $('.rv-close').addEventListener('click', () => this.close());
    el.addEventListener('click', (e) => e.target === el && this.close());
    addEventListener('keydown', (e) => !el.hidden && e.key === 'Escape' && (e.stopImmediatePropagation(), this.close()), true);

    el.querySelectorAll('[data-room]').forEach((b) =>
      b.addEventListener('click', () => {
        this.room = b.dataset.room;
        this.photo = null;
        this.offset = { x: 0, y: 0 };
        this.render();
      })
    );
    el.querySelectorAll('[data-wall]').forEach((b) => b.addEventListener('click', () => ((this.wall = b.dataset.wall), this.render())));
    el.querySelectorAll('[data-frame]').forEach((b) => b.addEventListener('click', () => ((this.frame = b.dataset.frame), this.render())));
    $('.rv-upload input').addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      if (this.photo) URL.revokeObjectURL(this.photo);
      this.photo = URL.createObjectURL(f); // stays on this device, never uploaded
      this.offset = { x: 0, y: 0 };
      this.render();
      e.target.value = '';
    });
    $('.rv-size input').addEventListener('input', (e) => ((this.photoScale = +e.target.value), this.render()));

    // drag the painting
    let drag = null;
    this.artG.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.artG.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, ox: this.offset.x, oy: this.offset.y, m: this.artG.parentNode.getScreenCTM() };
      this.el.querySelector('.rv-drag').classList.add('gone');
    });
    this.artG.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const k = 1 / drag.m.a; // screen px → cm
      this.offset.x = drag.ox + (e.clientX - drag.x) * k;
      this.offset.y = drag.oy + (e.clientY - drag.y) * k;
      this.place();
    });
    const end = () => (drag = null);
    this.artG.addEventListener('pointerup', end);
    this.artG.addEventListener('pointercancel', end);
    // keyboard nudging
    this.artG.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key];
      if (!d) return;
      e.preventDefault();
      this.offset.x += d[0];
      this.offset.y += d[1];
      this.place();
    });
  }

  open(art) {
    this.art = art;
    this.size = parseSize(art.size);
    // learn the real proportions from the image when the size isn't known
    if (!this.size.known) {
      const probe = new Image();
      probe.onload = () => {
        if (this.art !== art) return;
        this.size = parseSize(art.size, probe.naturalWidth / probe.naturalHeight);
        this.render();
      };
      probe.src = art.image;
    }
    this.offset = { x: 0, y: 0 };
    this.el.hidden = false;
    this.el.querySelector('.rv-drag').classList.remove('gone');
    requestAnimationFrame(() => this.el.classList.add('open'));
    this.render();
    this.el.querySelector('.rv-close').focus({ preventScroll: true, focusVisible: false });
  }

  close() {
    this.el.classList.remove('open');
    setTimeout(() => (this.el.hidden = true), 300);
  }

  render() {
    const el = this.el;
    const photo = !!this.photo;
    const room = ROOMS[this.room];
    el.querySelector('.rv-wall').setAttribute('fill', this.wall);
    el.querySelector('.rv-floor').setAttribute('fill', room.floor);
    el.querySelector('.rv-furniture').innerHTML = FURNITURE[this.room];
    el.querySelector('.rv-room').style.display = photo ? 'none' : '';
    const img = el.querySelector('.rv-photo');
    img.setAttribute('visibility', photo ? 'visible' : 'hidden');
    if (photo) img.setAttribute('href', this.photo);
    el.querySelector('.rv-swatches').hidden = photo;
    el.querySelector('.rv-size').hidden = !photo;
    el.querySelector('.rv-size input').value = this.photoScale;
    el.querySelectorAll('[data-room]').forEach((b) => b.setAttribute('aria-pressed', !photo && b.dataset.room === this.room));
    el.querySelector('.rv-upload').classList.toggle('on', photo);
    el.querySelectorAll('[data-wall]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.wall === this.wall));
    el.querySelectorAll('[data-frame]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.frame === this.frame));
    const { w, h, known } = this.size;
    el.querySelector('.rv-note').textContent = photo
      ? 'Your photo stays on your device. Drag and resize the painting to fit your wall.'
      : known
        ? `${this.art.title}, ${this.art.size}, shown at true size`
        : `${this.art.title}, shown at an approximate size`;

    // painting with frame and mat, in centimetres (round works such as plates hang as they are)
    const round = this.art.shape === 'round';
    el.querySelector('.rv-row > .rv-group:last-child').hidden = round;
    const fr = this.frame === 'none' || round ? 0 : 2.6;
    const mat = this.frame === 'none' || round ? 0 : Math.max(5, Math.min(w, h) * 0.1);
    const W = w + 2 * (fr + mat);
    const H = h + 2 * (fr + mat);
    const frameFill = this.frame === 'gold' ? 'url(#rv-gold)' : '#1c1916';
    this.artG.setAttribute('aria-label', `${this.art.title} on the wall`);
    this.artG.innerHTML = `
      <defs><linearGradient id="rv-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6c983"/><stop offset=".5" stop-color="#b48a45"/><stop offset="1" stop-color="#d9b56e"/></linearGradient></defs>
      ${round
        ? `<ellipse cx="1.2" cy="${-H / 2 + 2.6}" rx="${W / 2}" ry="${H / 2}" fill="rgba(0,0,0,.32)" filter="url(#rv-shadow)"/>`
        : `<rect x="${-W / 2 + 1.2}" y="${-H + 2.6}" width="${W}" height="${H}" fill="rgba(0,0,0,.32)" filter="url(#rv-shadow)"/>`}
      ${fr ? `<rect x="${-W / 2}" y="${-H}" width="${W}" height="${H}" fill="${frameFill}"/><rect x="${-W / 2 + fr}" y="${-H + fr}" width="${W - 2 * fr}" height="${H - 2 * fr}" fill="#fbf9f4"/>` : ''}
      <image href="${this.art.image}" x="${-w / 2}" y="${-H + fr + mat}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
    this.dims = { W, H };
    this.place();
    requestAnimationFrame(() => this.fitInView());
  }

  /** If the room view crops the top of the painting (wide or short screens), lower it into view. */
  fitInView() {
    const stage = this.el.querySelector('.rv-stage').getBoundingClientRect();
    const art = this.artG.getBoundingClientRect();
    const margin = 14;
    const over = stage.top + margin - art.top;
    if (over > 0 && !this.photo) {
      const k = 1 / this.artG.parentNode.getScreenCTM().a; // px → cm
      this.offset.y += over * k;
      this.place();
    }
  }

  place() {
    const photo = !!this.photo;
    const s = photo ? this.photoScale : 1;
    // in a room the painting hangs a hand's width above the furniture; on a photo it starts centred
    const baseY = photo ? -93 + (this.dims.H * s) / 2 : ROOMS[this.room].above; // -93 cm is the middle of the view
    this.artG.setAttribute('transform', `translate(${this.offset.x} ${baseY + this.offset.y}) scale(${s})`);
  }
}
