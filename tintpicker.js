'use strict';
/* Tint shade picker for /teintage/ and /tint/. Garage-menu style, real VLT percentages, Quebec rules:
   front side windows stay factory (SAAQ: no film), rear side + rear window any shade.
   The choice is shown in the quote summary and sent with the quote form (app.js reads #tint-choice at submit). */
(function () {
  const root = document.getElementById('picker');
  if (!root) return;
  const FR = (document.documentElement.lang || '').toLowerCase().indexOf('fr') === 0;
  const T = FR ? {
    rear: 'Arrière', front: 'Avant', film: 'Pellicule', std: 'Standard', cer: 'Céramique',
    stock: 'D’origine', stockNote: 'Verre d’usine, sans pellicule',
    locked: 'Interdit à l’avant au Québec', lockedMO: 'Pas un vrai produit : on ne voit plus dehors',
    privacy: 'Intimité', heat: 'Chaleur bloquée', night: 'Visibilité de nuit',
    legal: 'Conforme au Québec', from: 'À partir de', q: 'berline, avant taxes',
    install: 'Installer', sel: 'Votre choix', price: n => n + ' $',
    note: 'Aperçu approximatif. La teinte finale est confirmée avec de vrais échantillons à l’atelier.'
  } : {
    rear: 'Rear', front: 'Front', film: 'Film', std: 'Standard', cer: 'Ceramic',
    stock: 'Stock', stockNote: 'Factory glass, no film',
    locked: 'Not allowed up front in Quebec', lockedMO: 'Not a real product: you can’t see out',
    privacy: 'Privacy', heat: 'Heat blocked', night: 'Night visibility',
    legal: 'Quebec-legal', from: 'From', q: 'sedan, before tax',
    install: 'Install', sel: 'Your pick', price: n => '$' + n,
    note: 'Preview is approximate. The final shade is confirmed with real samples at the shop.'
  };
  // vlt = % of light let through. o = overlay darkness for the preview.
  const SHADES = [
    {k: 'stock', name: T.stock, vlt: 75, o: 0.18, p: 1, h: 1, n: 5},
    {k: 'light-smoke', name: 'Light Smoke', vlt: 50, o: 0.45, p: 2, h: 2, n: 4},
    {k: 'dark-smoke', name: 'Dark Smoke', vlt: 20, o: 0.74, p: 4, h: 3, n: 3},
    {k: 'limo', name: 'Limo', vlt: 5, o: 0.92, p: 5, h: 4, n: 2},
    {k: 'murdered-out', name: 'Murdered Out', vlt: 0, o: 1, p: 5, h: 5, n: 0, never: true}
  ];
  const state = {zone: 'rear', rear: 'dark-smoke', film: 'std'};
  const PRICE = {std: 299, cer: 449};

  const $ = s => root.querySelector(s);
  const list = $('.pk-list'), tabs = root.querySelectorAll('[data-zone]'), films = root.querySelectorAll('[data-film]');

  function allowed(sh) {
    if (sh.never) return false;
    return state.zone === 'rear' ? true : sh.k === 'stock';
  }
  function bars(v) { let s = ''; for (let i = 1; i <= 5; i++) s += '<i' + (i <= v ? ' class="on"' : '') + '></i>'; return s; }

  function renderList() {
    const current = state.zone === 'rear' ? state.rear : 'stock';
    list.innerHTML = SHADES.map(sh => {
      const ok = allowed(sh);
      const why = sh.never ? T.lockedMO : (!ok ? T.locked : (sh.k === 'stock' ? T.stockNote : ''));
      return '<li role="radio" tabindex="' + (sh.k === current ? 0 : -1) + '" aria-checked="' + (sh.k === current) + '" aria-disabled="' + (!ok) + '" data-k="' + sh.k + '" class="' + (ok ? '' : 'lock') + (sh.k === current ? ' sel' : '') + '">' +
        '<span class="nm">' + (ok ? '' : '<b aria-hidden="true">&#128274;</b> ') + sh.name + (why ? '<small>' + why + '</small>' : '') + '</span>' +
        '<span class="pc">' + (sh.k === 'stock' ? '~' : '') + sh.vlt + '%</span></li>';
    }).join('');
  }

  function paint() {
    const rear = SHADES.find(s => s.k === state.rear);
    const front = SHADES[0];
    root.querySelectorAll('.g-rear').forEach(g => g.style.opacity = rear.o);
    root.querySelectorAll('.g-front').forEach(g => g.style.opacity = front.o);
    root.querySelectorAll('.occ-rear').forEach(g => g.style.opacity = Math.max(0, 0.85 - rear.o));
    const shown = state.zone === 'rear' ? rear : front;
    $('.st-p').innerHTML = bars(shown.p); $('.st-h').innerHTML = bars(shown.h + (state.film === 'cer' ? 1 : 0) > 5 ? 5 : shown.h + (state.film === 'cer' ? 1 : 0)); $('.st-n').innerHTML = bars(shown.n);
    const price = PRICE[state.film];
    $('.pk-price').innerHTML = T.from + ' <b>' + T.price(price) + '</b> <small>' + T.q + '</small>';
    const summary = T.rear + ' ' + rear.name + ' ' + rear.vlt + '% · ' + T.front + ' ' + T.stock + ' · ' + (state.film === 'cer' ? T.cer : T.std) + ' · ' + T.from.toLowerCase() + ' ' + T.price(price);
    $('.pk-sum').textContent = summary;
    const out = document.getElementById('tint-choice');
    if (out) { out.textContent = summary; out.closest('[data-tint-choice]').hidden = false; }
    sendToForm(rear);
  }

  let timer;
  function sendToForm(rear) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const frame = document.querySelector('#mount iframe'), direct = document.getElementById('direct');
      const set = el => {
        if (!el) return;
        const attr = el.tagName === 'IFRAME' ? 'src' : 'href';
        const u = new URL(el.getAttribute(attr), location.href);
        u.searchParams.set('tint_rear', rear.name + ' ' + rear.vlt + '%');
        u.searchParams.set('tint_front', 'Stock');
        u.searchParams.set('tint_film', state.film === 'cer' ? 'Ceramic' : 'Standard');
        if (el.getAttribute(attr) !== u.href) el.setAttribute(attr, u.href);
      };
      set(frame); set(direct);
    }, 600);
  }

  function choose(k) {
    const sh = SHADES.find(s => s.k === k);
    if (!sh || !allowed(sh)) return;
    if (state.zone === 'rear') state.rear = k;
    renderList(); paint();
    const li = list.querySelector('[data-k="' + k + '"]'); if (li) li.focus();
    if (window.iacTrack) window.iacTrack('ViewContent', {content_name: 'Tint ' + sh.name, content_category: 'Tint'});
  }

  list.addEventListener('click', e => { const li = e.target.closest('li'); if (li) choose(li.dataset.k); });
  list.addEventListener('keydown', e => {
    if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) return;
    e.preventDefault();
    const ok = SHADES.filter(allowed).map(s => s.k);
    const cur = state.zone === 'rear' ? state.rear : 'stock';
    let i = ok.indexOf(cur);
    if (e.key === 'ArrowDown') i = Math.min(ok.length - 1, i + 1);
    if (e.key === 'ArrowUp') i = Math.max(0, i - 1);
    choose(ok[i]);
  });
  tabs.forEach(b => b.addEventListener('click', () => {
    state.zone = b.dataset.zone;
    tabs.forEach(x => x.setAttribute('aria-selected', String(x === b)));
    renderList(); paint();
  }));
  films.forEach(b => b.addEventListener('click', () => {
    state.film = b.dataset.film;
    films.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    paint();
  }));
  $('.pk-install').addEventListener('click', () => { const f = document.getElementById('soumission'); if (f) f.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); });
  root.querySelector('.pk-note').textContent = T.note;
  renderList(); paint();
})();
