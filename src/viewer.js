/**
 * Full-screen detail view: the artwork large, zoomable (wheel / pinch /
 * double-click) and pannable, with its story beside it.
 */
export class Viewer {
  constructor(root, artist, { onClose, onStep, onEnquire }) {
    this.root = root;
    this.artist = artist;
    this.onClose = onClose;
    this.onStep = onStep;
    this.onEnquire = onEnquire; // optional: replaces the default mailto link
    this.current = null;
    this.stage = root.querySelector('.viewer-stage');
    this.img = root.querySelector('.viewer-img');
    this.scale = 1;
    this.tx = 0;
    this.ty = 0;
    this.pointers = new Map();
    this.isOpen = false;

    root.querySelector('[data-close]').addEventListener('click', () => this.close());
    root.querySelector('.v-enquire').addEventListener('click', (e) => {
      if (!this.onEnquire) return;
      e.preventDefault();
      this.onEnquire(this.current);
    });
    root.querySelector('[data-prev]').addEventListener('click', () => this.onStep(-1));
    root.querySelector('[data-next]').addEventListener('click', () => this.onStep(1));
    root.querySelector('[data-zoom-in]').addEventListener('click', () => this.zoomAt(1.6));
    root.querySelector('[data-zoom-out]').addEventListener('click', () => this.zoomAt(1 / 1.6));
    root.querySelector('[data-zoom-reset]').addEventListener('click', () => this.reset(true));

    window.addEventListener('keydown', (e) => {
      if (!this.isOpen) return;
      if (e.key === 'Escape') this.close();
      if (e.key === 'ArrowRight') this.onStep(1);
      if (e.key === 'ArrowLeft') this.onStep(-1);
      if (e.key === '+' || e.key === '=') this.zoomAt(1.4);
      if (e.key === '-') this.zoomAt(1 / 1.4);
    });

    const s = this.stage;
    s.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.zoomAt(Math.exp(-e.deltaY * 0.0018), e.clientX, e.clientY);
      },
      { passive: false }
    );
    s.addEventListener('dblclick', (e) => {
      if (this.scale > 1.05) this.reset(true);
      else this.zoomAt(2.6, e.clientX, e.clientY, true);
    });
    s.addEventListener('pointerdown', (e) => {
      s.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.img.classList.remove('smooth');
    });
    s.addEventListener('pointermove', (e) => {
      const prev = this.pointers.get(e.pointerId);
      if (!prev) return;
      const pts = [...this.pointers.values()];
      if (this.pointers.size === 2) {
        const other = pts.find((p) => p !== prev);
        const d0 = Math.hypot(prev.x - other.x, prev.y - other.y);
        const d1 = Math.hypot(e.clientX - other.x, e.clientY - other.y);
        if (d0 > 0) this.zoomAt(d1 / d0, (e.clientX + other.x) / 2, (e.clientY + other.y) / 2);
      } else if (this.scale > 1) {
        this.tx += e.clientX - prev.x;
        this.ty += e.clientY - prev.y;
        this.apply();
      }
      prev.x = e.clientX;
      prev.y = e.clientY;
    });
    const up = (e) => this.pointers.delete(e.pointerId);
    s.addEventListener('pointerup', up);
    s.addEventListener('pointercancel', up);
  }

  open(painting, total) {
    const a = painting.art;
    this.current = a;
    const r = this.root;
    r.querySelector('.v-index').textContent = `${String(painting.index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    r.querySelector('.v-title').textContent = a.title;
    r.querySelector('.v-year').textContent = a.year;
    r.querySelector('.v-medium').textContent = a.medium;
    r.querySelector('.v-size').textContent = a.size;
    r.querySelector('.v-desc').textContent = a.description;
    const badge = r.querySelector('.v-status');
    badge.textContent = a.available ? 'Available' : 'In a private collection';
    badge.classList.toggle('sold', !a.available);
    const enquire = r.querySelector('.v-enquire');
    enquire.href = `mailto:${this.artist.email}?subject=${encodeURIComponent(`Enquiry: "${a.title}" (${a.year})`)}`;
    enquire.textContent = a.available ? `Enquire about this painting${a.price ? `, ${a.price}` : ''}` : 'Ask about prints and commissions';
    this.img.src = a.image;
    this.img.alt = `${a.title}, ${a.year}. ${a.medium}.`;
    this.reset();
    r.hidden = false;
    requestAnimationFrame(() => r.classList.add('open'));
    this.isOpen = true;
    r.querySelector('[data-close]').focus({ preventScroll: true });
  }

  close(silent = false) {
    if (!this.isOpen) return Promise.resolve();
    this.isOpen = false;
    this.root.classList.remove('open');
    return new Promise((res) =>
      setTimeout(() => {
        this.root.hidden = true;
        if (!silent) this.onClose();
        res();
      }, 380)
    );
  }

  reset(smooth = false) {
    this.img.classList.toggle('smooth', smooth);
    this.scale = 1;
    this.tx = this.ty = 0;
    this.apply();
  }

  zoomAt(factor, cx, cy, smooth = false) {
    const rect = this.stage.getBoundingClientRect();
    if (cx === undefined) {
      cx = rect.left + rect.width / 2;
      cy = rect.top + rect.height / 2;
      smooth = true;
    }
    const next = Math.min(8, Math.max(1, this.scale * factor));
    const f = next / this.scale;
    // keep the point under the cursor fixed
    const ox = cx - (rect.left + rect.width / 2);
    const oy = cy - (rect.top + rect.height / 2);
    this.tx = ox - (ox - this.tx) * f;
    this.ty = oy - (oy - this.ty) * f;
    this.scale = next;
    if (next === 1) this.tx = this.ty = 0;
    this.img.classList.toggle('smooth', smooth);
    this.apply();
  }

  apply() {
    this.img.style.transform = `translate(${this.tx}px, ${this.ty}px) scale(${this.scale})`;
    this.stage.classList.toggle('zoomed', this.scale > 1.01);
  }
}
