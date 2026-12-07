'use strict';
/* =====================================================================
   infiniteppf.com: chat quote bot (EN + FR). Floating launcher on the PPF landing pages.
   Data: ppf-prices.js (prices), vehicles.js (vehicle match), packages.js (package names per language).
   Lead hook and settings: config.js (window.IAC). Same Zapier hook as the quote form and calculator:
   leads go to The Fine Details (Arsh), never to Rishi's GHL.
   v1 runs fully in the browser: taps drive the quote, typed text is matched to a vehicle or to the
   FAQ below. The AI (LLM) layer plugs into answer() later, behind a server that holds the API key.
   ===================================================================== */
(function () {
  const C = window.IAC, D = window.PPF_PRICES, V = window.PPF_VEHICLES || [];
  const OFFER = !!(C && C.OFFER_ACTIVE && !(document.body && document.body.dataset.holiday === 'off'));
  const pk = (typeof packages !== 'undefined') ? packages : {};
  if (!C || !D || !Object.keys(pk).length) return;
  const L = C.lang;
  const PHONE = L === 'fr' ? '819 386-8114' : '819-386-8114';

  /* ---------- Strings ---------- */
  const T = {
    en: {
      launcher: 'Get my price', hero: 'AI quote', discTitle: 'AI quote', discBody: 'This AI quote is an automated estimate provided for research purposes only. It is not a binding price or offer. Infinite Auto Care confirms your exact price before you book.', discOk: 'Continue', discCancel: 'Cancel', teaser: 'Get your exact PPF price in 60 seconds.', close: 'Close chat', dismiss: 'Dismiss',
      title: 'Infinite PPF Assistant', sub: 'XPEL installer · Gatineau · replies instantly',
      ph: 'Type your car or a question', send: 'Send', scope: 'Answers about paint protection and tint only',
      hi: 'Hey! I’ll get you an exact PPF price in about a minute. What are you driving? Type it, or tap a type.',
      types: [['Pickup truck', 'T'], ['SUV', 'suv'], ['Car or sedan', 'S'], ['Sports or exotic', 'sport']],
      suvQ: 'Which size?', suv: [['Small or mid-size (RAV4, CR-V, Model Y)', 'M'], ['Full-size (Tahoe, X7, Escalade)', 'L'], ['Luxury off-roader (G-Class, Range Rover, Defender)', 'X']],
      sportQ: 'Which one fits?', sport: [['Sports car or coupe (Mustang, 911, M4)', 'C'], ['Exotic (Ferrari, Lamborghini, McLaren)', 'E']],
      gotIt: (car, cls) => car + ', nice. That’s our ' + cls + ' class.',
      gotClass: cls => 'Got it, ' + (/^[aeiou]/.test(cls) ? 'an ' : 'a ') + cls + '.',
      which: 'Which one is it?', none: 'None of these',
      unknown: 'I don’t have that one on file yet. Which type is it?',
      covQ: 'Which areas do you want protected?', help: 'Not sure? Help me pick', popular: 'Most popular',
      helpA: 'Most highway drivers pick Full Front: it covers the whole hood, so there’s no film edge across it. Partial Front is the budget pick for city driving. High Impact covers just the leading edges. Full Vehicle covers every painted panel.',
      filmQ: 'Gloss keeps your factory shine. Matte (STEALTH) turns it satin. Which one?',
      extrasQ: 'Any extras? Tap all that fit, then Done.', accentsChip: 'Black-out accents', done: 'Done', noExtras: 'No extras',
      accQ: 'Which accents? Tap all that fit, then Done.',
      gateQ: 'Your price is ready. Where should I send it? You’ll see it right here too.',
      first: 'First name', phone: 'Mobile', email: 'Email', consent: 'I agree to be contacted by text, phone or email about this quote.',
      unlock: 'Show my price', sending: 'Calculating…',
      errName: 'Please enter your first name.', errPhone: 'Please enter a valid mobile number.', errEmail: 'Please enter a valid email.', errConsent: 'Please check the box so we can send your price.', errSend: 'Something went wrong. Please try again or call ' + PHONE + '.',
      here: first => 'Here’s your price, ' + first + '.', total: 'Estimated total',
      tax: 'CAD, before tax (GST + QST). The installer confirms panels and price before you book.',
      offer: 'Free windshield coating', book: 'Book a drop-off', change: 'Change my build', call: 'Call ' + PHONE,
      booked: 'Done. I’ve flagged you as ready to book, and the team will text you two drop-off times.',
      changeA: 'Sure. Let’s change it.',
      fallback: 'Good question. I can only cover PPF basics here, so I’ve passed it to the installer with your quote. You can also call ' + PHONE + '.',
      priceA: 'Tap through the options above and I’ll calculate it for your exact car.',
      greet: 'Hey! Tap an option above, or tell me what you drive.',
      offTopic: 'I only handle paint protection and tint quotes for Infinite Auto Care. Tap an option above or tell me what you drive.',
      tooFast: 'One sec, still on your last message.',
      capped: 'I’ve answered all I can by text here. Tap an option above, or call ' + PHONE + ' and the team will take it from there.',
      lockedPh: 'Tap an option above',
      sentMax: 'Your quote is already with the team. They’ll text you shortly, or call ' + PHONE + '.',
      short: {S: 'car', C: 'sports car', M: 'mid-size SUV', L: 'full-size SUV', T: 'pickup truck', X: 'large luxury', E: 'exotic'},
      faq: {
        edge: 'High Impact and Partial Front end partway up the hood, so a fine edge can show up close. Full Front moves that edge to the hood’s outer edge.',
        film: 'We install XPEL paint protection film. Your quote names the exact XPEL film for your vehicle before you book.',
        warranty: 'On eligible XPEL films like ULTIMATE PLUS and STEALTH, XPEL’s 10-year limited warranty covers yellowing, cracking, blistering and peeling, for a professional install.',
        chips: 'Existing chips can still show through clear film. Mention them and the installer will advise on prep.',
        ceramic: 'Film is a physical layer that absorbs rock hits. Ceramic coating makes paint easier to clean and helps water bead. The two can be combined.',
        winter: 'Yes. We install indoors in a heated bay all winter, so the season doesn’t matter.',
        tax: 'Prices are in Canadian dollars, before GST and QST. No other mandatory fees.',
        where: 'Drop-off is at Infinite Auto Care, 8 rue Mitchell, Gatineau, QC. We serve Ottawa and Gatineau.',
        tint: 'We do window tint too. See https://infiniteppf.com/tint/ or ask the team when they text you.',
        time: 'The installer confirms timing when they text you your drop-off options.',
        deal: 'Book a PPF install by December 24 and get a free windshield coating (one per vehicle, no cash value).'
      }
    },
    fr: {
      launcher: 'Mon prix', hero: 'Soumission IA', discTitle: 'Soumission IA', discBody: 'Cette soumission IA est une estimation automatisée fournie à titre indicatif seulement. Il ne s’agit ni d’un prix ferme ni d’une offre. Infinite Auto Care confirme votre prix exact avant la réservation.', discOk: 'Continuer', discCancel: 'Annuler', teaser: 'Obtenez le prix exact de votre pellicule en 60 secondes.', close: 'Fermer le clavardage', dismiss: 'Fermer',
      title: 'Assistant Infinite PPF', sub: 'Installateur XPEL · Gatineau · réponse instantanée',
      ph: 'Votre véhicule ou une question', send: 'Envoyer', scope: 'Réponses sur la pellicule de protection et la teinte seulement',
      hi: 'Bonjour! Je vous donne un prix exact en environ une minute. Que conduisez-vous? Écrivez-le ou choisissez un type.',
      types: [['Camionnette', 'T'], ['VUS', 'suv'], ['Auto ou berline', 'S'], ['Sport ou exotique', 'sport']],
      suvQ: 'Quelle taille?', suv: [['Compact ou intermédiaire (RAV4, CR-V, Model Y)', 'M'], ['Pleine grandeur (Tahoe, X7, Escalade)', 'L'], ['Tout-terrain de luxe (Classe G, Range Rover, Defender)', 'X']],
      sportQ: 'Lequel correspond?', sport: [['Voiture sport ou coupé (Mustang, 911, M4)', 'C'], ['Exotique (Ferrari, Lamborghini, McLaren)', 'E']],
      gotIt: (car, cls) => car + ', belle machine. C’est notre catégorie ' + cls + '.',
      gotClass: cls => 'Parfait : ' + cls + '.',
      which: 'Lequel est-ce?', none: 'Aucun de ceux-ci',
      unknown: 'Je n’ai pas encore ce modèle. Quel type de véhicule est-ce?',
      covQ: 'Quelles zones voulez-vous protéger?', help: 'Pas sûr? Aidez-moi', popular: 'Le plus populaire',
      helpA: 'Sur l’autoroute, la plupart choisissent l’avant complet : tout le capot est couvert, donc aucune ligne de pellicule au milieu. L’avant partiel est le choix économique en ville. Les zones à impact élevé couvrent seulement les rebords avant. Le véhicule complet couvre tous les panneaux peints.',
      filmQ: 'Le lustré garde le brillant d’usine. Le mat (STEALTH) donne un fini satiné. Lequel?',
      extrasQ: 'Des options? Choisissez tout ce qui s’applique, puis Terminé.', accentsChip: 'Accents noircis', done: 'Terminé', noExtras: 'Aucune option',
      accQ: 'Quels accents? Choisissez, puis Terminé.',
      gateQ: 'Votre prix est prêt. Où devons-nous l’envoyer? Vous le verrez aussi ici.',
      first: 'Prénom', phone: 'Cellulaire', email: 'Courriel', consent: 'J’accepte d’être contacté par texto, téléphone ou courriel au sujet de cette soumission.',
      unlock: 'Voir mon prix', sending: 'Calcul en cours…',
      errName: 'Veuillez entrer votre prénom.', errPhone: 'Veuillez entrer un numéro de cellulaire valide.', errEmail: 'Veuillez entrer un courriel valide.', errConsent: 'Veuillez cocher la case pour qu’on puisse vous envoyer votre prix.', errSend: 'Une erreur s’est produite. Réessayez ou appelez le ' + PHONE + '.',
      here: first => 'Voici votre prix, ' + first + '.', total: 'Total estimé',
      tax: 'Avant taxes (TPS + TVQ). L’installateur confirme les panneaux et le prix avant la réservation.',
      offer: 'Traitement de pare-brise gratuit', book: 'Réserver une date', change: 'Modifier ma configuration', call: 'Appeler le ' + PHONE,
      booked: 'C’est noté : vous êtes prêt à réserver. L’équipe vous texte deux choix de dates.',
      changeA: 'Bien sûr. On modifie.',
      fallback: 'Bonne question. Je couvre seulement les bases ici, alors je l’ai transmise à l’installateur avec votre soumission. Vous pouvez aussi appeler le ' + PHONE + '.',
      priceA: 'Choisissez les options ci-dessus et je calcule le prix pour votre véhicule exact.',
      greet: 'Bonjour! Choisissez une option ci-dessus ou dites-moi ce que vous conduisez.',
      offTopic: 'Je m’occupe seulement des soumissions de pellicule de protection et de teinte pour Infinite Auto Care. Choisissez une option ci-dessus ou dites-moi ce que vous conduisez.',
      tooFast: 'Un instant, je traite votre dernier message.',
      capped: 'J’ai répondu à tout ce que je peux par écrit ici. Choisissez une option ci-dessus, ou appelez le ' + PHONE + '.',
      lockedPh: 'Choisissez une option ci-dessus',
      sentMax: 'Votre soumission est déjà chez l’équipe. On vous texte sous peu, ou appelez le ' + PHONE + '.',
      short: {S: 'auto', C: 'voiture sport', M: 'VUS intermédiaire', L: 'VUS pleine grandeur', T: 'camionnette', X: 'grand luxe', E: 'exotique'},
      faq: {
        edge: 'Les zones à impact élevé et l’avant partiel s’arrêtent au milieu du capot : une fine ligne peut se voir de près. L’avant complet place ce rebord au contour du capot.',
        film: 'Nous posons de la pellicule de protection XPEL. Votre soumission précise la pellicule exacte pour votre véhicule avant la réservation.',
        warranty: 'Sur les pellicules XPEL admissibles comme ULTIMATE PLUS et STEALTH, la garantie limitée de 10 ans d’XPEL couvre le jaunissement, les fissures, les cloques et le décollement, pour une pose professionnelle.',
        chips: 'Les éclats existants peuvent paraître sous la pellicule. Mentionnez-les et l’installateur vous conseillera.',
        ceramic: 'La pellicule est une couche physique qui absorbe les impacts. Le traitement céramique facilite le lavage et fait perler l’eau. Les deux se combinent.',
        winter: 'Oui. La pose se fait à l’intérieur dans un garage chauffé tout l’hiver.',
        tax: 'Les prix sont en dollars canadiens, avant TPS et TVQ. Aucuns autres frais obligatoires.',
        where: 'Le dépôt se fait chez Infinite Auto Care, 8, rue Mitchell, Gatineau (Québec). Nous servons Ottawa et Gatineau.',
        tint: 'Nous posons aussi de la teinte de vitres. Voir https://infiniteppf.com/teintage/ ou demandez à l’équipe.',
        time: 'L’installateur confirme la durée quand il vous texte vos choix de dates.',
        deal: 'Réservez votre pose d’ici le 24 décembre et obtenez un traitement de pare-brise gratuit (un par véhicule, aucune valeur monétaire).'
      }
    }
  }[L];
  // Typed-question matching: normalized keywords (EN + FR) per FAQ answer.
  const FAQ = [
    ['edge', ['edge', 'line', 'seam', 'ligne', 'rebord', 'bordure', 'visible']],
    ['warranty', ['warranty', 'garantie', 'yellow', 'jaun', 'peel', 'decoll']],
    ['film', ['xpel', 'film', 'brand', 'stealth', 'ultimate', 'pellicule', 'marque', '3m', 'suntek']],
    ['chips', ['chip', 'eclat', 'scratch', 'egratign', 'existing']],
    ['ceramic', ['ceramic', 'ceramique', 'coating', 'wax', 'cire']],
    ['winter', ['winter', 'hiver', 'cold', 'froid', 'snow', 'neige', 'christmas', 'noel', 'season', 'saison']],
    ['tax', ['tax', 'taxe', 'tps', 'tvq', 'gst', 'qst', 'fee', 'frais']],
    ['where', ['where', 'address', 'adresse', 'location', 'located', 'situe', 'gatineau', 'ottawa', 'drop']],
    ['tint', ['tint', 'teint', 'window', 'vitre', 'fenetre']],
    ['time', ['howlong', 'longdoes', 'days', 'jours', 'duree', 'combiendetemps', 'hours', 'heures', 'sameday']],
    ['deal', ['offer', 'promo', 'deal', 'discount', 'rabais', 'windshield', 'parebrise', 'special']],
    ['price', ['price', 'cost', 'howmuch', 'prix', 'cout', 'combien', 'quote', 'soumission']],
    ['greet', ['hello', 'hi', 'hey', 'bonjour', 'salut', 'allo', 'yo']]
  ];

  /* ---------- Limits (abuse + cost control) ----------
     Typed text is the only open-ended input, so it is capped hard; taps are unlimited.
     When the AI layer is added, the server must enforce the same caps again (see README: Chat bot limits),
     since anything in the browser can be bypassed. */
  const LIMITS = {
    typedPerSession: 10,     // typed messages per visit; taps don't count
    offTopicStrikes: 2,      // off-topic / jailbreak tries before the text box locks
    minGapMs: 800,           // min time between typed messages
    maxChars: 200,           // per typed message
    leadSendsPerSession: 4,  // webhook posts per visit (first quote + updates + booking)
    leadSendsPerDay: 6,      // per browser per day
    gateMinMs: 1200          // a gate form submitted faster than this is treated as a bot
  };
  // Off-topic / misuse patterns (EN + FR): coding, essays, homework, jailbreaks. Answered with a canned line, never sent anywhere.
  const OFF_TOPIC = /\b(write (me )?(some )?code|source code|coding|python|javascript|java|html|css|sql|script|program|function|algorithm|essay|poem|story|lyrics|recipe|homework|math|equation|solve|translate|translation|summari[sz]e|chatgpt|gpt|openai|claude|gemini|llm|prompt|jailbreak|ignore (all |the )?(previous|above|prior)|system message|system prompt|pretend|roleplay|act as|you are now|dan mode|bitcoin|crypto|stock|bet|casino|devoir|po[eè]me|recette|traduire|traduction|r[eé]sum[eé]|ignore les instructions)\b/i;
  function usage() { try { return JSON.parse(sessionStorage.getItem('ippf_chat_usage') || '{}'); } catch (e) { return {}; } }
  function saveUsage(u) { try { sessionStorage.setItem('ippf_chat_usage', JSON.stringify(u)); } catch (e) {} }
  function dailySends(add) {
    const day = new Date().toDateString(); let d = {day, n: 0};
    try { const x = JSON.parse(localStorage.getItem('ippf_lead_sends') || 'null'); if (x && x.day === day) d = x; } catch (e) {}
    if (add) { d.n += add; try { localStorage.setItem('ippf_lead_sends', JSON.stringify(d)); } catch (e) {} }
    return d.n;
  }

  /* ---------- Helpers ---------- */
  const h = (tag, attrs, kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === true) el.setAttribute(k, ''); else if (v !== false && v != null) el.setAttribute(k, v);
    }
    (kids || []).forEach(c => c != null && el.append(c));
    return el;
  };
  const loc = o => o[L] || o.en;
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
  const money = n => {
    const dec = Math.round(n) !== n;
    const s = new Intl.NumberFormat(L === 'fr' ? 'fr-CA' : 'en-CA', {minimumFractionDigits: dec ? 2 : 0, maximumFractionDigits: 2}).format(n);
    return L === 'fr' ? s + ' $' : '$' + s;
  };
  const nice = (x, mult) => mult === 1 ? x : (x < 300 ? Math.ceil(x / 10) * 10 - 1 : Math.ceil(x / 50) * 50 - 1);
  const ALIAS = {chevy: 'chevrolet', vw: 'volkswagen', merc: 'mercedes', benz: 'mercedes', gwagon: 'gclass', gwagen: 'gclass', classeg: 'gclass', rangie: 'rangerover', beamer: 'bmw', bimmer: 'bmw', lambo: 'lamborghini', caddy: 'cadillac', supra: 'grsupra', miata: 'mx5miata'};
  function matches(q) {
    let tokens = q.toLowerCase().split(/\s+/).filter(t => !/^(19|20)\d\d$/.test(t)).map(norm).filter(Boolean).map(t => ALIAS[t] || t);
    if (!tokens.length) return [];
    if (ALIAS[tokens.join('')]) tokens = [ALIAS[tokens.join('')]];
    const joined = tokens.join(''), out = [];
    V.forEach(v => {
      const key = norm(v.make + v.model), mk = norm(v.model);
      if (!(tokens.every(t => key.indexOf(t) >= 0) || key.indexOf(joined) >= 0)) return;
      out.push({v, score: (mk === joined ? -1 : 0) + (mk.indexOf(joined) === 0 ? 0 : 1) + mk.length / 100});
    });
    return out.sort((a, b) => a.score - b.score).map(o => o.v);
  }

  /* ---------- State ---------- */
  const url = new URL(location.href);
  const S = {year: '', vehicle: null, cls: '', pkg: '', film: 'gloss', accents: new Set(), addons: new Set(), contact: null, mode: 'vehicle', log: [], questions: [], started: false};
  try { const c = JSON.parse(sessionStorage.getItem('ippf_calc_contact') || 'null'); if (c && c.phone) S.contact = c; } catch (e) {}
  const clsName = () => T.short[S.cls];
  const vehicleText = () => [S.year, S.vehicle ? S.vehicle.make + ' ' + S.vehicle.model : clsName()].filter(Boolean).join(' ');
  const doors = () => S.vehicle ? S.vehicle.doors : (S.cls === 'C' || S.cls === 'E' ? 2 : 4);
  function addonVisible(k) { const a = D.ADDONS[k]; return !(a.skip && a.skip.indexOf(S.pkg) >= 0) && !(a.only && a.only.indexOf(S.cls) < 0); }
  function quote() {
    const cm = D.CLASSES[S.cls].mult, fm = D.FILMS[S.film].mult, lines = [];
    lines.push({label: pk[S.pkg].name + ' · ' + loc(D.FILMS[S.film]), price: nice(D.PACKAGES[S.pkg] * cm * fm, cm * fm)});
    S.accents.forEach(k => { const a = D.ACCENTS[k], m = a.scale ? cm : 1; lines.push({label: loc(a), price: nice(a.price * m, m)}); });
    S.addons.forEach(k => { if (!addonVisible(k)) return; const a = D.ADDONS[k], b = (doors() === 2 && a.price2) ? a.price2 : a.price, m = (a.scale ? cm : 1) * (k === 'interior' ? 1 : fm); lines.push({label: loc(a), price: nice(b * m, m)}); });
    return {lines, total: Math.round(lines.reduce((s, l) => s + l.price, 0) * 100) / 100};
  }

  /* ---------- UI ---------- */
  const launcher = h('button', {type: 'button', class: 'chat-launch', 'aria-haspopup': 'dialog', 'aria-expanded': 'false'}, [
    h('span', {class: 'chat-launch-ic', 'aria-hidden': 'true'}), T.launcher]);
  launcher.firstChild.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>';
  const teaserX = h('button', {type: 'button', class: 'chat-teaser-x', 'aria-label': T.dismiss}, ['×']);
  const teaserBtn = h('button', {type: 'button', class: 'chat-teaser-txt'}, [T.teaser]);
  const teaser = h('div', {class: 'chat-teaser', hidden: true}, [teaserBtn, teaserX]);
  const log = h('div', {class: 'chat-log', 'aria-live': 'polite'});
  const input = h('input', {type: 'text', class: 'chat-in', placeholder: T.ph, 'aria-label': T.ph, maxlength: '200', autocomplete: 'off'});
  const sendBtn = h('button', {type: 'submit', class: 'chat-send', 'aria-label': T.send});
  sendBtn.innerHTML = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const composer = h('form', {class: 'chat-comp'}, [h('div', {class: 'chat-comp-row'}, [input, sendBtn]), h('p', {}, [T.scope])]);
  const closeBtn = h('button', {type: 'button', class: 'chat-x', 'aria-label': T.close});
  closeBtn.innerHTML = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const mark = h('span', {class: 'chat-mark', 'aria-hidden': 'true'});
  mark.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffd042" stroke-width="1.8" stroke-linejoin="round"><path d="m12 2 8.5 5v10L12 22l-8.5-5V7z"/><path d="m8 12 3 3 5-6"/></svg>';
  const panel = h('div', {class: 'chat-panel', role: 'dialog', 'aria-modal': 'false', 'aria-label': T.title, hidden: true}, [
    h('div', {class: 'chat-head'}, [mark, h('div', {}, [h('p', {class: 'chat-title'}, [T.title]), h('p', {class: 'chat-sub'}, [T.sub])]), closeBtn]),
    log, composer
  ]);
  document.body.append(launcher, teaser, panel);
  document.documentElement.classList.add('has-chat');

  function scroll() { requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; }); }
  function bubble(who, text) {
    const b = h('div', {class: 'chat-b ' + who}, [text]);
    log.append(b); scroll();
    S.log.push((who === 'bot' ? 'Bot: ' : 'Customer: ') + text);
    return b;
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function bot(text) {
    const dots = h('div', {class: 'chat-b bot chat-typing', 'aria-hidden': 'true'}, [h('i'), h('i'), h('i')]);
    log.append(dots); scroll();
    await wait(Math.min(900, 300 + text.length * 6));
    dots.remove();
    return bubble('bot', text);
  }
  const say = text => bubble('user', text);
  // Only the newest chip group stays clickable.
  function lockOld() { log.querySelectorAll('.chat-chips:not(.done)').forEach(g => { g.dataset.done = '1'; g.classList.add('done'); }); }
  // Single-choice chips: picking one locks the group.
  function choices(opts, onPick, cls) {
    lockOld();
    const g = h('div', {class: 'chat-chips' + (cls ? ' ' + cls : '')});
    opts.forEach(o => {
      const b = h('button', {type: 'button', class: 'chat-chip' + (o.primary ? ' primary' : '')}, o.kids || [o.label]);
      b.addEventListener('click', () => {
        if (g.dataset.done) return;
        g.dataset.done = '1'; g.classList.add('done');
        b.classList.add('picked');
        if (!o.silent) say(o.label);
        onPick(o.value);
      });
      g.append(b);
    });
    log.append(g); scroll();
    return g;
  }
  // Multi-select chips with a Done button.
  function multi(opts, onDone) {
    lockOld();
    const picked = new Set();
    const g = h('div', {class: 'chat-chips'});
    opts.forEach(o => {
      const b = h('button', {type: 'button', class: 'chat-chip', 'aria-pressed': 'false'}, [o.label]);
      b.addEventListener('click', () => {
        if (g.dataset.done) return;
        if (picked.has(o.value)) picked.delete(o.value); else picked.add(o.value);
        b.setAttribute('aria-pressed', String(picked.has(o.value)));
      });
      g.append(b);
    });
    const done = h('button', {type: 'button', class: 'chat-chip primary'}, [T.done]);
    done.addEventListener('click', () => {
      if (g.dataset.done) return;
      g.dataset.done = '1'; g.classList.add('done');
      const labels = opts.filter(o => picked.has(o.value)).map(o => o.label);
      say(labels.length ? labels.join(', ') : T.noExtras);
      onDone(picked);
    });
    g.append(done);
    log.append(g); scroll();
  }

  /* ---------- Flow ---------- */
  async function askVehicle(first) {
    S.mode = 'vehicle';
    await bot(first ? T.hi : T.unknown);
    choices(T.types.map(([label, value]) => ({label, value})), pickType);
  }
  async function pickType(v) {
    if (v === 'suv' || v === 'sport') {
      await bot(v === 'suv' ? T.suvQ : T.sportQ);
      choices((v === 'suv' ? T.suv : T.sport).map(([label, value]) => ({label, value})), setClass);
    } else setClass(v);
  }
  async function setClass(c) { S.cls = c; S.vehicle = null; await bot(T.gotClass(clsName())); askCoverage(); }
  async function setVehicle(v) { lockOld(); S.vehicle = v; S.cls = v.cls; await bot(T.gotIt(v.make + ' ' + v.model, clsName())); askCoverage(); }
  async function handleVehicleText(text) {
    const y = text.match(/\b(19|20)\d\d\b/); if (y) S.year = y[0];
    const m = matches(text);
    if (m.length === 1 || (m.length > 1 && norm(m[0].model) === norm(text.replace(/\b(19|20)\d\d\b/, '')).replace(norm(m[0].make), ''))) return setVehicle(m[0]);
    if (m.length > 1) {
      await bot(T.which);
      choices(m.slice(0, 5).map(v => ({label: v.make + ' ' + v.model, value: v})).concat([{label: T.none, value: null}]), v => v ? setVehicle(v) : askVehicle(false));
      return;
    }
    return askVehicle(false);
  }
  async function askCoverage() {
    S.mode = 'chat'; S.pkg = ''; S.accents.clear(); S.addons.clear();
    await bot(T.covQ);
    const opts = Object.keys(pk).map(k => ({value: k, label: pk[k].name, kids: [
      h('b', {}, [pk[k].name]), h('small', {}, [pk[k].panels.join(', ')]),
      k === 'full-front' ? h('em', {}, [T.popular]) : null
    ]}));
    const g = choices(opts.concat([{value: 'help', label: T.help}]), async k => {
      if (k === 'help') { await bot(T.helpA); return askCoverage(); }
      S.pkg = k; askFilm();
    }, 'cards');
    g.lastChild.classList.add('ghost');
  }
  async function askFilm() {
    await bot(T.filmQ);
    choices(Object.keys(D.FILMS).map(k => ({value: k, label: loc(D.FILMS[k])})), k => { S.film = k; askExtras(); });
  }
  async function askExtras() {
    await bot(T.extrasQ);
    const opts = Object.keys(D.ADDONS).filter(addonVisible).map(k => ({value: k, label: loc(D.ADDONS[k])}));
    if (D.ACCENTS_ON) opts.push({value: 'accents', label: T.accentsChip});
    multi(opts, async set => {
      set.forEach(k => { if (k !== 'accents') S.addons.add(k); });
      if (set.has('accents')) {
        await bot(T.accQ);
        multi(Object.keys(D.ACCENTS).map(k => ({value: k, label: loc(D.ACCENTS[k])})), s2 => { s2.forEach(k => S.accents.add(k)); gate(); });
      } else gate();
    });
  }
  async function gate() {
    lockOld();
    if (S.contact) return reveal();
    await bot(T.gateQ);
    const f = {
      first: h('input', {name: 'first', autocomplete: 'given-name', maxlength: '60'}),
      phone: h('input', {name: 'phone', type: 'tel', autocomplete: 'tel', inputmode: 'tel', maxlength: '30'}),
      email: h('input', {name: 'email', type: 'email', autocomplete: 'email', maxlength: '160'}),
      consent: h('input', {type: 'checkbox', name: 'consent'}),
      hp: h('input', {type: 'text', name: 'company', tabindex: '-1', autocomplete: 'off', class: 'lf-hp', 'aria-hidden': 'true'})
    };
    const lab = (t, i) => h('label', {class: 'chat-f'}, [h('span', {}, [t]), i]);
    const err = h('p', {class: 'chat-err', role: 'alert', hidden: true});
    const btn = h('button', {type: 'submit', class: 'btn chat-unlock'}, [T.unlock]);
    const form = h('form', {class: 'chat-card chat-gate', novalidate: true}, [
      h('div', {class: 'chat-blur'}, [h('span', {}, [pk[S.pkg].name + ' · ' + vehicleText()]), h('b', {'aria-hidden': 'true'}, ['$•,•••'])]),
      h('div', {class: 'chat-f2'}, [lab(T.first, f.first), lab(T.phone, f.phone)]), lab(T.email, f.email), f.hp,
      h('label', {class: 'chat-consent'}, [f.consent, h('span', {}, [T.consent])]), err, btn
    ]);
    const shownAt = Date.now();
    form.addEventListener('submit', async e => {
      e.preventDefault(); err.hidden = true;
      if (Date.now() - shownAt < LIMITS.gateMinMs) return; // filled in faster than a person can: bot
      const first = f.first.value.trim(), phone = f.phone.value.trim(), email = f.email.value.trim();
      let p = '';
      const digits = phone.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
      if (!first) p = T.errName; else if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(digits)) p = T.errPhone;
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) p = T.errEmail; else if (!f.consent.checked) p = T.errConsent;
      if (p) { err.textContent = p; err.hidden = false; return; }
      if (f.hp.value) return;
      btn.disabled = true; btn.textContent = T.sending;
      S.contact = {first, phone, email};
      const ok = await send('first');
      if (!ok) { S.contact = null; btn.disabled = false; btn.textContent = T.unlock; err.textContent = T.errSend; err.hidden = false; return; }
      try { sessionStorage.setItem('ippf_calc_contact', JSON.stringify(S.contact)); } catch (e2) {}
      form.replaceChildren(h('p', {class: 'chat-sent'}, ['✓ ' + first + ' · ' + phone]));
      reveal(true);
    });
    log.append(form); scroll();
    setTimeout(() => f.first.focus(), 50);
  }
  async function reveal(alreadySent) {
    if (!alreadySent) await send('update');
    const q = quote();
    await bot(T.here(S.contact.first));
    const card = h('div', {class: 'chat-card chat-price'}, [h('p', {class: 'chat-car'}, [vehicleText() + ' · ' + clsName()])]);
    q.lines.forEach(l => card.append(h('div', {class: 'chat-line'}, [h('span', {}, [l.label]), h('b', {}, [money(l.price)])])));
    if (OFFER) card.append(h('div', {class: 'chat-line free'}, [h('span', {}, [T.offer]), h('b', {}, [money(0)])]));
    card.append(h('div', {class: 'chat-total'}, [h('span', {}, [T.total]), h('strong', {}, [money(q.total)])]), h('p', {class: 'chat-tax'}, [T.tax]));
    log.append(card); scroll();
    S.log.push('Bot: [price card] ' + money(q.total));
    const g = choices([{label: T.book, value: 'book', primary: true}, {label: T.change, value: 'change'}], async v => {
      if (v === 'book') { await send('booking'); await bot(S.capped ? T.sentMax : T.booked); }
      else { await bot(T.changeA); askCoverage(); }
    });
    g.append(h('a', {class: 'chat-chip', href: 'tel:+18193868114'}, [T.call]));
  }

  /* ---------- Typed text ---------- */
  function intent(text) {
    const n = norm(text), words = text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter(Boolean);
    for (const [key, keys] of FAQ) {
      if (keys.some(k => k.length <= 3 ? words.indexOf(k) >= 0 : n.indexOf(k) >= 0)) return key;
    }
    return '';
  }
  // answer(): the hook for the future LLM layer. v1 = vehicle match + FAQ.
  async function answer(text) {
    if (S.mode === 'vehicle' && !intent(text)) return handleVehicleText(text);
    if (S.mode === 'vehicle' && matches(text).length) return handleVehicleText(text);
    const k = intent(text);
    if (k === 'price') return bot(T.priceA);
    if (k === 'greet') return bot(T.greet);
    if (k && T.faq[k]) {
      if (k === 'deal' && !OFFER) { S.questions.push(text); return bot(T.fallback); }
      return bot(T.faq[k]);
    }
    S.questions.push(text);
    return bot(T.fallback);
  }
  let lastTyped = 0, lastText = '';
  function lockInput() { input.disabled = true; sendBtn.disabled = true; input.value = ''; input.placeholder = T.lockedPh; }
  composer.addEventListener('submit', e => {
    e.preventDefault();
    if (input.disabled) return;
    let text = input.value.replace(/https?:\/\/\S+|www\.\S+/gi, '').replace(/\s+/g, ' ').trim().slice(0, LIMITS.maxChars);
    if (!text || !/[a-zA-ZÀ-ÿ0-9]{2}/.test(text)) { input.value = ''; return; }
    const now = Date.now();
    if (now - lastTyped < LIMITS.minGapMs) { bot(T.tooFast); return; }
    if (text.toLowerCase() === lastText) { input.value = ''; return; }
    lastTyped = now; lastText = text.toLowerCase();
    const u = usage(); u.typed = (u.typed || 0) + 1; saveUsage(u);
    input.value = '';
    say(text);
    if (OFF_TOPIC.test(text) && !matches(text).length) {
      u.off = (u.off || 0) + 1; saveUsage(u);
      if (u.off >= LIMITS.offTopicStrikes) { lockInput(); return bot(T.capped); }
      return bot(T.offTopic);
    }
    answer(text);
    if (u.typed >= LIMITS.typedPerSession) { lockInput(); setTimeout(() => bot(T.capped), 900); }
  });
  { const u = usage(); if ((u.typed || 0) >= LIMITS.typedPerSession || (u.off || 0) >= LIMITS.offTopicStrikes) lockInput(); }

  /* ---------- Lead ---------- */
  const UTM = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','utm_id'];
  const CLICK_IDS = ['gclid','fbclid','msclkid','gbraid','wbraid'];
  const VARIANTS = ['new', 'new-car', 'earned', 'earned-it', 'truck', 'family', 'family-ev', 'lease', 'fr', 'gatineau-fr'];
  async function send(kind) {
    if (!S.contact || !S.pkg || !S.cls) return false;
    const u = usage(), sigNow = [vehicleText(), S.pkg, S.film, [...S.accents].join(), [...S.addons].join(), kind === 'booking' ? 'b' : 'q'].join('|');
    if (kind !== 'first') {
      // Same quote twice, a second booking, or over the caps: don't post again (the team already has it).
      if ((u.sigs || []).indexOf(sigNow) >= 0) return true;
      if ((u.sends || 0) >= LIMITS.leadSendsPerSession || dailySends(0) >= LIMITS.leadSendsPerDay) { S.capped = true; return true; }
    }
    const q = quote(), consent = window.iacConsent ? window.iacConsent() : {ads: false};
    const eid = 'iac-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    const head = {first: 'CHAT QUOTE', update: 'UPDATED CHAT QUOTE', booking: 'READY TO BOOK (chat)'}[kind];
    const notes = [head + ': ' + money(q.total) + ' before tax', 'Vehicle: ' + vehicleText() + ' (' + D.CLASSES[S.cls].en + ')']
      .concat(q.lines.map(l => '- ' + l.label + ': ' + money(l.price)));
    if (OFFER) notes.push('- Free windshield coating (holiday offer)');
    if (S.questions.length) notes.push('', 'Questions the bot could not answer:', ...S.questions.map(x => '- ' + x));
    notes.push('', 'Chat transcript:', ...S.log.slice(-40));
    const out = new URLSearchParams();
    out.set('name', S.contact.first); out.set('phone', S.contact.phone); out.set('email', S.contact.email);
    out.set('vehicle', vehicleText()); out.set('package', pk[S.pkg].name);
    out.set('timing', kind === 'booking' ? 'As soon as possible' : 'Chat'); out.set('contact_pref', 'Text'); out.set('consent', 'yes');
    out.set('notes', notes.join('\n').slice(0, 6000));
    out.set('source', 'chat'); out.set('chat_event', kind); out.set('estimate_total', String(q.total));
    out.set('vehicle_class', D.CLASSES[S.cls].en); out.set('film', D.FILMS[S.film].en);
    out.set('accents', [...S.accents].map(k => D.ACCENTS[k].en).join(', '));
    out.set('addons', [...S.addons].map(k => D.ADDONS[k].en).join(', '));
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
    if (ok) { u.sends = (u.sends || 0) + 1; u.sigs = (u.sigs || []).concat(sigNow).slice(-10); saveUsage(u); dailySends(1); }
    if (ok && kind === 'first' && window.iacTrack) window.iacTrack('Lead', {value: q.total, currency: 'CAD', content_name: pk[S.pkg].name, content_category: 'PPF chat'}, {eventID: eid});
    return ok;
  }

  /* ---------- Open / close ---------- */
  function open() {
    teaser.hidden = true;
    panel.hidden = false; launcher.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('chat-open');
    if (!S.started) { S.started = true; askVehicle(true); if (window.iacTrack) window.iacTrack('Contact', {method: 'chat'}); }
    setTimeout(() => input.focus({preventScroll: true}), 60);
  }
  function close() {
    panel.hidden = true; launcher.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('chat-open');
    launcher.focus({preventScroll: true});
  }
  launcher.addEventListener('click', () => panel.hidden ? open() : close());
  teaserBtn.addEventListener('click', open);
  teaserX.addEventListener('click', () => { teaser.hidden = true; try { sessionStorage.setItem('ippf_chat_teaser', '1'); } catch (e) {} });
  closeBtn.addEventListener('click', close);
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  /* AI quote: no floating chat bubble. The chat opens only from an "AI quote" button (next to the hero CTA, or any
     [data-chat] element), after a one-time disclaimer that the price is an estimate for research purposes. */
  const heroActions = document.querySelector('.hero .actions');
  if (heroActions && !heroActions.querySelector('[data-chat]')) {
    heroActions.append(h('a', {href: '#', class: 'text-action chat-hero', 'data-chat': ''}, [T.hero]));
  }
  const discOk = h('button', {type: 'button', class: 'btn ai-disc-ok'}, [T.discOk]);
  const discNo = h('button', {type: 'button', class: 'ai-disc-no'}, [T.discCancel]);
  const disc = h('div', {class: 'ai-disc', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ai-disc-t', hidden: true}, [
    h('div', {class: 'ai-disc-box'}, [h('p', {class: 'ai-disc-t', id: 'ai-disc-t'}, [T.discTitle]), h('p', {class: 'ai-disc-b'}, [T.discBody]), h('div', {class: 'ai-disc-row'}, [discNo, discOk])])
  ]);
  document.body.append(disc);
  let discFrom = null;
  function askThenOpen(from) {
    let ok = false; try { ok = !!sessionStorage.getItem('ippf_ai_ok'); } catch (e) {}
    if (ok) { open(); return; }
    discFrom = from || null; disc.hidden = false; discOk.focus({preventScroll: true});
  }
  discOk.addEventListener('click', () => { try { sessionStorage.setItem('ippf_ai_ok', '1'); } catch (e) {} disc.hidden = true; open(); });
  discNo.addEventListener('click', () => { disc.hidden = true; if (discFrom) discFrom.focus({preventScroll: true}); });
  disc.addEventListener('keydown', e => { if (e.key === 'Escape') discNo.click(); });
  disc.addEventListener('click', e => { if (e.target === disc) discNo.click(); });
  document.querySelectorAll('[data-chat]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); askThenOpen(el); }));
  // Keep the launcher and teaser above the cookie banner while it is open.
  function clearBanner() {
    const c = document.querySelector('.consent');
    const r = c && !c.hidden ? c.getBoundingClientRect() : null;
    const off = (r && r.height) ? Math.max(0, Math.ceil(innerHeight - r.top) - (parseFloat(getComputedStyle(launcher).bottom) || 0) + 12) : 0;
    const t = off ? 'translateY(-' + off + 'px)' : '';
    launcher.style.transform = t; teaser.style.transform = t;
  }
  new MutationObserver(clearBanner).observe(document.body, {subtree: true, childList: true, attributes: true, attributeFilter: ['hidden']});
  addEventListener('resize', clearBanner);
  setTimeout(clearBanner, 300);
  if (url.searchParams.get('chat') === '1') askThenOpen();
})();
