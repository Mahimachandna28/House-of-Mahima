/**
 * Visitor accounts: sign up / log in, backed by the /api functions (MongoDB).
 *
 * requireLogin(reason) is called before saving a painting (♡), enquiring to
 * buy one, or asking for a commission. It resolves true once the visitor is
 * signed in (opening the sign-up / log-in popup if needed) and false if they
 * close it. If accounts aren't set up on the server yet (no MONGODB_URI) it
 * resolves true straight away, so the site keeps working without them.
 *
 * While signed in, the ♡ shortlist is saved to the account and copies of
 * enquiries are kept with it.
 */
import './styles/auth.css';
import { shortlist } from './shortlist.js';

const REASONS = {
  save: ['Save paintings you love', 'Create a free account to keep your shortlist, on any device, and send it to Mahima whenever you’re ready.'],
  book: ['Enquire about this painting', 'Create a free account, or log in, so Mahima knows who’s asking and can reply to you personally.'],
  commission: ['Commission a painting', 'Create a free account, or log in, to share your idea with Mahima and keep track of it.'],
  account: ['Welcome', 'Create a free account to save paintings you love and keep track of your enquiries.'],
};

let user = null;
let configured = true; // until the server says otherwise
const listeners = new Set();
const emit = () => listeners.forEach((fn) => fn(user));

async function api(path, { method = 'GET', data } = {}) {
  const r = await fetch(`/api/${path}`, {
    method,
    credentials: 'same-origin',
    headers: data ? { 'content-type': 'application/json' } : {},
    body: data ? JSON.stringify(data) : undefined,
  });
  const out = await r.json().catch(() => ({}));
  if (r.status === 503 && out.configured === false) configured = false;
  if (!r.ok) throw Object.assign(new Error(out.error || 'Something went wrong. Please try again.'), { status: r.status });
  return out;
}

function signedIn(u) {
  user = u;
  if (u) shortlist.replace(u.shortlist || []);
  emit();
}

// who's here? (also tells us whether accounts are set up at all)
export const ready = api('auth/me')
  .then((r) => {
    if (r.configured !== true) throw new Error('no accounts'); // e.g. a host without the /api functions
    signedIn(r.user);
  })
  .catch(() => {
    // 503: accounts not set up; a network or server error: don't block the site either
    configured = false;
  });

export const auth = {
  get user() {
    return user;
  },
  get configured() {
    return configured;
  },
  onChange(fn) {
    listeners.add(fn);
  },
};

// keep the account's shortlist in step with the hearts
let saveTimer;
shortlist.onChange(() => {
  if (!user) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => api('shortlist', { method: 'PUT', data: { ids: shortlist.ids() } }).catch(() => {}), 400);
});

export async function logout() {
  await api('auth/logout', { method: 'POST' }).catch(() => {});
  signedIn(null);
}

/** keep a copy of an enquiry (sent on WhatsApp) with the visitor's account */
export function saveEnquiry(kind, artwork, message) {
  if (user) api('enquiries', { method: 'POST', data: { kind, artwork, message } }).catch(() => {});
}
export const myEnquiries = () => api('enquiries').then((r) => r.enquiries || []);

/** resolves true when signed in (or accounts aren't set up), false if the visitor closes the popup */
export async function requireLogin(reason = 'account') {
  await ready;
  if (user || !configured) return true;
  return openPopup(reason);
}

// ── the form (used in the popup and on the account page) ────
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
let uid = 0;

/** draws the sign-up / log-in form into `el`; calls onDone(user) when signed in */
export function authForm(el, { mode = 'signup', onDone } = {}) {
  const n = ++uid;
  el.innerHTML = `
    <div class="au-tabs" role="tablist">
      <button type="button" role="tab" data-mode="signup">Sign up</button>
      <button type="button" role="tab" data-mode="login">Log in</button>
    </div>
    <form class="au-form" novalidate>
      <label data-for="signup">Your name<input name="name" autocomplete="name" maxlength="80" /></label>
      <label>Email<input name="email" type="email" autocomplete="email" maxlength="200" required /></label>
      <label data-for="signup"><span class="au-lab">Phone <span>(optional, for WhatsApp replies)</span></span><input name="phone" type="tel" autocomplete="tel" maxlength="30" /></label>
      <label><span class="au-lab">Password <span data-for="signup">(at least 8 characters)</span></span>
        <span class="au-pw"><input name="password" type="password" minlength="8" required id="au-pw-${n}" />
        <button type="button" class="au-show" aria-controls="au-pw-${n}" aria-pressed="false">Show</button></span>
      </label>
      <p class="au-error" role="alert"></p>
      <button class="au-submit" type="submit"></button>
      <p class="au-note">Your details are only used for your account and to reply to your enquiries.</p>
    </form>`;
  const form = el.querySelector('form');
  const field = (k) => form.elements.namedItem(k); // not form[k]: on a form, .name is its own name attribute
  const err = el.querySelector('.au-error');
  const submit = el.querySelector('.au-submit');
  const setMode = (m) => {
    mode = m;
    el.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-selected', b.dataset.mode === m));
    el.querySelectorAll('[data-for="signup"]').forEach((f) => (f.hidden = m !== 'signup'));
    field('password').autocomplete = m === 'signup' ? 'new-password' : 'current-password';
    submit.textContent = m === 'signup' ? 'Create my account' : 'Log in';
    err.textContent = '';
  };
  el.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  el.querySelector('.au-show').addEventListener('click', (e) => {
    const show = field('password').type === 'password';
    field('password').type = show ? 'text' : 'password';
    e.target.textContent = show ? 'Hide' : 'Show';
    e.target.setAttribute('aria-pressed', show);
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = Object.fromEntries(['name', 'email', 'phone'].map((k) => [k, field(k).value.trim()]));
    v.password = field('password').value;
    if (mode === 'signup' && !v.name) return (err.textContent = 'Please enter your name.'), field('name').focus();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) return (err.textContent = 'Please enter a valid email address.'), field('email').focus();
    if (mode === 'signup' && v.password.length < 8) return (err.textContent = 'Please choose a password of at least 8 characters.'), field('password').focus();
    if (!v.password) return (err.textContent = 'Please enter your password.'), field('password').focus();
    submit.disabled = true;
    submit.textContent = mode === 'signup' ? 'Creating your account…' : 'Logging in…';
    err.textContent = '';
    try {
      const r = await api(`auth/${mode}`, { method: 'POST', data: { ...v, shortlist: shortlist.ids() } });
      signedIn(r.user);
      onDone?.(r.user);
    } catch (x) {
      if (x.status === 409) setMode('login'); // already has an account: offer to log in (keeps the email)
      err.textContent = x.message;
    } finally {
      submit.disabled = false;
      submit.textContent = mode === 'signup' ? 'Create my account' : 'Log in';
    }
  });
  setMode(mode);
  return { focus: () => field(mode === 'signup' ? 'name' : 'email').focus() };
}

// ── the popup ───────────────────────────────────────────────
let dlg;
function openPopup(reason) {
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.className = 'au-dialog';
    dlg.setAttribute('aria-labelledby', 'auTitle');
    dlg.innerHTML = `
      <button class="au-close" type="button" aria-label="Close">✕</button>
      <p class="au-eyebrow">House of Mahima</p>
      <h2 id="auTitle"></h2>
      <p class="au-lede"></p>
      <div class="au-body"></div>`;
    document.body.append(dlg);
  }
  const [title, lede] = REASONS[reason] || REASONS.account;
  dlg.querySelector('#auTitle').textContent = title;
  dlg.querySelector('.au-lede').textContent = lede;
  return new Promise((resolve) => {
    let done = false;
    const finish = (ok) => {
      if (done) return;
      done = true;
      dlg.close();
      resolve(ok);
    };
    const f = authForm(dlg.querySelector('.au-body'), { mode: 'signup', onDone: () => finish(true) });
    dlg.querySelector('.au-close').onclick = () => finish(false);
    // (block bodies: an onclick handler that returns false would cancel every click in the popup)
    dlg.onclick = (e) => {
      if (e.target === dlg) finish(false); // a click outside the card
    };
    dlg.oncancel = (e) => {
      e.preventDefault();
      finish(false);
    };
    dlg.showModal();
    f.focus();
  });
}

export { esc };
