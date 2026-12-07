/* =====================================================================
   infiniteppf.com: SINGLE SOURCE OF TRUTH for settings and JS strings.
   Loaded by every page, EN and FR (FR pages load ../config.js).
   Edit settings here once; app.js and consent.js read from this file.
   ===================================================================== */
window.IAC = {

  /* ---------- SETTINGS: edit these ---------- */

  // HOLIDAY PROMO (Dec 7–24 2026). Arsh's call (Dec 7): book a PPF install by Dec 24, get a free windshield
  // coating; install by Jan 31 2027. Funded by The Fine Details (Arsh), not by a PPF discount.
  // Everything below switches itself OFF at OFFER_EXPIRES / HOLIDAY_EXPIRES (Toronto time), no deploy needed.
  OFFER_EXPIRES: '2026-12-25T00:00:00-05:00',   // offer stops showing after Dec 24
  HOLIDAY_EXPIRES: '2026-12-26T00:00:00-05:00', // Christmas styling stops after Dec 25
  OFFER_ACTIVE: true,
  OFFER_END: { en: 'December 24, 2026', fr: '24 décembre 2026' },
  OFFER_INSTALL_BY: { en: 'January 31, 2027', fr: '31 janvier 2027' },
  HOLIDAY: {
    en: {
      ribbon: 'Holiday offer: book your PPF by Dec 24 and get a free windshield coating.',
      ribbonTint: 'Holiday season: book now, installed indoors in our heated bay all winter.',
      ribbonShort: 'Free windshield coating · book by Dec 24', ribbonTintShort: 'Installed indoors all winter',
      cta: 'Claim it', ctaTint: 'Get my quote',
      eyebrow: 'Holiday 2026 · XPEL paint protection film',
      h1: ['Wrapped for', 'Christmas.']
    },
    fr: {
      ribbon: 'Offre des fêtes : réservez votre pose d’ici le 24 déc. et obtenez un traitement de pare-brise gratuit.',
      ribbonTint: 'Temps des fêtes : réservez maintenant, posé à l’intérieur dans notre garage chauffé tout l’hiver.',
      ribbonShort: 'Pare-brise gratuit · d’ici le 24 déc.', ribbonTintShort: 'Posé à l’intérieur tout l’hiver',
      cta: 'J’en profite', ctaTint: 'Ma soumission',
      eyebrow: 'Fêtes 2026 · Pellicule de protection XPEL',
      h1: ['Emballée pour', 'les fêtes.']
    }
  },

  // XPEL film per package. CONFIRM WITH RISHI.
  // While FILM_CONFIRMED is false the page says "XPEL paint protection film, exact film confirmed in your quote"
  // and never names a film line. Set it to true (after fixing any value below) to show the names everywhere.
  FILM_CONFIRMED: false,
  FILM: {
    'high-impact': 'XPEL ULTIMATE PLUS',    // CONFIRM WITH RISHI
    'partial-front': 'XPEL ULTIMATE PLUS',  // CONFIRM WITH RISHI
    'full-front': 'XPEL ULTIMATE PLUS',     // CONFIRM WITH RISHI
    'full-vehicle': 'XPEL ULTIMATE PLUS'    // CONFIRM WITH RISHI
  },

  // Meta Pixel ID. CONFIRM WITH ARSH (Events Manager, ad account 118843048227221).
  // While '' nothing loads and no consent banner shows. Preview the banner with ?consent_preview=1.
  PIXEL_ID: '1761102126026675',

  // Google Ads (account 394-593-2978, the one running the IPPF campaigns). Loads only after the visitor accepts
  // advertising cookies, same as the Meta Pixel. GOOGLE_ADS_CALL_SEND_TO = conversion action fired on every tap of a
  // phone link ("Website Phone No. Clicks (1)", Contacts category). '' turns Google off.
  GOOGLE_ADS_ID: 'AW-398310066',
  GOOGLE_ADS_CALL_SEND_TO: 'AW-398310066/b-ycCNGAk6IcELL19r0B',

  // Response-time promise for the quote and thanks pages. CONFIRM WITH RISHI.
  // Only fill in once the GHL auto-text is live. '' = no time promise shown.
  RESPONSE_TIME: { en: '', fr: '' },        // e.g. { en: 'within 2 business hours', fr: 'd’ici 2 heures ouvrables' }

  // Website leads. Our own form (app.js) posts every quote request here: Zapier "IPPF Website Lead Copy to Arsh"
  // -> instant email to arsh@thefinedetails.ca + confirmation email to the lead. Leads are owned by The Fine Details;
  // they do NOT go to Rishi's GHL/CRM. Add ?leadtest=1 to a quote URL to tag a test lead.
  LEAD_HOOK: 'https://hooks.zapier.com/hooks/catch/27333799/CpudEDBJLyhSskWTf/',

  /* ---------- Per-language paths ---------- */
  PATHS: {
    en: { quote: '/quote.html', index: '/', assets: '/assets/', ghl: {} },
    // CONFIRM WITH RISHI: a French GHL form; the iframe sends lang=fr (needs a hidden "lang" field).
    fr: { quote: '/fr/soumission.html', index: '/fr/', assets: '/assets/', ghl: { lang: 'fr' } }
  },
  PRIVACY_URL: 'https://infiniteppf.com/privacy.html', // FR pages override below
  PRIVACY_URL_FR: 'https://infiniteppf.com/fr/confidentialite.html',

  /* ---------- Strings rendered by JS (EN + FR) ---------- */
  STRINGS: {
    en: {
      offerShort: 'with a booked PPF install. One per vehicle, no cash value.',
      offerShortDated: 'with a booked PPF install. Ends {date}. One per vehicle, no cash value.',
      termsBase: 'One (1) free windshield coating per vehicle when you book and complete a paid paint protection film (PPF) installation at Infinite Auto Care, 8 rue Mitchell, Gatineau QC J8P 2A5. Claim it by requesting your quote on this site (it is added to your request automatically) or by mentioning it when you book.',
      termsDated: 'Valid for PPF installations booked by {date}{installBy}.',
      termsInstallBy: ' and completed by {date}',
      termsEnd: 'Applied during your PPF appointment, on the same vehicle. No cash value; not exchangeable, transferable or refundable, and no credit is given if it is not used. Our PPF prices are the same with or without this offer: its cost is not built into your price. Offered by Infinite Auto Care.',
      filmGeneric: 'XPEL paint protection film — exact film confirmed in your quote',
      filmNamed: 'Film: {film}',
      faqFilmGeneric: 'We install XPEL paint protection film. Your quote names the exact XPEL film for your vehicle and package before you book.',
      faqFilmNamed: 'Our packages use {film} paint protection film. Your quote confirms the exact film for your vehicle before you book.',
      fromPrice: 'From {price} CAD · sedans, before tax',
      statusLine: '{name}, from {price} CAD. {panels}',
      altProtected: '{name} protected areas shown in blue',
      noPackage: 'Not chosen yet. We can help you pick.',
      comparePackages: 'Compare packages',
      next: 'We text you your price and two drop-off options.',
      nextTimed: 'We text you your price and two drop-off options {time}.',
      nextThanks: 'We’ll text you your price and drop-off options.',
      nextThanksTimed: 'We’ll text you your price and drop-off options {time}.',
      photos: {
        studio: ['Sports cars outside Infinite Auto Care', 'Infinite Auto Care · Gatineau, Québec'],
        audi: ['Audi RS Q8 in the installation bay', 'Audi RS Q8 · Paint protection film and window tint'],
        corvette: ['Yellow Corvette outside the shop', 'Corvette · Paint protection film and window tint']
      },
      form: {
        name: 'Full name', phone: 'Mobile number', email: 'Email', emailHint: 'Optional. We send your quote here too.',
        vehicle: 'Vehicle', vehiclePh: 'Year, make and model (e.g. 2024 Ford F-150)',
        pkg: 'Package', pkgUnsure: 'Not sure yet, help me pick',
        timing: 'When do you want it done?', timingOpts: ['As soon as possible', 'Within a month', 'In 1 to 3 months', 'Just want a price'],
        pref: 'Best way to reach you', prefOpts: ['Text', 'Call', 'Email'],
        notes: 'Anything else?', notesPh: 'Optional: new car, existing chips, questions…',
        consent: 'I agree to be contacted by text, phone or email about this quote.',
        submit: 'Get my price', sending: 'Sending…',
        fine: 'No obligation. Your price is confirmed before you book.',
        errName: 'Please enter your name.', errPhone: 'Please enter a valid mobile number.', errEmail: 'Please check your email address.',
        errVehicle: 'Please enter your vehicle.', errConsent: 'Please check the box so we can send your price.',
        errSend: 'Something went wrong. Please try again or call 819-386-8114.'
      },
      iframeTitle: 'Infinite Auto Care PPF quote request',
      // Consent banner: QUINN pack §3A (EN)
      consent: {
        label: 'Cookie consent',
        title: 'Cookies and ad measurement.',
        short: 'With your permission, we use Meta and Google ad tags to measure our ads. They stay off unless you accept.',
        more: 'Details',
        message: 'We use necessary cookies to run this site and the quote form. With your permission, we also use the Meta Pixel (Meta Platforms) and the Google Ads tag (Google) to measure and improve our ads, for example to count quote requests and taps on our phone number. These tags can identify your device and be used for advertising profiling, and Meta and Google may process this data outside Quebec. They stay off unless you turn it on. You can change your choice at any time with “Cookie settings” at the bottom of every page.',
        privacy: 'Privacy policy',
        refuse: 'Refuse',
        accept: 'Accept',
        settings: 'Settings',
        necessary: 'Necessary (always on): site operation, security, the quote form, remembering your cookie choice.',
        ads: 'Advertising measurement: Meta Pixel and Google Ads',
        map: 'Map: Google Maps (loads only when you click the map)',
        save: 'Save my choices',
        mapButton: 'Show map',
        mapNote: 'Loads Google Maps, which may set cookies.'
      }
    },
    fr: {
      offerShort: 'avec une pose de pellicule protectrice réservée. Un par véhicule, aucune valeur monétaire.',
      offerShortDated: 'avec une pose de pellicule protectrice réservée. Jusqu’au {date}. Un par véhicule, aucune valeur monétaire.',
      termsBase: 'Un (1) traitement de pare-brise gratuit par véhicule à la réservation et à la pose payée d’une pellicule de protection de peinture chez Infinite Auto Care, 8, rue Mitchell, Gatineau (Québec) J8P 2A5. Pour en profiter, demandez votre soumission sur ce site (l’offre est ajoutée automatiquement à votre demande) ou mentionnez-la au moment de réserver.',
      termsDated: 'Valide pour les poses réservées au plus tard le {date}{installBy}.',
      termsInstallBy: ' et effectuées au plus tard le {date}',
      termsEnd: 'Appliqué lors de votre rendez-vous de pose, sur le même véhicule. Aucune valeur monétaire; ne peut être échangé, transféré ni remboursé, et aucun crédit n’est accordé s’il n’est pas utilisé. Nos prix de pose sont les mêmes avec ou sans cette offre : son coût n’est pas inclus dans votre prix. Offert par Infinite Auto Care.',
      filmGeneric: 'Pellicule de protection XPEL — pellicule exacte confirmée dans votre soumission',
      filmNamed: 'Pellicule : {film}',
      faqFilmGeneric: 'Nous posons de la pellicule de protection XPEL. Votre soumission précise la pellicule XPEL exacte pour votre véhicule et votre forfait avant que vous réserviez.',
      faqFilmNamed: 'Nos forfaits utilisent la pellicule de protection {film}. Votre soumission confirme la pellicule exacte pour votre véhicule avant que vous réserviez.',
      fromPrice: 'À partir de {price} · berlines, avant taxes (TPS/TVQ)',
      statusLine: '{name}, à partir de {price}. {panels}',
      altProtected: 'Zones protégées du forfait {name}, en bleu',
      noPackage: 'Pas encore choisi. On peut vous aider à choisir.',
      comparePackages: 'Comparer les forfaits',
      next: 'On vous texte votre prix et deux choix de dates pour déposer votre véhicule.',
      nextTimed: 'On vous texte votre prix et deux choix de dates pour déposer votre véhicule, {time}.',
      nextThanks: 'On vous texte votre prix et vos choix de dates pour déposer votre véhicule.',
      nextThanksTimed: 'On vous texte votre prix et vos choix de dates pour déposer votre véhicule, {time}.',
      photos: {
        studio: ['Voitures sport devant Infinite Auto Care', 'Infinite Auto Care · Gatineau (Québec)'],
        audi: ['Audi RS Q8 dans l’atelier de pose', 'Audi RS Q8 · Pellicule de protection et vitres teintées'],
        corvette: ['Corvette jaune devant l’atelier', 'Corvette · Pellicule de protection et vitres teintées']
      },
      form: {
        name: 'Nom complet', phone: 'Cellulaire', email: 'Courriel', emailHint: 'Facultatif. On vous envoie aussi votre soumission ici.',
        vehicle: 'Véhicule', vehiclePh: 'Année, marque et modèle (ex. 2024 Ford F-150)',
        pkg: 'Forfait', pkgUnsure: 'Pas encore sûr, aidez-moi à choisir',
        timing: 'Quand voulez-vous la pose?', timingOpts: ['Le plus tôt possible', 'D’ici un mois', 'Dans 1 à 3 mois', 'Je veux seulement un prix'],
        pref: 'Comment vous joindre', prefOpts: ['Texto', 'Appel', 'Courriel'],
        notes: 'Autre chose?', notesPh: 'Facultatif : véhicule neuf, éclats existants, questions…',
        consent: 'J’accepte d’être contacté par texto, téléphone ou courriel au sujet de cette soumission.',
        submit: 'Obtenir mon prix', sending: 'Envoi…',
        fine: 'Sans engagement. Votre prix est confirmé avant de réserver.',
        errName: 'Veuillez entrer votre nom.', errPhone: 'Veuillez entrer un numéro de cellulaire valide.', errEmail: 'Veuillez vérifier votre courriel.',
        errVehicle: 'Veuillez entrer votre véhicule.', errConsent: 'Veuillez cocher la case pour qu’on puisse vous envoyer votre prix.',
        errSend: 'Une erreur s’est produite. Réessayez ou appelez le 819 386-8114.'
      },
      iframeTitle: 'Demande de soumission pour pellicule de protection – Infinite Auto Care',
      // Bannière de consentement : QUINN §3A (FR)
      consent: {
        label: 'Consentement aux témoins',
        title: 'Témoins et mesure publicitaire.',
        short: 'Avec votre permission, nous utilisons les balises publicitaires de Meta et de Google pour mesurer nos publicités. Elles demeurent désactivées sauf si vous acceptez.',
        more: 'Détails',
        message: 'Nous utilisons des témoins nécessaires au fonctionnement du site et du formulaire de soumission. Avec votre permission, nous utilisons aussi le pixel Meta (Meta Platforms) et la balise Google Ads (Google) pour mesurer et améliorer nos publicités, par exemple pour compter les demandes de soumission et les appels lancés depuis notre numéro de téléphone. Ces balises peuvent identifier votre appareil et servir au profilage publicitaire, et Meta et Google peuvent traiter ces données à l’extérieur du Québec. Elles demeurent désactivées tant que vous ne les activez pas. Vous pouvez modifier votre choix en tout temps au moyen du lien « Paramètres des témoins » au bas de chaque page.',
        privacy: 'Politique de confidentialité',
        refuse: 'Refuser',
        accept: 'Accepter',
        settings: 'Paramètres',
        necessary: 'Nécessaires (toujours actifs) : fonctionnement du site, sécurité, formulaire de soumission, mémorisation de votre choix.',
        ads: 'Mesure publicitaire : pixel Meta et Google Ads',
        map: 'Carte : Google Maps (se charge seulement si vous cliquez sur la carte)',
        save: 'Enregistrer mes choix',
        mapButton: 'Afficher la carte',
        mapNote: 'Charge Google Maps, qui peut déposer des témoins.'
      }
    }
  }
};
window.IAC.lang = (document.documentElement.lang || 'en').toLowerCase().indexOf('fr') === 0 ? 'fr' : 'en';
window.IAC.t = window.IAC.STRINGS[window.IAC.lang];
window.IAC.path = window.IAC.PATHS[window.IAC.lang];
if (window.IAC.lang === 'fr') window.IAC.PRIVACY_URL = window.IAC.PRIVACY_URL_FR;
(function () {
  var C = window.IAC, now = Date.now();
  if (C.OFFER_ACTIVE && now >= Date.parse(C.OFFER_EXPIRES)) C.OFFER_ACTIVE = false;
  C.HOLIDAY_ON = now < Date.parse(C.HOLIDAY_EXPIRES);
  C.h = C.HOLIDAY[C.lang];
})();
