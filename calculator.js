'use strict';
/* =====================================================================
   infiniteppf.com: PPF price calculator (price.html, fr/prix.html).
   Data: ppf-prices.js (prices), vehicles.js (autofill), packages.js (package names/panels per language).
   Settings and lead hook: config.js (window.IAC).
   Flow: vehicle -> coverage -> finish -> accents -> add-ons -> name + mobile + email -> price shown.
   The lead is sent (same Zapier hook as the quote form, owned by The Fine Details) at the moment
   the price is unlocked, so every price shown is a captured lead.
   ===================================================================== */
(function () {
  const C = window.IAC, L = C.lang, D = window.PPF_PRICES, V = window.PPF_VEHICLES || [];
  const OFFER = !!(C.OFFER_ACTIVE && !(document.body && document.body.dataset.holiday === 'off'));
  const pk = (typeof packages !== 'undefined') ? packages : {};
  const root = document.getElementById('calc');
  if (!root || !D) return;

  /* ---------- Strings ---------- */
  const T = {
    en: {
      s1: 'Your vehicle', s1Hint: 'Start typing your make and model.',
      year: 'Year', search: 'Make and model', searchPh: 'e.g. RAV4, F-150, Model Y, G-Wagon',
      noMatch: 'Not listed? Choose your vehicle type below.', pickType: 'Or choose your vehicle type',
      pricedAs: 'Priced as', change: 'Change',
      s2: 'Coverage', s2Hint: 'Which panels get protected.',
      s3: 'Finish',
      s4: 'Black-out accents?', s4Hint: 'Colour film on trim, roof or badges.', no: 'No thanks', yes: 'Yes, show me',
      s5: 'Extra protection', s5Hint: 'Optional add-ons. Pick any.',
      gateTitle: 'Your price is ready.', gateText: 'Where should we send it? You’ll see it right here, and we’ll text you a copy with two drop-off times.',
      first: 'First name', phone: 'Mobile number', email: 'Email',
      consent: 'I agree to be contacted by text, phone or email about this quote.',
      unlock: 'Show my price', sending: 'Calculating…',
      needVehicle: 'Pick your vehicle first (step 1).', needPkg: 'Choose a coverage (step 2).',
      errName: 'Please enter your first name.', errPhone: 'Please enter a valid mobile number.', errEmail: 'Please enter a valid email.', errConsent: 'Please check the box so we can send your price.',
      errSend: 'Something went wrong. Please try again or call 819-386-8114.',
      fine: 'No obligation. Your installer confirms the final price before you book.',
      yourBuild: 'Your build', total: 'Estimated total', taxNote: 'CAD, before tax (GST + QST)',
      sent: 'Sent. We’ll text you this price and two drop-off times.',
      estNote: 'Estimate for your vehicle. The installer confirms panels and final price before you book.',
      call: 'Call to book · 819-386-8114', resend: 'Send this updated quote', resent: 'Updated quote sent.',
      offer: 'Free windshield coating included', filmLabel: 'Film', vehicleLabel: 'Vehicle',
      lockedLine: 'Unlock to see', extras: 'Extras', jump: 'See my price'
    },
    fr: {
      s1: 'Votre véhicule', s1Hint: 'Tapez la marque et le modèle.',
      year: 'Année', search: 'Marque et modèle', searchPh: 'ex. RAV4, F-150, Model Y, Classe G',
      noMatch: 'Pas dans la liste? Choisissez votre type de véhicule ci-dessous.', pickType: 'Ou choisissez votre type de véhicule',
      pricedAs: 'Prix calculé pour', change: 'Modifier',
      s2: 'Couverture', s2Hint: 'Les panneaux protégés.',
      s3: 'Fini',
      s4: 'Accents noircis?', s4Hint: 'Pellicule de couleur sur les moulures, le toit ou les emblèmes.', no: 'Non merci', yes: 'Oui, montrez-moi',
      s5: 'Protection supplémentaire', s5Hint: 'Options facultatives. Choisissez ce que vous voulez.',
      gateTitle: 'Votre prix est prêt.', gateText: 'Où devons-nous l’envoyer? Vous le verrez ici même, et on vous texte une copie avec deux choix de dates.',
      first: 'Prénom', phone: 'Cellulaire', email: 'Courriel',
      consent: 'J’accepte d’être contacté par texto, téléphone ou courriel au sujet de cette soumission.',
      unlock: 'Voir mon prix', sending: 'Calcul en cours…',
      needVehicle: 'Choisissez d’abord votre véhicule (étape 1).', needPkg: 'Choisissez une couverture (étape 2).',
      errName: 'Veuillez entrer votre prénom.', errPhone: 'Veuillez entrer un numéro de cellulaire valide.', errEmail: 'Veuillez entrer un courriel valide.', errConsent: 'Veuillez cocher la case pour qu’on puisse vous envoyer votre prix.',
      errSend: 'Une erreur s’est produite. Réessayez ou appelez le 819 386-8114.',
      fine: 'Sans engagement. L’installateur confirme le prix final avant que vous réserviez.',
      yourBuild: 'Votre configuration', total: 'Total estimé', taxNote: 'avant taxes (TPS + TVQ)',
      sent: 'Envoyé. On vous texte ce prix et deux choix de dates.',
      estNote: 'Estimation pour votre véhicule. L’installateur confirme les panneaux et le prix final avant la réservation.',
      call: 'Appelez pour réserver · 819 386-8114', resend: 'Envoyer cette soumission à jour', resent: 'Soumission à jour envoyée.',
      offer: 'Traitement de pare-brise gratuit inclus', filmLabel: 'Pellicule', vehicleLabel: 'Véhicule',
      lockedLine: 'Débloquez pour voir', extras: 'Options', jump: 'Voir mon prix'
    }
  }[L];

  /* ---------- Helpers ---------- */
  const h = (tag, attrs, kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === true) el.setAttribute(k, ''); else if (v !== false && v != null) el.setAttribute(k, v);
    }
    (kids || []).forEach(c => c != null && el.append(c));
    return el;
  };
  const money = n => {
    const dec = Math.round(n) !== n;
    const s = new Intl.NumberFormat(L === 'fr' ? 'fr-CA' : 'en-CA', {minimumFractionDigits: dec ? 2 : 0, maximumFractionDigits: 2}).format(n);
    return L === 'fr' ? s + ' $' : '$' + s;
  };
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
  const ALIAS = {chevy: 'chevrolet', vw: 'volkswagen', merc: 'mercedes', benz: 'mercedes', mb: 'mercedes', gwagon: 'gclass', gwagen: 'gclass', classeg: 'gclass', rangie: 'rangerover', landy: 'landrover', beamer: 'bmw', bimmer: 'bmw', lambo: 'lamborghini', caddy: 'cadillac', rr: 'rangerover', supra: 'grsupra', miata: 'mx5miata', tacoma: 'tacoma'};
  const nice = (x, mult) => {
    if (mult === 1) return x;
    return x < 300 ? Math.ceil(x / 10) * 10 - 1 : Math.ceil(x / 50) * 50 - 1;
  };
  const loc = o => o[L] || o.en;
  const sub = o => (L === 'fr' ? o.frSub : o.enSub) || '';

  /* ---------- State ---------- */
  const url = new URL(location.href);
  const state = {
    year: '', vehicle: null, cls: '', pkg: Object.prototype.hasOwnProperty.call(pk, url.searchParams.get('coverage')) ? url.searchParams.get('coverage') : '',
    film: 'gloss', accentsOn: false, accents: new Set(), addons: new Set(), unlocked: false, contact: null, sentSig: ''
  };
  try {
    const saved = JSON.parse(sessionStorage.getItem('ippf_calc_contact') || 'null');
    if (saved && saved.phone) { state.unlocked = true; state.contact = saved; }
  } catch (e) {}

  /* ---------- Pricing ---------- */
  function classMult() { return state.cls ? D.CLASSES[state.cls].mult : 1; }
  function doors() { return state.vehicle ? state.vehicle.doors : (state.cls === 'C' ? 2 : 4); }
  function addonVisible(key) {
    const a = D.ADDONS[key];
    if (a.skip && a.skip.indexOf(state.pkg) >= 0) return false;
    if (a.only && a.only.indexOf(state.cls) < 0) return false;
    return true;
  }
  function quote() {
    if (!state.cls || !state.pkg) return null;
    const cm = classMult(), fm = D.FILMS[state.film].mult;
    const lines = [];
    const base = D.PACKAGES[state.pkg];
    lines.push({label: pk[state.pkg].name + ' · ' + loc(D.FILMS[state.film]), price: nice(base * cm * fm, cm * fm)});
    if (D.ACCENTS_ON && state.accentsOn) state.accents.forEach(k => {
      const a = D.ACCENTS[k], m = a.scale ? cm : 1;
      lines.push({label: loc(a), price: nice(a.price * m, m)});
    });
    state.addons.forEach(k => {
      if (!addonVisible(k)) return;
      const a = D.ADDONS[k];
      const b = (doors() === 2 && a.price2) ? a.price2 : a.price;
      const m = (a.scale ? cm : 1) * (k === 'interior' ? 1 : fm);
      lines.push({label: loc(a), price: nice(b * m, m)});
    });
    const total = Math.round(lines.reduce((s, l) => s + l.price, 0) * 100) / 100;
    return {lines, total};
  }

  /* ---------- Build the steps ---------- */
  const steps = h('div', {class: 'calc-steps'});
  const side = h('aside', {class: 'calc-side', 'aria-live': 'polite'});
  root.append(steps, side);
  const stepBox = (n, title, hint, body) => h('section', {class: 'calc-step', 'aria-labelledby': 'cs' + n}, [
    h('div', {class: 'calc-step-head'}, [h('span', {class: 'calc-num', 'aria-hidden': 'true'}, [String(n)]), h('div', {}, [h('h2', {id: 'cs' + n}, [title]), hint ? h('p', {}, [hint]) : null])]),
    body
  ]);

  // Step 1: vehicle
  const yearSel = h('select', {name: 'year', 'aria-label': T.year});
  yearSel.append(h('option', {value: ''}, [T.year]));
  for (let y = new Date().getFullYear() + 1; y >= 2005; y--) yearSel.append(h('option', {value: String(y)}, [String(y)]));
  const search = h('input', {type: 'text', name: 'vehicle_search', placeholder: T.searchPh, autocomplete: 'off', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': 'calc-sugg', 'aria-autocomplete': 'list', 'aria-label': T.search, maxlength: '80'});
  const sugg = h('ul', {id: 'calc-sugg', class: 'calc-sugg', role: 'listbox', hidden: true});
  const chosen = h('p', {class: 'calc-chosen', hidden: true});
  const noMatch = h('p', {class: 'calc-nomatch', hidden: true}, [T.noMatch]);
  const typeWrap = h('div', {class: 'calc-types', role: 'radiogroup', 'aria-label': T.pickType});
  Object.keys(D.CLASSES).forEach(code => {
    const lab = h('label', {class: 'calc-chip'}, [h('input', {type: 'radio', name: 'cls', value: code}), h('span', {}, [loc(D.CLASSES[code])])]);
    typeWrap.append(lab);
  });
  const typeToggle = h('button', {type: 'button', class: 'linkish calc-typelink'}, [T.pickType]);
  const typeBox = h('div', {class: 'calc-typebox', hidden: true}, [typeWrap]);
  steps.append(stepBox(1, T.s1, T.s1Hint, h('div', {class: 'calc-body'}, [
    h('div', {class: 'calc-vrow'}, [yearSel, h('div', {class: 'calc-search'}, [search, sugg])]),
    chosen, noMatch, typeToggle, typeBox
  ])));

  function matches(q) {
    let tokens = q.toLowerCase().split(/\s+/).filter(Boolean).filter(t => !/^(19|20)\d\d$/.test(t)).map(norm).filter(Boolean);
    tokens = tokens.map(t => ALIAS[t] || t);
    if (!tokens.length) return [];
    if (ALIAS[tokens.join('')]) tokens = [ALIAS[tokens.join('')]];
    const out = [];
    V.forEach(v => {
      const key = norm(v.make + v.model), mk = norm(v.model);
      const joined = tokens.join('');
      let ok = tokens.every(t => key.indexOf(t) >= 0) || key.indexOf(joined) >= 0;
      if (!ok) return;
      const score = (mk.indexOf(joined) === 0 ? 0 : 1) + (norm(v.make).indexOf(tokens[0]) === 0 ? 0 : 0.5) + mk.length / 100;
      out.push({v, score});
    });
    return out.sort((a, b) => a.score - b.score).slice(0, 8).map(o => o.v);
  }
  let active = -1, current = [];
  function renderSugg() {
    const q = search.value.trim();
    const y = q.match(/\b(19|20)\d\d\b/);
    if (y && [...yearSel.options].some(o => o.value === y[0])) yearSel.value = y[0];
    current = q.length >= 2 ? matches(q) : [];
    sugg.replaceChildren(...current.map((v, i) => h('li', {role: 'option', id: 'cv' + i, 'aria-selected': String(i === active), 'data-i': String(i)}, [
      h('b', {}, [v.make + ' ' + v.model]), h('small', {}, [loc(D.CLASSES[v.cls])])
    ])));
    sugg.hidden = !current.length;
    search.setAttribute('aria-expanded', String(!sugg.hidden));
    noMatch.hidden = !(q.length >= 3 && !current.length && !state.vehicle);
    if (!noMatch.hidden) typeBox.hidden = false;
  }
  function pickVehicle(v) {
    state.vehicle = v; state.cls = v.cls;
    search.value = v.make + ' ' + v.model;
    sugg.hidden = true; search.setAttribute('aria-expanded', 'false'); noMatch.hidden = true; typeBox.hidden = true;
    typeWrap.querySelectorAll('input').forEach(i => { i.checked = i.value === v.cls; });
    update();
  }
  search.addEventListener('input', () => { state.vehicle = null; active = -1; renderSugg(); update(); });
  search.addEventListener('keydown', e => {
    if (sugg.hidden) return;
    if (e.key === 'ArrowDown') { active = Math.min(active + 1, current.length - 1); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { active = Math.max(active - 1, 0); e.preventDefault(); }
    else if (e.key === 'Enter') { if (current[active >= 0 ? active : 0]) { pickVehicle(current[active >= 0 ? active : 0]); e.preventDefault(); } return; }
    else if (e.key === 'Escape') { sugg.hidden = true; return; }
    else return;
    sugg.querySelectorAll('li').forEach((li, i) => li.setAttribute('aria-selected', String(i === active)));
    search.setAttribute('aria-activedescendant', 'cv' + active);
  });
  sugg.addEventListener('mousedown', e => { const li = e.target.closest('li'); if (li) { e.preventDefault(); pickVehicle(current[+li.dataset.i]); } });
  search.addEventListener('blur', () => setTimeout(() => { sugg.hidden = true; }, 120));
  yearSel.addEventListener('change', () => { state.year = yearSel.value; update(); });
  typeToggle.addEventListener('click', () => { typeBox.hidden = !typeBox.hidden; });
  typeWrap.addEventListener('change', e => { state.cls = e.target.value; if (state.vehicle && state.vehicle.cls !== state.cls) state.vehicle = Object.assign({}, state.vehicle, {cls: state.cls}); update(); });

  // Step 2: coverage
  const pkgWrap = h('div', {class: 'calc-pkgs', role: 'radiogroup', 'aria-label': T.s2});
  Object.keys(pk).forEach(key => {
    const item = pk[key];
    pkgWrap.append(h('label', {class: 'calc-pkg'}, [
      h('input', {type: 'radio', name: 'pkg', value: key, checked: state.pkg === key}),
      h('img', {src: C.path.assets + key + '.webp', alt: '', width: '170', height: '93', loading: 'lazy'}),
      h('span', {class: 'calc-pkg-txt'}, [h('b', {}, [item.name]), h('small', {}, [item.panels.join(' · ')])])
    ]));
  });
  pkgWrap.addEventListener('change', e => { state.pkg = e.target.value; update(); });
  steps.append(stepBox(2, T.s2, T.s2Hint, pkgWrap));

  // Step 3: film
  const filmWrap = h('div', {class: 'calc-opts', role: 'radiogroup', 'aria-label': T.s3});
  Object.keys(D.FILMS).forEach(k => filmWrap.append(h('label', {class: 'calc-opt'}, [
    h('input', {type: 'radio', name: 'film', value: k, checked: state.film === k}),
    h('span', {}, [h('b', {}, [loc(D.FILMS[k])]), h('small', {}, [sub(D.FILMS[k])])])
  ])));
  filmWrap.addEventListener('change', e => { state.film = e.target.value; update(); });
  steps.append(stepBox(3, T.s3, '', filmWrap));

  // Step 4: accents
  let n = 4;
  if (D.ACCENTS_ON) {
    const yn = h('div', {class: 'calc-opts two', role: 'radiogroup', 'aria-label': T.s4}, [
      h('label', {class: 'calc-opt'}, [h('input', {type: 'radio', name: 'acc', value: 'no', checked: true}), h('span', {}, [h('b', {}, [T.no])])]),
      h('label', {class: 'calc-opt'}, [h('input', {type: 'radio', name: 'acc', value: 'yes'}), h('span', {}, [h('b', {}, [T.yes])])])
    ]);
    const accList = h('div', {class: 'calc-checks', hidden: true});
    Object.keys(D.ACCENTS).forEach(k => accList.append(h('label', {class: 'calc-check'}, [h('input', {type: 'checkbox', name: 'accent', value: k}), h('span', {}, [h('b', {}, [loc(D.ACCENTS[k])])])])));
    yn.addEventListener('change', e => { state.accentsOn = e.target.value === 'yes'; accList.hidden = !state.accentsOn; update(); });
    accList.addEventListener('change', e => { if (e.target.checked) state.accents.add(e.target.value); else state.accents.delete(e.target.value); update(); });
    steps.append(stepBox(n++, T.s4, T.s4Hint, h('div', {}, [yn, accList])));
  }

  // Step 5: add-ons
  const addList = h('div', {class: 'calc-checks'});
  Object.keys(D.ADDONS).forEach(k => addList.append(h('label', {class: 'calc-check', 'data-addon': k}, [
    h('input', {type: 'checkbox', name: 'addon', value: k}),
    h('span', {}, [h('b', {}, [loc(D.ADDONS[k])]), h('small', {}, [sub(D.ADDONS[k])])])
  ])));
  addList.addEventListener('change', e => { if (e.target.checked) state.addons.add(e.target.value); else state.addons.delete(e.target.value); update(); });
  steps.append(stepBox(n, T.s5, T.s5Hint, addList));

  /* ---------- Side panel: build summary, gate, price ---------- */
  const buildList = h('dl', {class: 'calc-build'});
  const priceBox = h('div', {class: 'calc-price'});
  const msg = h('p', {class: 'calc-msg', role: 'status'});
  side.append(h('h2', {class: 'sum-title'}, [T.yourBuild]), buildList, priceBox, msg);

  // Gate form
  const F = {
    first: h('input', {name: 'first', required: true, autocomplete: 'given-name', maxlength: '60'}),
    phone: h('input', {name: 'phone', type: 'tel', required: true, autocomplete: 'tel', inputmode: 'tel', maxlength: '30'}),
    email: h('input', {name: 'email', type: 'email', required: true, autocomplete: 'email', maxlength: '160'}),
    consent: h('input', {type: 'checkbox', name: 'consent', value: 'yes'}),
    hp: h('input', {type: 'text', name: 'company', tabindex: '-1', autocomplete: 'off', class: 'lf-hp', 'aria-hidden': 'true'})
  };
  const field = (label, input) => h('label', {class: 'lf-field'}, [h('span', {class: 'lf-label'}, [label]), input]);
  const gErr = h('p', {class: 'lf-error', role: 'alert', hidden: true});
  const gBtn = h('button', {type: 'submit', class: 'btn lf-submit'}, [T.unlock]);
  const gate = h('form', {class: 'lead-form calc-gate', novalidate: true}, [
    h('p', {class: 'calc-gate-title'}, [T.gateTitle]), h('p', {class: 'calc-gate-text'}, [T.gateText]),
    field(T.first, F.first), field(T.phone, F.phone), field(T.email, F.email), F.hp,
    h('label', {class: 'lf-consent'}, [F.consent, h('span', {}, [T.consent])]),
    gErr, gBtn, h('p', {class: 'lf-fine'}, [T.fine])
  ]);
  side.append(gate);
  const jump = h('button', {type: 'button', class: 'btn calc-jump'}, [T.jump + ' ↓']);
  jump.addEventListener('click', () => side.scrollIntoView({behavior: 'smooth', block: 'start'}));
  document.body.append(jump);
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { jump.classList.toggle('off', es[0].isIntersecting); }).observe(side);

  function vehicleText() {
    const name = state.vehicle ? state.vehicle.make + ' ' + state.vehicle.model : (search.value.trim() || '');
    return [state.year, name].filter(Boolean).join(' ') || (state.cls ? loc(D.CLASSES[state.cls]) : '');
  }
  function update() {
    // chosen vehicle line
    if (state.cls) {
      chosen.hidden = false;
      chosen.replaceChildren(T.pricedAs + ': ', h('b', {}, [loc(D.CLASSES[state.cls])]), ' ');
      const ch = h('button', {type: 'button', class: 'linkish'}, [T.change]);
      ch.addEventListener('click', () => { typeBox.hidden = false; });
      chosen.append(ch);
    } else chosen.hidden = true;
    // add-on visibility
    addList.querySelectorAll('[data-addon]').forEach(el => {
      const k = el.dataset.addon, show = addonVisible(k);
      el.hidden = !show;
      if (!show) { state.addons.delete(k); el.querySelector('input').checked = false; }
    });
    // summary
    const rows = [[T.vehicleLabel, vehicleText() || '—'], [T.s2, state.pkg ? pk[state.pkg].name : '—'], [T.filmLabel, loc(D.FILMS[state.film])]];
    const extras = [];
    if (D.ACCENTS_ON && state.accentsOn) state.accents.forEach(k => extras.push(loc(D.ACCENTS[k])));
    state.addons.forEach(k => extras.push(loc(D.ADDONS[k])));
    if (extras.length) rows.push([T.extras, extras.join(', ')]);
    buildList.replaceChildren(...rows.map(([dt, dd]) => h('div', {}, [h('dt', {}, [dt]), h('dd', {}, [dd])])));
    // price or gate
    const q = quote();
    gate.hidden = state.unlocked;
    jump.hidden = state.unlocked;
    if (!state.unlocked) {
      priceBox.replaceChildren(h('div', {class: 'calc-locked', 'aria-hidden': 'true'}, [h('span', {}, ['$•,•••']), h('small', {}, [T.lockedLine])]));
      msg.textContent = '';
      return;
    }
    if (!q) { priceBox.replaceChildren(h('p', {class: 'calc-need'}, [!state.cls ? T.needVehicle : T.needPkg])); return; }
    const lines = h('ul', {class: 'calc-lines'}, q.lines.map(l => h('li', {}, [h('span', {}, [l.label]), h('b', {}, [money(l.price)])])));
    if (OFFER) lines.append(h('li', {class: 'calc-offer'}, [h('span', {}, [T.offer]), h('b', {}, [money(0)])]));
    const resend = h('button', {type: 'button', class: 'linkish calc-resend', hidden: sig() === state.sentSig}, [T.resend]);
    resend.addEventListener('click', () => send('update').then(ok => { if (ok) { msg.textContent = T.resent; update(); } }));
    priceBox.replaceChildren(
      lines,
      h('div', {class: 'calc-total'}, [h('span', {}, [T.total]), h('strong', {}, [money(q.total)]), h('small', {}, [T.taxNote])]),
      h('p', {class: 'calc-est'}, [T.estNote]),
      h('a', {class: 'btn calc-call', href: 'tel:+18193868114'}, [T.call]),
      resend
    );
  }
  function sig() { const q = quote(); return q ? [vehicleText(), state.pkg, state.film, q.total].join('|') : ''; }

  /* ---------- Lead ---------- */
  const UTM = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','utm_id'];
  const CLICK_IDS = ['gclid','fbclid','msclkid','gbraid','wbraid'];
  const VARIANTS = ['new', 'new-car', 'earned', 'earned-it', 'truck', 'family', 'family-ev', 'lease', 'fr', 'gatineau-fr'];
  async function send(kind) {
    const q = quote(); if (!q || !state.contact) return false;
    // Abuse cap: at most 4 posts per visit and 6 per browser per day (each post is a Zapier task + an email).
    let n = 0, day = new Date().toDateString(), d = {day, n: 0};
    try { n = +(sessionStorage.getItem('ippf_calc_sends') || 0); const x = JSON.parse(localStorage.getItem('ippf_lead_sends') || 'null'); if (x && x.day === day) d = x; } catch (e) {}
    if (kind === 'update' && (n >= 4 || d.n >= 6)) return true;
    const consent = window.iacConsent ? window.iacConsent() : {ads: false};
    const eid = 'iac-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    const summary = [
      (kind === 'update' ? 'UPDATED CALCULATOR QUOTE' : 'CALCULATOR QUOTE') + ': ' + money(q.total) + ' before tax',
      'Vehicle: ' + vehicleText() + ' (' + D.CLASSES[state.cls].en + ')'
    ].concat(q.lines.map(l => '- ' + l.label + ': ' + money(l.price)));
    if (OFFER) summary.push('- Free windshield coating (holiday offer)');
    const out = new URLSearchParams();
    out.set('name', state.contact.first); out.set('phone', state.contact.phone); out.set('email', state.contact.email);
    out.set('vehicle', vehicleText()); out.set('package', pk[state.pkg].name);
    out.set('timing', 'Calculator'); out.set('contact_pref', 'Text'); out.set('consent', 'yes');
    out.set('notes', summary.join('\n'));
    out.set('source', 'calculator'); out.set('estimate_total', String(q.total));
    out.set('vehicle_class', D.CLASSES[state.cls].en); out.set('film', D.FILMS[state.film].en);
    out.set('accents', D.ACCENTS_ON && state.accentsOn ? [...state.accents].map(k => D.ACCENTS[k].en).join(', ') : '');
    out.set('addons', [...state.addons].map(k => D.ADDONS[k].en).join(', '));
    out.set('service', 'PPF'); out.set('lang', L); out.set('page', location.origin + location.pathname); out.set('event_id', eid);
    if (OFFER) out.set('offer', 'windshield');
    const v = url.searchParams.get('v'); if (VARIANTS.includes(v)) out.set('v', v);
    for (const name of UTM) { const val = url.searchParams.get(name); if (val && val.length <= 256) out.set(name, val); }
    if (consent.ads) for (const name of CLICK_IDS) { const val = url.searchParams.get(name); if (val && val.length <= 512) out.set(name, val); }
    out.set('ad_consent', consent.ads ? 'yes' : 'no');
    if (url.searchParams.get('leadtest') === '1') out.set('test', '1');
    let ok = !!C.PREVIEW;
    if (!ok) try { ok = !!(navigator.sendBeacon && navigator.sendBeacon(C.LEAD_HOOK, out)); } catch (e) {}
    if (!ok && !C.PREVIEW) { try { await fetch(C.LEAD_HOOK, {method: 'POST', mode: 'no-cors', keepalive: true, body: out}); ok = true; } catch (e) {} }
    if (ok) {
      try { sessionStorage.setItem('ippf_calc_sends', String(n + 1)); d.n += 1; localStorage.setItem('ippf_lead_sends', JSON.stringify(d)); } catch (e) {}
      state.sentSig = sig();
      if (kind !== 'update' && window.iacTrack) window.iacTrack('Lead', {value: q.total, currency: 'CAD', content_name: pk[state.pkg].name, content_category: 'PPF calculator'}, {eventID: eid});
    }
    return ok;
  }
  gate.addEventListener('submit', async e => {
    e.preventDefault(); gErr.hidden = true;
    const first = F.first.value.trim(), phone = F.phone.value.trim(), email = F.email.value.trim();
    let problem = '';
    if (!state.cls) problem = T.needVehicle;
    else if (!state.pkg) problem = T.needPkg;
    else if (!first) problem = T.errName;
    else if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(phone.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''))) problem = T.errPhone;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problem = T.errEmail;
    else if (!F.consent.checked) problem = T.errConsent;
    if (problem) { gErr.textContent = problem; gErr.hidden = false; return; }
    if (F.hp.value) return; // bot
    gBtn.disabled = true; gBtn.textContent = T.sending;
    state.contact = {first, phone, email};
    const ok = await send('first');
    gBtn.disabled = false; gBtn.textContent = T.unlock;
    if (!ok) { state.contact = null; gErr.textContent = T.errSend; gErr.hidden = false; return; }
    state.unlocked = true;
    try { sessionStorage.setItem('ippf_calc_contact', JSON.stringify(state.contact)); } catch (e2) {}
    update();
    msg.textContent = T.sent;
    if (window.matchMedia('(max-width: 900px)').matches) side.scrollIntoView({behavior: 'smooth', block: 'start'});
  });

  // Prefill from ?vehicle=2024+RAV4
  const pre = url.searchParams.get('vehicle');
  if (pre) { search.value = pre.slice(0, 80); const m = matches(pre); if (m.length) pickVehicle(m[0]); renderSugg(); sugg.hidden = true; }
  update();
})();
