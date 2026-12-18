/**
 * Full-screen detail view: the artwork large, zoomable (wheel / pinch /
 * double-click) and pannable, with its story beside it.
 */
import { RoomView } from './roomview.js';
import { shortlist, syncHeart } from './shortlist.js';
import { requireLogin } from './auth.js';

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
    root.querySelectorAll('.v-views [data-view]').forEach((b) => b.addEventListener('click', () => this.show(b.dataset.view)));
    root.querySelector('.v-wall').addEventListener('click', () => {
      this.room ??= new RoomView();
      this.room.open(this.current);
    });
    // ♡ save this painting to the visitor's shortlist
    const save = root.querySelector('.v-save');
    save.addEventListener('click', async () => {
      const art = this.current;
      if (!shortlist.has(art.id) && !(await requireLogin('save'))) return;
      shortlist.toggle(art.id);
      save.classList.add('pop');
      setTimeout(() => save.classList.remove('pop'), 400);
    });
    shortlist.onChange(() => this.current && syncHeart(save, this.current));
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
      if (!this.isOpen || (this.room && !this.room.el.hidden)) return;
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
    const toggleZoom = (x, y) => {
      if (this.scale > 1.05) this.reset(true);
      else this.zoomAt(2.6, x, y, true);
    };
    let lastTouchToggle = 0;
    s.addEventListener('dblclick', (e) => {
      if (Date.now() - lastTouchToggle < 600) return; // already handled as a double-tap
      toggleZoom(e.clientX, e.clientY);
    });

    // gesture = one finger/pen press, used for double-tap and swipe on touch screens
    let gesture = null;
    let lastTap = null;
    s.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return; // let the zoom buttons work normally
      s.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.img.classList.remove('smooth');
      gesture =
        this.pointers.size === 1 && e.pointerType !== 'mouse'
          ? { x: e.clientX, y: e.clientY, t: performance.now(), scale: this.scale }
          : null; // a second finger turns it into a pinch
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
    const up = (e) => {
      if (!this.pointers.has(e.pointerId)) return;
      this.pointers.delete(e.pointerId);
      const g = gesture;
      gesture = null;
      if (!g || e.type === 'pointercancel') return;
      const dx = e.clientX - g.x;
      const dy = e.clientY - g.y;
      const dt = performance.now() - g.t;
      // swipe sideways (only when not zoomed in) = next / previous artwork
      if (g.scale <= 1.01 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && dt < 700) {
        lastTap = null;
        this.onStep(dx < 0 ? 1 : -1);
        return;
      }
      // double-tap = zoom in there / zoom back out
      if (Math.hypot(dx, dy) < 12 && dt < 300) {
        const now = performance.now();
        if (lastTap && now - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 40) {
          lastTap = null;
          lastTouchToggle = Date.now();
          toggleZoom(e.clientX, e.clientY);
        } else lastTap = { x: e.clientX, y: e.clientY, t: now };
      }
    };
    s.addEventListener('pointerup', up);
    s.addEventListener('pointercancel', up);
  }

  open(painting, total) {
    const a = painting.art;
    this.current = a;
    const r = this.root;
    r.querySelector('.v-index').textContent = `${String(painting.index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    r.querySelector('.v-title').textContent = a.title;
    // details: rows that aren't filled in are hidden
    let shown = 0;
    for (const k of ['year', 'medium', 'size']) {
      const v = String(a[k] ?? '').trim();
      r.querySelector(`.v-${k}`).textContent = v;
      r.querySelector(`[data-row="${k}"]`).hidden = !v;
      if (v) shown++;
    }
    r.querySelector('.v-meta').hidden = !shown;
    r.querySelector('.v-desc').textContent = a.description || '';
    // the painting's story, a few short paragraphs
    const story = r.querySelector('.v-story');
    story.hidden = !a.story?.length;
    r.querySelector('.v-story-text').replaceChildren(
      ...(a.story || []).map((t) => Object.assign(document.createElement('p'), { textContent: t }))
    );
    const badge = r.querySelector('.v-status');
    badge.textContent = a.available ? 'Available' : 'In a private collection';
    badge.classList.toggle('sold', !a.available);
    const enquire = r.querySelector('.v-enquire');
    enquire.href = `mailto:${this.artist.email}?subject=${encodeURIComponent(`Enquiry: "${a.title}"${a.year ? ` (${a.year})` : ''}`)}`;
    enquire.textContent = a.available ? `Enquire about this piece${a.price ? ` · ${a.price}` : ''}` : 'Ask about prints & commissions';
    this.alt = [a.title, a.year, a.medium].filter(Boolean).join(', ');
    // two views when there's a room photo: the painting itself, and the painting in a room
    const views = r.querySelector('.v-views');
    views.hidden = !a.room;
    if (a.room) {
      views.querySelector('[data-view="art"] img').src = a.image;
      views.querySelector('[data-view="room"] img').src = a.room;
    }
    syncHeart(r.querySelector('.v-save'), a);
    this.show('art');
    r.hidden = false;
    requestAnimationFrame(() => r.classList.add('open'));
    this.isOpen = true;
    r.querySelector('[data-close]').focus({ preventScroll: true });
  }

  /** Switch the big image between the painting and the room photo. */
  show(view) {
    const a = this.current;
    const room = view === 'room' && a.room;
    this.img.src = room ? a.room : a.image;
    this.img.alt = room ? `${this.alt}, shown in a room` : this.alt;
    this.img.classList.toggle('round', !room && a.shape === 'round');
    this.img.classList.toggle('photo', !!room);
    this.root.querySelectorAll('.v-views [data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === (room ? 'room' : 'art')));
    this.reset();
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
