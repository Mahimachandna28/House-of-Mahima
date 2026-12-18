/**
 * Contact + enquiry forms → WhatsApp.
 * Sending opens WhatsApp (the app on phones, WhatsApp Web or the desktop app
 * on computers) with the visitor's enquiry already written out to Mahima's
 * number (`artist.whatsapp`). They tap send once and it arrives as a normal
 * WhatsApp chat.
 */
const LABELS = {
  name: 'Name',
  email: 'Email',
  phone: 'Phone',
  interest: 'Interested in',
  artwork: 'Artwork',
  print_size: 'Print size',
  quantity: 'Quantity',
  size: 'Approx. size',
  budget: 'Budget',
  needed_by: 'Needed by',
  subject: 'About',
  message: 'Message',
};
const INTEREST = {
  original: 'Buying an original',
  print: 'Ordering a print',
  commission: 'A commission',
  other: 'Something else',
};
const touch = matchMedia('(pointer: coarse)').matches;

export function setupForm(form, artist, { before, after } = {}) {
  const status = form.querySelector('.form-status');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    // collect only the fields that are visible
    const data = {};
    for (const el of form.elements) {
      if (!el.name || el.closest('[hidden]') || el.value.trim() === '') continue;
      data[el.name] = el.value.trim();
    }

    if (before && !before(data)) return; // e.g. the visitor has to sign in first
    const text = message(form.dataset.form, data);
    const url = openWhatsApp(artist, text);
    sentNote(status, url, artist);
    after?.(data, text);
  });
}

/**
 * Opens a WhatsApp chat with Mahima with `text` written out; returns the link.
 * Phones hand over to the WhatsApp app; computers open WhatsApp Web in a new
 * tab and keep the site open.
 */
export function openWhatsApp(artist, text) {
  const url = `https://wa.me/${artist.whatsapp}?text=${encodeURIComponent(text)}`;
  if (touch) window.location.href = url;
  else {
    const w = window.open(url, '_blank');
    if (w) w.opener = null;
    else window.location.href = url;
  }
  return url;
}

/** "WhatsApp is opening…" with a retry link and the email as a fallback */
export function sentNote(status, url, artist) {
  status.className = 'form-status ok';
  status.textContent = 'WhatsApp is opening with your message ready. Just tap send. ';
  const again = document.createElement('a');
  again.href = url;
  again.target = '_blank';
  again.rel = 'noopener';
  again.textContent = 'Didn’t open? Try again';
  const mail = document.createElement('a');
  mail.href = `mailto:${artist.email}`;
  mail.textContent = artist.email;
  status.append(again, ', or email ', mail, '.');
}

/** The WhatsApp message, written the way a person would send it. */
function message(kind, d) {
  const lines = [];
  if (kind === 'contact') {
    lines.push(`Hello Mahima, I'm ${d.name}.`, '', `*${d.subject || 'Message'}*`);
  } else {
    const what = INTEREST[d.interest] || 'Enquiry';
    lines.push(`Hello Mahima, I'm ${d.name}.`, '', `*Enquiry: ${what}*`);
  }
  for (const [k, v] of Object.entries(d)) {
    if (['name', 'message', 'subject', 'interest'].includes(k)) continue;
    lines.push(`${LABELS[k] || k}: ${v}`);
  }
  if (d.message) lines.push('', d.message);
  lines.push('', '(Sent from the House of Mahima website)');
  return lines.join('\n');
}
