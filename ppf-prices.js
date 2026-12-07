/* =====================================================================
   infiniteppf.com: PPF PRICE DATABASE for the calculator (price.html, fr/prix.html).
   Edit prices here only. calculator.js reads window.PPF_PRICES; vehicles.js maps each car to a size class.

   How a price is built:
     package price = sedan base price x size multiplier x film multiplier
     add-on price  = add-on base x (size multiplier if "scale" is true) x film multiplier
   Then rounded up to a price ending in 9 (e.g. 1953.85 -> 1999). Sedan + gloss shows the base price exactly.

   Sources:
   - Package base prices = the live infiniteppf.com sedan prices (packages.js).
   - Size multipliers, matte premium and add-on prices = market scan, Dec 7 2026
     (Ottawa: Derand XPEL kits $399 / $899 / full front $1,599; US/Canada guides: full front about 1.2x for
     mid SUVs, 1.6x for full-size trucks/SUVs, 2.5x for exotics; STEALTH +15-25%; door cups/edges $30-80 each,
     rockers $400-800, A-pillars $200-300, luggage strip $125-150).
   - Rishi's cost on a G-Wagon full front is about 1.75x his sedan cost, which sets the "complex" class.
   Everything marked CONFIRM WITH RISHI is a market estimate, not Infinite's own price yet.
   ===================================================================== */
window.PPF_PRICES = {

  // Sedan starting prices, CAD before tax. Same keys as packages.js. Keep in sync with packages.js.
  PACKAGES: {
    'high-impact':   399.99,
    'partial-front': 899.99,
    'full-front':    1699,
    'full-vehicle':  4499
  },

  // Size classes. Codes are used in vehicles.js. CONFIRM WITH RISHI.
  CLASSES: {
    S: { mult: 1.00, en: 'Car, sedan or hatchback',            fr: 'Auto, berline ou hatchback' },
    C: { mult: 1.20, en: 'Coupe or sports car',                fr: 'Coupé ou voiture sport' },
    M: { mult: 1.15, en: 'Small or mid-size SUV',              fr: 'VUS compact ou intermédiaire' },
    L: { mult: 1.35, en: 'Full-size SUV or minivan',           fr: 'VUS pleine grandeur ou fourgonnette' },
    T: { mult: 1.35, en: 'Pickup truck',                       fr: 'Camionnette (pick-up)' },
    X: { mult: 1.65, en: 'Large luxury or complex shape',      fr: 'Grand luxe ou forme complexe' },
    E: { mult: 2.25, en: 'Exotic or supercar',                 fr: 'Exotique ou supervoiture' }
  },

  // Film finish. CONFIRM WITH RISHI (which XPEL lines Infinite stocks, and the matte premium).
  FILMS: {
    gloss: { mult: 1.00, en: 'Gloss (clear)',          fr: 'Lustré (transparent)',   enSub: 'Invisible. Keeps your factory shine.', frSub: 'Invisible. Garde le lustre d’usine.' },
    matte: { mult: 1.20, en: 'Matte / satin (STEALTH)', fr: 'Mat / satiné (STEALTH)', enSub: 'Turns gloss paint satin, or protects factory matte paint.', frSub: 'Rend la peinture satinée, ou protège une peinture mate d’usine.' }
  },

  // Black-out accents (colour film / vinyl). CONFIRM WITH RISHI that Infinite offers these and the prices.
  // Set ACCENTS_ON to false to hide the whole accents step.
  ACCENTS_ON: true,
  ACCENTS: {
    'chrome-delete': { price: 399, scale: true,  en: 'Chrome delete (window trim)', fr: 'Suppression du chrome (moulures de vitres)' },
    'black-roof':    { price: 599, scale: true,  en: 'Gloss black roof',            fr: 'Toit noir lustré' },
    'black-mirrors': { price: 199, scale: false, en: 'Black mirror caps',           fr: 'Calottes de rétroviseurs noires' },
    'black-badges':  { price: 149, scale: false, en: 'Blacked-out badges',          fr: 'Emblèmes noircis' }
  },

  // Clear PPF add-ons. CONFIRM WITH RISHI.
  //   price2 = price for 2-door vehicles (door cups, door edges)
  //   skip   = packages that already include it (not offered there)
  //   only   = size classes it is offered on
  ADDONS: {
    'door-cups':   { price: 99,  price2: 59, scale: false, en: 'Door handle cups',            fr: 'Cavités de poignées de portières', enSub: 'Stops ring and nail scratches', frSub: 'Évite les égratignures de bagues et d’ongles' },
    'door-edges':  { price: 99,  price2: 59, scale: false, en: 'Door edges',                  fr: 'Rebords de portières',             enSub: 'Parking-lot chips', frSub: 'Éclats dans les stationnements' },
    'rockers':     { price: 499, scale: true,  en: 'Rocker panels (lower doors)', fr: 'Bas de caisse (bas des portières)', enSub: 'Gravel and salt thrown by your tires', frSub: 'Gravier et sel projetés par vos pneus' },
    'a-pillars':   { price: 249, scale: true,  en: 'A-pillars and roof edge',     fr: 'Montants A et devant du toit',     enSub: 'Highway debris above the windshield', frSub: 'Débris d’autoroute autour du pare-brise' },
    'luggage':     { price: 149, scale: false, en: 'Rear bumper loading ledge',   fr: 'Rebord de chargement arrière',     enSub: 'Bags, strollers, hockey gear', frSub: 'Sacs, poussettes, équipement de hockey' },
    'mirrors':     { price: 199, scale: false, en: 'Mirror caps',                 fr: 'Calottes de rétroviseurs',         enSub: 'Bugs and stone chips', frSub: 'Insectes et éclats de roche', skip: ['full-front', 'full-vehicle'] },
    'fog-lights':  { price: 79,  scale: false, en: 'Fog lights',                  fr: 'Phares antibrouillard',            enSub: 'Pitting and cracks', frSub: 'Piqûres et fissures' },
    'bed-rails':   { price: 249, scale: false, en: 'Bed rails and tailgate top',  fr: 'Rebords de boîte et dessus du hayon', enSub: 'Tool boxes, ladders, cargo', frSub: 'Coffres, échelles, chargement', only: ['T'] },
    'interior':    { price: 199, scale: false, en: 'Piano black trim and screens', fr: 'Garnitures noir piano et écrans', enSub: 'Interior swirls and fingerprints', frSub: 'Rayures et traces de doigts à l’intérieur' }
  }
};
