// Shared script for the website pages (everything except the 3D gallery).
import { unfold } from './unfold.js';
import { gridImages } from './grid-images.js';
import './fonts.js';
import './styles/base.css';
import './styles/viewer.css';
import './styles/site.css';

import { artworks, artist, about, commissions, faqs, events } from './artworks.js';
import { setupEvents } from './events.js';
import { Viewer } from './viewer.js';
import { setupForm, openWhatsApp, sentNote } from './forms.js';
import { shortlist, heartSVG, syncHeart } from './shortlist.js';
import { auth, ready, requireLogin, saveEnquiry, authForm, logout, myEnquiries } from './auth.js';
import { crestSVG } from './crest.js';
import { setupDeck } from './deck.js';
import { playSplash } from './splash.js';
import { heroDepth } from './hero-depth.js';

document.documentElement.classList.remove('no-js');
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const page = document.body.dataset.page;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ── Header: active link, solid on scroll, mobile menu ───────
$(`.site-nav [data-nav="${page}"]`)?.setAttribute('aria-current', 'page');
const header = $('#siteHeader');
const onScroll = () => header.classList.toggle('solid', scrollY > 30);
addEventListener('scroll', onScroll, { passive: true });
onScroll();
$('#menuBtn').addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  $('#menuBtn').setAttribute('aria-expanded', open);
});
$$('.site-nav a').forEach((a) => a.addEventListener('click', () => document.body.classList.remove('menu-open')));

// ── Crest ───────────────────────────────────────────────────
$$('[data-crest]').forEach((el) => (el.innerHTML = crestSVG({ ink: '#f2eee5', gold: '#c4a26b' })));

// ── Artist details everywhere ───────────────────────────────
$$('[data-email]').forEach((a) => ((a.href = `mailto:${artist.email}`), (a.textContent = artist.email)));
$$('[data-instagram]').forEach((a) => (a.href = artist.instagram));
$$('[data-instagram-handle]').forEach((a) => (a.textContent = artist.instagramHandle));
$$('[data-instagram-text]').forEach((el) => (el.textContent = artist.instagramHandle));
$$('[data-phone]').forEach((a) => ((a.href = `tel:+${artist.whatsapp}`), (a.textContent = artist.phone)));
$$('[data-phone-text]').forEach((el) => (el.textContent = artist.phone));
$$('[data-whatsapp]').forEach((a) => (a.href = `https://wa.me/${artist.whatsapp}`));
$$('[data-city]').forEach((el) => (el.textContent = artist.city));
$$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));
// the artist's statement fades in word by word when it scrolls into view
$$('[data-statement]').forEach((el) => {
  const words = `“${about.statement}”`.split(' ');
  el.setAttribute('aria-label', words.join(' '));
  el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true" style="--i:${i}">${esc(w)}</span>`).join(' ');
  el.closest('.statement')?.style.setProperty('--n', words.length);
});
$$('[data-commission-intro]').forEach((el) => (el.textContent = commissions.intro));
$$('[data-commission-from]').forEach((el) => (el.textContent = commissions.from));

// ── Detail view (zoomable artwork) ──────────────────────────
let list = artworks; // the set the viewer pages through
let at = 0;
const viewer = new Viewer($('#viewer'), artist, {
  onClose: () => {},
  onStep: (dir) => {
    at = (at + dir + list.length) % list.length;
    viewer.open({ index: at, art: list[at] }, list.length);
  },
  onEnquire: async (art) => {
    if (!(await requireLogin('book'))) return;
    viewer.close(true);
    goEnquire(art.available ? 'original' : 'print', art.title);
  },
});
function view(art, set = artworks) {
  list = set;
  at = Math.max(0, set.indexOf(art));
  viewer.open({ index: at, art }, set.length);
}

// round works (plates) are shown as themselves; paintings get a frame and mat
const altText = (a) => [a.title, a.year, a.medium].filter(Boolean).join(', ');
const framed = (a, attrs = '') =>
  `<div class="frame${a.shape === 'round' ? ' round' : ''}"${attrs}><img src="${esc(a.image)}" alt="${esc(altText(a))}" loading="lazy" /></div>`;
// the shop grid: the lighter copy where it's enough, the full image on sharper screens
const gridImg = (a) => {
  const name = a.image.replace(/^.*\//, '').replace(/\.\w+$/, '');
  const w = gridImages[name];
  const set = w ? ` srcset="artworks/grid/${esc(name)}.webp ${w[0]}w, ${esc(a.image)} ${w[1]}w" sizes="(max-width: 700px) 92vw, (max-width: 1100px) 45vw, 380px"` : '';
  return `<div class="frame${a.shape === 'round' ? ' round' : ''}"><img src="${esc(a.image)}"${set} alt="${esc(altText(a))}" decoding="async" /></div>`;
};
// "2025 · Acrylic on canvas · 60 × 75 cm", leaving out anything not filled in
const details = (a, ...keys) => keys.map((k) => String(a[k] ?? '').trim()).filter(Boolean).map(esc).join(' · ');
// ♡ button for a painting; every one on the page stays in step with the shortlist
const heartBtn = (a) => `<button class="heart-btn" type="button" data-save="${esc(a.id)}" aria-pressed="false">${heartSVG}</button>`;
const byId = (id) => artworks.find((a) => a.id === id);
function syncHearts() {
  $$('[data-save]').forEach((b) => byId(b.dataset.save) && syncHeart(b, byId(b.dataset.save)));
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-save]');
  if (!b) return;
  e.stopPropagation();
  // saving needs an account (removing doesn't)
  if (!shortlist.has(b.dataset.save) && !(await requireLogin('save'))) return;
  shortlist.toggle(b.dataset.save);
  b.classList.add('pop');
  setTimeout(() => b.classList.remove('pop'), 400);
});
shortlist.onChange(syncHearts);

// ── Enquiry hand-off (works across pages) ───────────────────
function goEnquire(interest, title) {
  const form = $('#enquiryForm');
  if (!form) {
    try {
      sessionStorage.setItem('enquire', JSON.stringify({ interest, title }));
    } catch {}
    location.href = 'shop.html#enquire';
    return;
  }
  form.interest.value = interest;
  form.dispatchEvent(new Event('change')); // rebuild the artwork list for this interest first
  if (title) form.artwork.value = title;
  $('#enquire').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  setTimeout(() => form.elements.namedItem('name').focus({ preventScroll: true }), 700);
}

// ── HOME ────────────────────────────────────────────────────
if (page === 'home') {
  playSplash();
  heroDepth();
  const featured = artworks.filter((a) => a.featured);

  // selected works
  $('#featuredWorks').innerHTML = featured
    .map(
      (a, i) => `<div class="work-wrap reveal"><button class="work" data-i="${i}">
        ${framed(a)}
        <span class="label"><strong>${esc(a.title)}</strong><span>${details(a, 'year', 'medium', 'size')}</span></span>
      </button>${heartBtn(a)}</div>`
    )
    .join('');
  $('#featuredWorks').addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]');
    if (b) view(featured[+b.dataset.i], featured);
  });

  // the whole collection as a deck that deals out and turns as you scroll
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $('#works').classList.add('is-deck');
    setupDeck({
      section: $('#works'),
      ring: $('#deckRing'),
      dots: $('#deckDots'),
      caption: $('#deckCaption'),
      works: artworks,
      onOpen: (i) => view(artworks[i], artworks),
    });
  }

  setupEvents($('#events'), $('#eventsList'), $('#evBox'), events);

  // commission teaser image
  // a large painting shown in a living room: the best picture of what a commission becomes
  const pick = artworks.find((a) => a.id === 'shiv-parvati' && a.room) || artworks.find((a) => a.room) || artworks[0];
  $('#commissionArt').classList.toggle('room-photo', !!pick.room);
  $('#commissionArt').innerHTML = `<img src="${esc(pick.room || pick.image)}" alt="${esc(`${pick.title} in a living room`)}" loading="lazy" />`;
  $('#commissionArt').setAttribute('aria-label', `View ${pick.title}`);
  $('#commissionArt').addEventListener('click', () => view(pick));
}

// ── ABOUT ───────────────────────────────────────────────────
if (page === 'about') {
  $('[data-about-intro]').textContent = about.intro;
  $('#story').innerHTML = about.story.map((p) => `<p>${esc(p)}</p>`).join('');
  // portrait: uses images/mahima.jpg when it exists, otherwise an artwork stands in
  const img = $('#portraitImg');
  img.alt = 'Mahima Chandna';
  img.onerror = () => {
    img.onerror = null;
    img.src = artworks[0].image;
    img.alt = `${artworks[0].title} by Mahima Chandna`;
  };
  img.onload = () => {
    if (!img.src.includes('artworks/')) $('.portrait figcaption').remove();
  };
  img.src = 'images/mahima.jpg';
}

// ── SHOP ────────────────────────────────────────────────────
if (page === 'shop') {
  const available = artworks.filter((a) => a.available);

  // every painting in one grid; sold works say so and offer prints instead
  $('#originalsGrid').innerHTML = artworks
    .map(
      (a, i) => `<article class="shop-card reveal${a.available ? '' : ' is-sold'}">
        <button class="open" data-i="${i}" aria-label="View ${esc(a.title)} up close">${gridImg(a)}</button>
        <div class="label-row"><div class="label"><strong>${esc(a.title)}</strong><span>${details(a, 'year', 'medium', 'size')}</span></div>${heartBtn(a)}</div>
        <div class="card-row"><span class="label"><span class="price">${a.available ? esc(a.price || 'Price on request') : 'Sold'}</span></span>
          <button class="btn btn-ghost" data-buy="${i}">${a.available ? 'Enquire to buy' : 'Ask about prints'}</button></div>
      </article>`
    )
    .join('');
  unfold($('#originalsGrid'));
  $('#originalsGrid').addEventListener('click', (e) => {
    const o = e.target.closest('[data-i]');
    const b = e.target.closest('[data-buy]');
    if (o) view(artworks[+o.dataset.i], artworks);
    if (b) {
      const a = artworks[+b.dataset.buy];
      requireLogin('book').then((ok) => ok && goEnquire(a.available ? 'original' : 'print', a.title));
    }
  });

  $('#steps').innerHTML = commissions.steps.map((s) => `<li><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join('');

  // enquiry form options
  const form = $('#enquiryForm');
  const workOpts = (set) => set.map((a) => `<option value="${esc(a.title)}">${esc(a.title)}${a.price && a.available ? ` · ${esc(a.price)}` : ''}</option>`).join('');
  const syncWorks = () => {
    const sel = form.artwork;
    const keep = sel.value;
    sel.innerHTML = form.interest.value === 'original' ? workOpts(available) : workOpts(artworks);
    if ([...sel.options].some((o) => o.value === keep)) sel.value = keep;
  };
  const syncFields = () => {
    const v = form.interest.value;
    $$('[data-show]', form).forEach((f) => (f.hidden = !f.dataset.show.split(' ').includes(v)));
    syncWorks();
  };
  form.addEventListener('change', (e) => (e.target === form.interest || e.target === form) && syncFields());
  syncFields();
  $$('[data-enquire]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      requireLogin(a.dataset.enquire === 'commission' ? 'commission' : 'book').then((ok) => ok && goEnquire(a.dataset.enquire));
    })
  );
  try {
    const pending = JSON.parse(sessionStorage.getItem('enquire') || 'null');
    if (pending) {
      sessionStorage.removeItem('enquire');
      setTimeout(() => goEnquire(pending.interest, pending.title), 300);
    }
  } catch {}
}

// ── CONTACT ─────────────────────────────────────────────────
if (page === 'contact') {
  $('#faq').innerHTML = faqs.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');
}

// enquiries (buying, prints, commissions) need an account; the contact form doesn't
$$('form[data-form]').forEach((f) =>
  setupForm(f, artist, {
    before: () => {
      if (f.dataset.form !== 'enquiry' || auth.user || !auth.configured) return true;
      requireLogin(f.interest.value === 'commission' ? 'commission' : 'book').then((ok) => {
        if (!ok) return;
        const st = $('.form-status', f);
        st.className = 'form-status ok';
        st.textContent = 'You’re logged in. Tap the button once more to send your enquiry on WhatsApp.';
        f.querySelector('[type=submit]')?.focus();
      });
      return false;
    },
    after: (data, text) => saveEnquiry(data.interest || 'other', data.artwork || '', text),
  })
);

// ── Signed in: fill in the forms, show the account in the header ─
function showAccount(u) {
  if (u)
    $$('form[data-form]').forEach((f) =>
      ['name', 'email', 'phone'].forEach((k) => {
        const el = f.elements.namedItem(k);
        if (el && !el.value) el.value = u[k] || '';
      })
    );
  const btn = $('#acctBtn');
  if (!btn) return;
  btn.hidden = !auth.configured;
  btn.classList.toggle('signed-in', !!u);
  btn.setAttribute('aria-label', u ? `Your account (${u.name})` : 'Log in or sign up');
  $('#acctInitial').textContent = u ? u.name.trim()[0].toUpperCase() : '';
}
auth.onChange(showAccount);
ready.then(() => showAccount(auth.user));

// ── Shortlist drawer ────────────────────────────────────────
const drawer = $('#shortlist');
if (drawer) {
  const list = $('#slList');
  const send = $('#slSend');
  const count = $('#slCount');
  const saved = () => shortlist.ids().map(byId).filter(Boolean);
  const render = () => {
    const works = saved();
    count.hidden = !works.length;
    count.textContent = works.length;
    $('#slBtn').setAttribute('aria-label', works.length ? `Your shortlist: ${works.length} painting${works.length > 1 ? 's' : ''}` : 'Your shortlist');
    $('#slEmpty').hidden = !!works.length;
    send.hidden = !works.length;
    list.innerHTML = works
      .map(
        (a) => `<li>
          <button class="sl-thumb" type="button" data-open="${esc(a.id)}" aria-label="View ${esc(a.title)}"><img src="${esc(a.image)}" alt="" /></button>
          <div class="sl-info"><strong>${esc(a.title)}</strong><span>${a.available ? esc(a.price || 'Price on request') : 'In a private collection'}</span></div>
          <button class="sl-remove" type="button" data-remove="${esc(a.id)}" aria-label="Remove ${esc(a.title)}">✕</button>
        </li>`
      )
      .join('');
  };
  render();
  syncHearts();
  shortlist.onChange(render);

  $('#slBtn').addEventListener('click', () => {
    $('.form-status', send).textContent = '';
    drawer.showModal();
  });
  const close = () => {
    drawer.classList.add('closing');
    setTimeout(() => (drawer.classList.remove('closing'), drawer.close()), 260);
  };
  $('[data-sl-close]', drawer).addEventListener('click', close);
  drawer.addEventListener('click', (e) => e.target === drawer && close()); // click outside the panel
  list.addEventListener('click', (e) => {
    const rm = e.target.closest('[data-remove]');
    const open = e.target.closest('[data-open]');
    if (rm) shortlist.remove(rm.dataset.remove);
    if (open) {
      drawer.close();
      const works = saved();
      view(byId(open.dataset.open), works);
    }
  });
  $('.sl-clear', drawer).addEventListener('click', () => {
    if (confirm('Clear every painting from your shortlist?')) shortlist.clear();
  });
  send.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = send.name.value.trim();
    const note = send.note.value.trim();
    const lines = [name ? `Hello Mahima, I'm ${name}.` : 'Hello Mahima,', '', '*My shortlist from your website*'];
    saved().forEach((a, i) => {
      const bits = [a.available ? a.price || 'price on request' : 'in a private collection'];
      lines.push(`${i + 1}. ${a.title} (${bits.join(', ')})`, `   ${location.origin}/shop?work=${a.id}`);
    });
    if (note) lines.push('', note);
    lines.push('', '(Sent from the House of Mahima website)');
    sentNote($('.form-status', send), openWhatsApp(artist, lines.join('\n')), artist);
    saveEnquiry('shortlist', '', lines.join('\n'));
  });
}

// ── Links to one painting: /shop?work=adiyogi opens it ─────
{
  const art = byId(new URLSearchParams(location.search).get('work') || '');
  if (art) setTimeout(() => view(art), page === 'home' ? 2600 : 300); // after the home page's opening animation
}

// ── ACCOUNT ─────────────────────────────────────────────────
if (page === 'account') {
  const KIND = { original: 'Buying an original', print: 'A print', commission: 'A commission', shortlist: 'Your shortlist', other: 'An enquiry' };
  const when = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const savedGrid = () => {
    const works = shortlist.ids().map(byId).filter(Boolean);
    $('#acctSaved').innerHTML = works.length
      ? works
          .map(
            (a) => `<article class="shop-card">
              <button class="open" data-open="${esc(a.id)}" aria-label="View ${esc(a.title)} up close">${framed(a)}</button>
              <div class="label-row"><div class="label"><strong>${esc(a.title)}</strong><span>${details(a, 'medium', 'size')}</span></div>${heartBtn(a)}</div>
            </article>`
          )
          .join('')
      : '<p class="muted">Nothing saved yet. Tap the ♡ on any painting to keep it here.</p>';
    syncHearts();
  };
  $('#acctSaved').addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]');
    if (o) view(byId(o.dataset.open), shortlist.ids().map(byId).filter(Boolean));
  });
  shortlist.onChange(() => auth.user && savedGrid());

  const render = async (u) => {
    $('#acctOff').hidden = auth.configured;
    $('#acctSignedOut').hidden = !auth.configured || !!u;
    $('#acctSignedIn').hidden = !u;
    if (!u) return;
    $('#acctName').textContent = u.name;
    $('#acctEmail').textContent = u.email;
    $('#acctPhone').textContent = u.phone || '—';
    $('#acctSince').textContent = when(u.createdAt);
    savedGrid();
    const list = await myEnquiries().catch(() => []);
    $('#acctEnquiries').innerHTML = list.length
      ? list.map((q) => `<li><strong>${esc(KIND[q.kind] || 'An enquiry')}${q.artwork ? `: ${esc(q.artwork)}` : ''}</strong><span>${esc(when(q.createdAt))}</span></li>`).join('')
      : '<li class="muted">No enquiries yet. When you enquire about a painting or a commission, it shows up here.</li>';
  };
  authForm($('#acctForm'), { mode: new URLSearchParams(location.search).get('mode') === 'login' ? 'login' : 'signup' });
  $('#acctLogout').addEventListener('click', () => logout());
  auth.onChange(render);
  ready.then(() => render(auth.user));
}

// ── Reveal on scroll ────────────────────────────────────────
const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    }),
  { rootMargin: '0px 0px -8% 0px' }
);
$$('.reveal').forEach((el) => io.observe(el));
