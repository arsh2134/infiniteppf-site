'use strict';
/* Shared by EN and FR pages. Settings and strings: config.js (window.IAC). Package content: packages.js (per language). */
const C = window.IAC, S = C.t, P = C.path, L = C.lang;
const pk = (typeof packages !== 'undefined') ? packages : {};
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (m, k) => (k in values ? values[k] : m));

/* ---------- Params ---------- */
const page = new URL(location.href);
const chosen = page.searchParams.get('coverage');
const selected = Object.prototype.hasOwnProperty.call(pk, chosen) ? chosen : ''; // no Object.hasOwn: Safari < 15.4
// Short values and Maya's ad values are both accepted; the original value is passed through.
const VARIANTS = ['new', 'new-car', 'earned', 'earned-it', 'truck', 'family', 'family-ev', 'lease', 'fr', 'gatineau-fr'];
const variant = VARIANTS.includes(page.searchParams.get('v')) ? page.searchParams.get('v') : '';
const UTM = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','utm_id'];
const CLICK_IDS = ['gclid','fbclid','msclkid','gbraid','wbraid']; // ad identifiers: sent to GHL only with ad consent
function routed(href, key, extra, opts) {
  const url = new URL(href, location.href);
  const names = (opts && opts.noClickIds) ? UTM : UTM.concat(CLICK_IDS);
  for (const name of names) {
    const value = page.searchParams.get(name);
    if (value && value.length <= 512) url.searchParams.set(name, value);
  }
  if (variant) url.searchParams.set('v', variant);
  if (key) url.searchParams.set('coverage', key);
  if (extra) for (const [k, v] of Object.entries(extra)) url.searchParams.set(k, v);
  return url;
}
const track = (name, params) => { if (window.iacTrack) window.iacTrack(name, params); };

/* ---------- Offer ---------- */
const offerEnd = C.OFFER_END[L] || '';
const installBy = C.OFFER_INSTALL_BY[L] || '';
// Offer UI is hidden by default in CSS and only shown when the offer is active (no flash of an unapproved offer).
if (C.OFFER_ACTIVE) document.documentElement.classList.add('offer-on');
document.querySelectorAll('[data-offer-rest]').forEach(el => {
  el.textContent = offerEnd ? fill(S.offerShortDated, {date: offerEnd}) : S.offerShort;
});
document.querySelectorAll('[data-offer-terms]').forEach(el => {
  const dated = offerEnd ? ' ' + fill(S.termsDated, {date: offerEnd, installBy: installBy ? fill(S.termsInstallBy, {date: installBy}) : ''}) : '';
  el.textContent = S.termsBase + dated + ' ' + S.termsEnd;
});
function offerLinks(key) {
  document.querySelectorAll('a[data-offer]').forEach(link => {
    link.href = routed(P.quote, key, C.OFFER_ACTIVE ? {offer: 'windshield'} : null);
  });
}
// "See terms" links open the FAQ item they point to.
document.querySelectorAll('a[data-terms]').forEach(link => link.addEventListener('click', () => {
  const target = document.querySelector(link.getAttribute('href'));
  if (target && target.tagName === 'DETAILS') target.open = true;
}));

/* ---------- Film (named only once Rishi confirms) ---------- */
const filmFor = key => (C.FILM_CONFIRMED && C.FILM[key]) || '';
const filmText = key => filmFor(key) ? fill(S.filmNamed, {film: filmFor(key)}) : S.filmGeneric;
document.querySelectorAll('[data-film-faq]').forEach(el => {
  el.textContent = filmFor('full-front') ? fill(S.faqFilmNamed, {film: filmFor('full-front')}) : S.faqFilmGeneric;
});

/* ---------- Response-time promise ---------- */
const rt = C.RESPONSE_TIME[L] || '';
document.querySelectorAll('[data-next]').forEach(el => { el.textContent = rt ? fill(S.nextTimed, {time: rt}) : S.next; });
document.querySelectorAll('[data-next-thanks]').forEach(el => { el.textContent = rt ? fill(S.nextThanksTimed, {time: rt}) : S.nextThanks; });

/* ---------- Landing page: package picker ---------- */
function priceValue(price) {
  const digits = price.replace(/[^0-9.,]/g, '');
  return parseFloat(L === 'fr' ? digits.replace(',', '.') : digits.replace(/,/g, ''));
}
function display(key, explicit) {
  const item = pk[key];
  document.querySelector('input[value="'+key+'"]').checked = true;
  document.querySelector('#plan').textContent = item.name;
  document.querySelector('#price').textContent = item.price;
  document.querySelector('#desc').textContent = item.description;
  const film = document.querySelector('#film');
  if (film) film.textContent = filmText(key);
  const image = document.querySelector('#car');
  image.src = P.assets + key + '.webp';
  image.alt = fill(S.altProtected, {name: item.name});
  document.querySelector('#panels').replaceChildren(...item.panels.map(text => {
    const li = document.createElement('li'); li.textContent = text; return li;
  }));
  document.querySelector('#chosen-quote').href = routed(P.quote, key);
  document.querySelectorAll('[data-quote]').forEach(link => { link.href = routed(P.quote, explicit ? key : ''); });
  offerLinks(explicit ? key : '');
  if (explicit) {
    document.querySelector('#status').textContent = fill(S.statusLine, {name: item.name, price: item.price, panels: item.panels.join(', ')});
    track('ViewContent', {content_name: item.name, content_ids: [key], content_type: 'product', content_category: 'PPF', value: priceValue(item.price), currency: 'CAD'});
  }
}
const options = document.querySelector('fieldset');
if (options) {
  display(selected || 'full-front', Boolean(selected));
  options.addEventListener('change', event => display(event.target.value, true));
  document.querySelector('#front-link').addEventListener('click', () => display('full-front', true));
  const buttons = document.querySelectorAll('[data-photo]');
  buttons.forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.photo;
    const image = document.querySelector('#gallery'); image.src = P.assets + key + '.webp'; image.alt = S.photos[key][0];
    document.querySelector('#caption').textContent = S.photos[key][1];
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  }));
} else {
  offerLinks(selected);
}

/* ---------- Quote page: summary + GHL form ---------- */
const mount = document.querySelector('#mount');
if (mount) {
  // CONFIRM WITH RISHI: the GHL form needs hidden fields with query keys "offer", "v", "ad_consent"
  // (and "lang" for FR), plus the UTM keys, for these values to be saved.
  // CONFIRM WITH RISHI: GHL CAPI must only fire when ad_consent=yes.
  const consent = window.iacConsent ? window.iacConsent() : {ads: false};
  const extra = Object.assign({}, P.ghl, {ad_consent: consent.ads ? 'yes' : 'no'});
  if (C.OFFER_ACTIVE) extra.offer = 'windshield';
  const url = routed(mount.dataset.url, '', extra, {noClickIds: !consent.ads});
  url.searchParams.delete('coverage');
  const pkgOut = document.querySelector('#sum-package');
  const filmOut = document.querySelector('#sum-film');
  if (selected) {
    const item = pk[selected];
    url.searchParams.set('contactiac__detailing_service_type_9jj_copy', item.crm);
    if (pkgOut) pkgOut.textContent = item.name + ' · ' + fill(S.fromPrice, {price: item.price});
    if (filmOut) { filmOut.textContent = filmText(selected); filmOut.hidden = false; }
  } else if (pkgOut) {
    pkgOut.textContent = S.noPackage;
    const change = document.querySelector('.summary .back');
    if (change) change.textContent = S.comparePackages;
  }
  document.querySelectorAll('.back').forEach(link => { link.href = routed(P.index + '#coverage', selected); });
  document.querySelector('#direct').href = url;
  const frame = document.createElement('iframe');
  const id = url.pathname.split('/').pop();
  frame.id = 'inline-' + id; frame.title = S.iframeTitle;
  Object.assign(frame.dataset, {formId:id,layoutIframeId:frame.id,layout:'{"id":"INLINE"}',formName:'FORM | PPF | Quote',height:'830',triggerType:'alwaysShow',activationType:'alwaysActivated',deactivationType:'neverDeactivate'});
  frame.src = url.href; mount.append(frame);

  /* Lead copy for Arsh. GHL's form reports the submitted contact to the parent page
     (["set-sticky-contacts", "_ud", "<contact JSON>", ...]). Forward one copy per contact to
     C.LEAD_COPY_HOOK. Rishi's form and CRM are untouched; if GHL never sends it, nothing breaks. */
  if (C.LEAD_COPY_HOOK) {
    const ghlOrigin = url.origin;
    const sent = new Set();
    window.addEventListener('message', event => {
      try {
        if (event.origin !== ghlOrigin || event.source !== frame.contentWindow) return;
        const d = event.data;
        if (!Array.isArray(d) || d[0] !== 'set-sticky-contacts' || typeof d[2] !== 'string') return;
        let contact;
        try { contact = JSON.parse(d[2]); } catch (e) { return; }
        if (!contact || typeof contact !== 'object' || !(contact.phone || contact.email)) return;
        const key = (contact.phone || '') + '|' + (contact.email || '');
        if (sent.has(key)) return;
        sent.add(key);
        const out = new URLSearchParams();
        out.set('contact', d[2].slice(0, 4000));
        out.set('lang', L);
        out.set('page', location.origin + location.pathname);
        if (selected) out.set('package', pk[selected].name);
        if (variant) out.set('v', variant);
        for (const name of UTM) { const v = page.searchParams.get(name); if (v && v.length <= 256) out.set(name, v); }
        if (consent.ads) for (const name of CLICK_IDS) { const v = page.searchParams.get(name); if (v && v.length <= 512) out.set(name, v); }
        if (page.searchParams.get('leadtest') === '1') out.set('test', '1');
        const ok = navigator.sendBeacon && navigator.sendBeacon(C.LEAD_COPY_HOOK, out);
        if (!ok) fetch(C.LEAD_COPY_HOOK, {method: 'POST', mode: 'no-cors', keepalive: true, body: out}).catch(() => {});
      } catch (e) { /* never interfere with the form */ }
    });
  }
  const script = document.createElement('script'); script.src = new URL('/js/form_embed.js', url).href; script.async = true; document.body.append(script);
}
