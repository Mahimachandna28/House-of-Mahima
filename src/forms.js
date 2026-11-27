/**
 * Contact + enquiry forms.
 * If `artist.formEndpoint` is set (Formspree, Web3Forms, …) the form is
 * POSTed there and the visitor sees a confirmation. Otherwise the visitor's
 * email app opens with the message written out, ready to send.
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
  subject: 'Subject',
  message: 'Message',
};

export function setupForm(form, artist) {
  const status = form.querySelector('.form-status');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    // collect only the fields that are visible
    const data = {};
    for (const el of form.elements) {
      if (!el.name || el.closest('[hidden]') || el.value === '') continue;
      data[el.name] = el.value;
    }
    const subject = subjectFor(form.dataset.form, data);
    const body = Object.entries(data)
      .map(([k, v]) => (k === 'message' ? `\n${v}` : `${LABELS[k] || k}: ${v}`))
      .join('\n');

    const button = form.querySelector('[type=submit]');
    status.className = 'form-status';

    if (artist.formEndpoint) {
      button.disabled = true;
      status.textContent = 'Sending…';
      try {
        const res = await fetch(artist.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ ...data, _subject: subject }),
        });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        form.dispatchEvent(new Event('change'));
        status.classList.add('ok');
        status.textContent = 'Thank you, your message has been sent. Mahima will reply within 2 working days.';
      } catch {
        status.classList.add('err');
        setFallback(status, artist.email, 'Sorry, that didn’t go through. Please email ');
      } finally {
        button.disabled = false;
      }
      return;
    }

    // no endpoint: hand over to the visitor's email app
    const href = `mailto:${artist.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = href;
    setFallback(status, artist.email, 'Your email app should open with your message ready to send. If it doesn’t, write to ');
  });
}

function setFallback(status, email, lead) {
  status.textContent = lead;
  const a = document.createElement('a');
  a.href = `mailto:${email}`;
  a.textContent = email;
  status.append(a, '.');
}

function subjectFor(kind, d) {
  if (kind === 'contact') return `${d.subject || 'Message'} from ${d.name}`;
  const what = {
    original: `Original: ${d.artwork || ''}`,
    print: `Print enquiry: ${d.artwork || ''}`,
    commission: 'Commission enquiry',
    other: 'Enquiry',
  }[d.interest];
  return `${what} (${d.name})`;
}
