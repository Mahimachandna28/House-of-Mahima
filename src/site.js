// Shared script for the website pages (everything except the 3D gallery).
import './fonts.js';
import './styles/base.css';
import './styles/viewer.css';
import './styles/site.css';

import { artworks, artist, about, commissions, faqs } from './artworks.js';
import { Viewer } from './viewer.js';
import { setupForm } from './forms.js';
import { crestSVG } from './crest.js';
import { setupDeck } from './deck.js';
import { playSplash } from './splash.js';
import { brushSwash, setupSpecks, setupThread } from './homefx.js';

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
$$('[data-statement]').forEach((el) => (el.textContent = `“${about.statement}”`));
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
  onEnquire: (art) => {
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
// "2025 · Acrylic on canvas · 60 × 75 cm", leaving out anything not filled in
const details = (a, ...keys) => keys.map((k) => String(a[k] ?? '').trim()).filter(Boolean).map(esc).join(' · ');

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
  brushSwash($('.hero h1'));
  playSplash();
  setupSpecks($('.hero'));
  setupThread($('#main'));
  const featured = artworks.filter((a) => a.featured);

  // selected works
  $('#featuredWorks').innerHTML = featured
    .map(
      (a, i) => `<button class="work reveal" data-i="${i}">
        ${framed(a)}
        <span class="label"><strong>${esc(a.title)}</strong><span>${details(a, 'year', 'medium', 'size')}</span></span>
      </button>`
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
  const sold = artworks.filter((a) => !a.available);

  $('#originalsGrid').innerHTML = available
    .map(
      (a, i) => `<article class="shop-card reveal">
        <button class="open" data-i="${i}" aria-label="View ${esc(a.title)} up close">${framed(a)}</button>
        <div class="label"><strong>${esc(a.title)}</strong><span>${details(a, 'year', 'medium', 'size')}</span></div>
        <div class="card-row"><span class="label"><span class="price">${esc(a.price || 'Price on request')}</span></span>
          <button class="btn btn-ghost" data-buy="${i}">Enquire to buy</button></div>
      </article>`
    )
    .join('');
  $('#originalsGrid').addEventListener('click', (e) => {
    const o = e.target.closest('[data-i]');
    const b = e.target.closest('[data-buy]');
    if (o) view(available[+o.dataset.i], available);
    if (b) goEnquire('original', available[+b.dataset.buy].title);
  });

  $('#soldGrid').innerHTML = sold
    .map((a, i) => `<button data-i="${i}"><img src="${esc(a.image)}" alt="" loading="lazy" /><strong>${esc(a.title)}</strong><span>${a.year ? `${esc(a.year)} · ` : ''}Sold</span></button>`)
    .join('');
  $('#soldGrid').parentElement.hidden = !sold.length; // no sold works yet: hide the section
  $('#soldGrid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]');
    if (b) view(sold[+b.dataset.i], sold);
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
      goEnquire(a.dataset.enquire);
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

$$('form[data-form]').forEach((f) => setupForm(f, artist));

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
