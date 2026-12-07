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
const OFFER_ON = C.OFFER_ACTIVE && document.body.dataset.holiday !== 'off'; // year-round pages carry no holiday offer
if (OFFER_ON) document.documentElement.classList.add('offer-on');
document.querySelectorAll('[data-offer-rest]').forEach(el => {
  el.textContent = offerEnd ? fill(S.offerShortDated, {date: offerEnd}) : S.offerShort;
});
document.querySelectorAll('[data-offer-terms]').forEach(el => {
  const dated = offerEnd ? ' ' + fill(S.termsDated, {date: offerEnd, installBy: installBy ? fill(S.termsInstallBy, {date: installBy}) : ''}) : '';
  el.textContent = S.termsBase + dated + ' ' + S.termsEnd;
});
function offerLinks(key) {
  document.querySelectorAll('a[data-offer]').forEach(link => {
    link.href = routed(P.quote, key, OFFER_ON ? {offer: 'windshield'} : null);
  });
}
// "See terms" links open the FAQ item they point to.
document.querySelectorAll('a[data-terms]').forEach(link => link.addEventListener('click', () => {
  const target = document.querySelector(link.getAttribute('href'));
  if (target && target.tagName === 'DETAILS') target.open = true;
}));

/* ---------- Holiday layer (config HOLIDAY_*, switches off by itself after Dec 25) ---------- */
var holidayMode = document.body && document.body.dataset.holiday;
if (((holidayMode === 'on') || (holidayMode !== 'off' && C.HOLIDAY_ON)) && C.h) {
  const H = C.h, root = document.documentElement;
  const tintPage = /\/(tint|teintage)\//.test(location.pathname);
  root.classList.add('xmas');
  const useOffer = OFFER_ON && !tintPage;
  const bar = document.createElement('div');
  bar.className = 'xmas-ribbon';
  const p = document.createElement('p');
  p.className = 'wrap';
  const gift = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="9" width="18" height="12" rx="1"/><path d="M2 9h20M12 9v12M12 9C9 9 7 7.6 7 6a2 2 0 0 1 4-.5L12 9l1-3.5A2 2 0 0 1 17 6c0 1.6-2 3-5 3"/></svg>';
  const msg = document.createElement('span'); msg.className = 'rb-long'; msg.textContent = useOffer ? H.ribbon : H.ribbonTint;
  const short = document.createElement('span'); short.className = 'rb-short'; short.textContent = (useOffer ? H.ribbonShort : H.ribbonTintShort) || msg.textContent;
  const a = document.createElement('a');
  a.textContent = (useOffer ? H.cta : H.ctaTint) + ' →';
  a.href = tintPage ? '#soumission' : (document.querySelector('#mount') ? '#mount' : routed(P.quote, selected, useOffer ? {offer: 'windshield'} : null).href);
  p.innerHTML = gift; p.append(msg, short, a); bar.append(p);
  document.body.prepend(bar);
  const hero = document.querySelector('.hero');
  if (hero) {
    const snow = document.createElement('div'); snow.className = 'snow'; snow.setAttribute('aria-hidden', 'true');
    hero.append(snow);
    const eb = hero.querySelector('.eyebrow');
    if (eb && !tintPage) {
      // "Holiday 2026 · XPEL ..." -> the holiday prefix is its own span so mobile can drop it (the ribbon already says holiday)
      const parts = H.eyebrow.split(' · '), pre = document.createElement('span');
      pre.className = 'eb-holiday'; pre.textContent = parts.length > 1 ? parts.shift() + ' · ' : '';
      eb.textContent = ''; eb.append(pre, document.createTextNode(parts.join(' · ')));
    }
    const h1 = document.getElementById('hero-h1');
    if (h1 && !tintPage && !hero.classList.contains('alt')) {
      h1.textContent = H.h1[0]; h1.append(document.createElement('br'));
      const em = document.createElement('em'); em.textContent = H.h1[1]; h1.append(em);
    }
  }
}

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

/* ---------- Quote page: summary + our own lead form ----------
   Leads are captured by The Fine Details (Arsh) and NOT sent to Rishi's GHL/CRM.
   The form posts to C.LEAD_HOOK (Zapier "IPPF Website Lead Copy to Arsh" -> instant email to Arsh
   + confirmation email to the lead), then sends the visitor to the thanks page (Lead pixel fires there). */
const mount = document.querySelector('#mount');
if (mount) {
  const consent = window.iacConsent ? window.iacConsent() : {ads: false};
  const isTint = /\/(tint|teintage)\//.test(location.pathname);
  const F = S.form;
  const pkgOut = document.querySelector('#sum-package');
  const filmOut = document.querySelector('#sum-film');
  if (selected) {
    const item = pk[selected];
    if (pkgOut) pkgOut.textContent = item.name + ' · ' + fill(S.fromPrice, {price: item.price});
    if (filmOut) { filmOut.textContent = filmText(selected); filmOut.hidden = false; }
  } else if (pkgOut) {
    pkgOut.textContent = S.noPackage;
    const change = document.querySelector('.summary .back');
    if (change) change.textContent = S.comparePackages;
  }
  document.querySelectorAll('.back').forEach(link => { link.href = routed(P.index + '#coverage', selected); });
  const direct = document.querySelector('#direct');
  if (direct) direct.remove();

  const h = (tag, attrs, kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === true) el.setAttribute(k, ''); else if (v !== false && v != null) el.setAttribute(k, v);
    }
    (kids || []).forEach(c => el.append(c));
    return el;
  };
  const field = (label, input, hint) => h('label', {class: 'lf-field'}, [h('span', {class: 'lf-label'}, [label]), input].concat(hint ? [h('small', {}, [hint])] : []));
  const sel = (name, opts, value) => {
    const s = h('select', {name});
    opts.forEach(([v, t]) => { const o = h('option', {value: v}, [t]); if (v === value) o.selected = true; s.append(o); });
    return s;
  };

  const form = h('form', {class: 'lead-form', novalidate: true, 'aria-label': S.iframeTitle});
  form.append(
    h('div', {class: 'lf-row'}, [
      field(F.name, h('input', {name: 'name', required: true, autocomplete: 'name', maxlength: '120'})),
      field(F.phone, h('input', {name: 'phone', type: 'tel', required: true, autocomplete: 'tel', inputmode: 'tel', maxlength: '30'}))
    ]),
    field(F.email, h('input', {name: 'email', type: 'email', autocomplete: 'email', maxlength: '160'}), F.emailHint),
    field(F.vehicle, h('input', {name: 'vehicle', required: true, placeholder: F.vehiclePh, maxlength: '120'}))
  );
  if (!isTint) {
    const opts = [['', F.pkgUnsure]].concat(Object.keys(pk).map(k => [k, pk[k].name + ' · ' + fill(S.fromPrice, {price: pk[k].price})]));
    form.append(field(F.pkg, sel('package', opts, selected)));
  }
  form.append(
    h('div', {class: 'lf-row'}, [
      field(F.timing, sel('timing', F.timingOpts.map(t => [t, t]), F.timingOpts[0])),
      field(F.pref, sel('contact_pref', F.prefOpts.map(t => [t, t]), F.prefOpts[0]))
    ]),
    field(F.notes, h('textarea', {name: 'notes', rows: '3', maxlength: '1000', placeholder: F.notesPh})),
    h('input', {type: 'text', name: 'company', tabindex: '-1', autocomplete: 'off', class: 'lf-hp', 'aria-hidden': 'true'}),
    h('label', {class: 'lf-consent'}, [h('input', {type: 'checkbox', name: 'consent', value: 'yes', required: true}), h('span', {}, [F.consent])])
  );
  const err = h('p', {class: 'lf-error', role: 'alert', hidden: true});
  const btn = h('button', {type: 'submit', class: 'btn lf-submit'}, [F.submit]);
  form.append(err, btn, h('p', {class: 'lf-fine'}, [F.fine]));
  mount.append(form);

  form.addEventListener('submit', async event => {
    event.preventDefault();
    err.hidden = true;
    const d = new FormData(form);
    const phoneDigits = String(d.get('phone') || '').replace(/\D/g, '');
    const email = String(d.get('email') || '').trim();
    let problem = '';
    if (!String(d.get('name') || '').trim()) problem = F.errName;
    else if (phoneDigits.length < 10) problem = F.errPhone;
    else if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problem = F.errEmail;
    else if (!String(d.get('vehicle') || '').trim()) problem = F.errVehicle;
    else if (!d.get('consent')) problem = F.errConsent;
    if (problem) { err.textContent = problem; err.hidden = false; return; }
    if (d.get('company')) return; // bot
    btn.disabled = true; btn.textContent = F.sending;

    const eid = 'iac-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    const out = new URLSearchParams();
    for (const [k, v] of d.entries()) if (k !== 'company') out.set(k, String(v).trim());
    const pkKey = String(d.get('package') || '');
    out.set('package', isTint ? 'Window tint' : (pk[pkKey] ? pk[pkKey].name : F.pkgUnsure));
    if (isTint) { const tc = document.getElementById('tint-choice'); if (tc && tc.textContent) out.set('tint_choice', tc.textContent); }
    out.set('service', isTint ? 'Window tint' : 'PPF');
    out.set('lang', L);
    out.set('page', location.origin + location.pathname);
    out.set('event_id', eid);
    if (C.OFFER_ACTIVE && !isTint && holidayMode !== 'off') out.set('offer', 'windshield');
    if (variant) out.set('v', variant);
    for (const name of UTM) { const v = page.searchParams.get(name); if (v && v.length <= 256) out.set(name, v); }
    if (consent.ads) for (const name of CLICK_IDS) { const v = page.searchParams.get(name); if (v && v.length <= 512) out.set(name, v); }
    out.set('ad_consent', consent.ads ? 'yes' : 'no');
    if (page.searchParams.get('leadtest') === '1') out.set('test', '1');

    let ok = false;
    try { ok = !!(navigator.sendBeacon && navigator.sendBeacon(C.LEAD_HOOK, out)); } catch (e) {}
    if (!ok) {
      try { await fetch(C.LEAD_HOOK, {method: 'POST', mode: 'no-cors', keepalive: true, body: out}); ok = true; } catch (e) {}
    }
    if (!ok) { err.textContent = F.errSend; err.hidden = false; btn.disabled = false; btn.textContent = F.submit; return; }
    const thanks = new URL(L === 'fr' ? '/fr/merci.html' : '/thanks.html', location.origin);
    thanks.searchParams.set('event_id', eid);
    if (variant) thanks.searchParams.set('v', variant);
    location.href = thanks.href;
  });
}
