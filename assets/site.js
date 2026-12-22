const menu = document.querySelector('.menu'), nav = document.getElementById('nav');
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(nav.classList.toggle('open'))));

// Each request goes to two places: the email inbox (the form's own address) and the OPC app.
// If one is down, the other still gets it.
const APP = 'https://opcws.couvaro.com/api/website-request';
const form = document.querySelector('.quote form');
const note = form.querySelector('.note'), send = form.querySelector('button');
const id = crypto.randomUUID ? crypto.randomUUID()
  : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  send.disabled = true;
  note.textContent = 'Sending your request.';
  const data = new FormData(form);
  const post = (url, options) => fetch(url, { method: 'POST', signal: AbortSignal.timeout(15000), ...options }).then(r => { if (!r.ok) throw new Error(r.status); });
  const results = await Promise.allSettled([
    post(form.action, { body: data, headers: { Accept: 'application/json' } }),
    post(APP, { body: JSON.stringify({ id, ...Object.fromEntries(data) }), headers: { 'Content-Type': 'application/json' } }),
  ]);
  if (results.some(r => r.status === 'fulfilled')) {
    form.innerHTML = '<h3 tabindex="-1">Thank you. We have your request.</h3><p>We will come back to you within one business day.</p>';
    form.querySelector('h3').focus();
    return;
  }
  send.disabled = false;
  note.textContent = 'Your request did not go through. Please try again, or call us at (619) 247-4847.';
});
