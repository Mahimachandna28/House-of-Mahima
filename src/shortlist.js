/**
 * The visitor's shortlist: paintings they've marked with ♡.
 * Kept in this browser only (localStorage), shared by every page and the 3D
 * gallery. Sent to Mahima on WhatsApp from the shortlist drawer.
 */
const KEY = 'hom-shortlist';
const EVENT = 'shortlist-change';

function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
let ids = read();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {}
  dispatchEvent(new CustomEvent(EVENT));
}

export const shortlist = {
  ids: () => [...ids],
  has: (id) => ids.includes(id),
  /** adds or removes a painting; returns true when it is now saved */
  toggle(id) {
    ids = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    save();
    return ids.includes(id);
  },
  remove(id) {
    ids = ids.filter((x) => x !== id);
    save();
  },
  /** the list from the visitor's account (after logging in) */
  replace(list) {
    ids = [...new Set(list.filter((x) => typeof x === 'string'))];
    save();
  },
  clear() {
    ids = [];
    save();
  },
  onChange(fn) {
    addEventListener(EVENT, fn);
  },
};

// another tab changed it
addEventListener('storage', (e) => {
  if (e.key !== KEY) return;
  ids = read();
  dispatchEvent(new CustomEvent(EVENT));
});

/** outline heart; filled through CSS when [aria-pressed="true"] */
export const heartSVG =
  '<svg class="heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.6C1.6 7.6 3.7 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.3 0 5.4 3.1 4.3 6.4-1.8 5-9.3 9.6-9.3 9.6z"/></svg>';

/** keeps every heart button for this painting in step: aria-pressed and label */
export function syncHeart(btn, art) {
  const on = shortlist.has(art.id);
  btn.setAttribute('aria-pressed', on);
  btn.setAttribute('aria-label', on ? `Remove ${art.title} from your shortlist` : `Save ${art.title} to your shortlist`);
  const label = btn.querySelector('[data-heart-label]');
  if (label) label.textContent = on ? 'Saved to your shortlist' : 'Save to shortlist';
}
