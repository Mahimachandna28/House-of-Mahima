/**
 * Home page "Workshops & events": a card per event (cover, details, a strip
 * of more photos and videos) and a full-screen view to page through them.
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const play = '<span class="ev-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></span>';

function thumb(m, cls, label) {
  const src = m.video ? m.poster : m.image;
  const img = src ? `<img src="${esc(src)}" alt="" loading="lazy" />` : `<video src="${esc(m.video)}#t=0.1" muted playsinline preload="metadata"></video>`;
  return `<button class="${cls}" type="button" aria-label="${esc(label)}">${img}${m.video ? play : ''}</button>`;
}

export function setupEvents(section, list, box, events) {
  if (!events.length) return;
  section.hidden = false;

  list.innerHTML = events
    .map((ev, e) => {
      const media = ev.media || [];
      const name = (m, i) => `${m.video ? 'Play video' : 'View photo'} ${i + 1} of ${media.length}: ${m.alt || ev.title}`;
      return `<article class="event reveal" data-e="${e}">
        ${media[0] ? `<div class="ev-cover" data-m="0">${thumb(media[0], 'ev-open', name(media[0], 0))}</div>` : ''}
        <div class="ev-body">
          <p class="ev-meta">${[ev.date, ev.place].filter(Boolean).map(esc).join(' · ')}</p>
          <h3>${esc(ev.title)}</h3>
          ${ev.text ? `<p class="muted">${esc(ev.text)}</p>` : ''}
          ${media.length > 1 ? `<div class="ev-strip">${media.slice(1).map((m, i) => `<span data-m="${i + 1}">${thumb(m, 'ev-open', name(m, i + 1))}</span>`).join('')}</div>` : ''}
        </div>
      </article>`;
    })
    .join('');

  // ── full-screen view ──
  const stage = box.querySelector('.ev-stage');
  const caption = box.querySelector('.ev-caption');
  let cur = null; // { e, m }
  const show = () => {
    const ev = events[cur.e];
    const m = ev.media[cur.m];
    stage.innerHTML = m.video
      ? `<video src="${esc(m.video)}" ${m.poster ? `poster="${esc(m.poster)}"` : ''} controls autoplay playsinline></video>`
      : `<img src="${esc(m.image)}" alt="${esc(m.alt || ev.title)}" />`;
    caption.textContent = `${ev.title}${ev.media.length > 1 ? ` · ${cur.m + 1} / ${ev.media.length}` : ''}`;
    box.querySelector('.ev-prev').hidden = box.querySelector('.ev-next').hidden = ev.media.length < 2;
  };
  const step = (d) => {
    const n = events[cur.e].media.length;
    cur.m = (cur.m + d + n) % n;
    show();
  };
  const close = () => {
    stage.innerHTML = ''; // stops a playing video
    box.close();
  };
  list.addEventListener('click', (e) => {
    const b = e.target.closest('.ev-open');
    if (!b) return;
    cur = { e: +b.closest('[data-e]').dataset.e, m: +b.closest('[data-m]').dataset.m };
    show();
    box.showModal();
  });
  box.querySelector('.ev-close').addEventListener('click', close);
  box.querySelector('.ev-prev').addEventListener('click', () => step(-1));
  box.querySelector('.ev-next').addEventListener('click', () => step(1));
  box.addEventListener('cancel', (e) => (e.preventDefault(), close()));
  box.addEventListener('click', (e) => (e.target === box || e.target === stage) && close());
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  // swipe on phones
  let x0 = null;
  stage.addEventListener('pointerdown', (e) => (x0 = e.clientX));
  stage.addEventListener('pointerup', (e) => {
    if (x0 !== null && Math.abs(e.clientX - x0) > 50 && !e.target.closest('video')) step(e.clientX < x0 ? 1 : -1);
    x0 = null;
  });
}
