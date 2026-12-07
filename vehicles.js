/* =====================================================================
   infiniteppf.com: VEHICLE DATABASE for the calculator autofill.
   Format per make: "Model:CLASS:DOORS" separated by "|".
     CLASS = size class code from ppf-prices.js (S sedan, C coupe/sports, M mid SUV, L full-size SUV/van,
             T pickup truck, X large luxury/complex, E exotic)
     DOORS = 2 or 4 (prices door cups / door edges)
   Not listed? The visitor picks a vehicle type instead. Add a model here to have it autofill.
   ===================================================================== */
window.PPF_VEHICLES = (function () {
  var raw = {
    'Acura': 'Integra:S:4|TLX:S:4|ILX:S:4|RDX:M:4|MDX:L:4|ZDX:M:4|NSX:E:2',
    'Alfa Romeo': 'Giulia:S:4|Giulia Quadrifoglio:C:4|Stelvio:M:4|Tonale:M:4',
    'Aston Martin': 'Vantage:E:2|DB11:E:2|DB12:E:2|DBS:E:2|DBX:X:4',
    'Audi': 'A3:S:4|S3:S:4|RS 3:C:4|A4:S:4|S4:S:4|A5:S:4|S5:C:4|RS 5:C:4|A6:S:4|S6:S:4|RS 6 Avant:X:4|A7:S:4|RS 7:X:4|A8:S:4|e-tron GT:C:4|RS e-tron GT:E:4|TT:C:2|R8:E:2|Q3:M:4|Q4 e-tron:M:4|Q5:M:4|SQ5:M:4|Q7:L:4|SQ7:L:4|Q8:L:4|SQ8:L:4|RS Q8:X:4|Q8 e-tron:L:4',
    'Bentley': 'Continental GT:E:2|Flying Spur:E:4|Bentayga:X:4',
    'BMW': '2 Series:C:2|M2:C:2|3 Series:S:4|330i:S:4|M340i:S:4|M3:C:4|4 Series:C:2|M4:C:2|i4:S:4|5 Series:S:4|i5:S:4|M5:X:4|7 Series:S:4|i7:S:4|8 Series:C:2|M8:E:2|Z4:C:2|X1:M:4|X2:M:4|X3:M:4|X3 M:M:4|X4:M:4|X5:L:4|X5 M:X:4|X6:L:4|X6 M:X:4|X7:L:4|XM:X:4|iX:L:4',
    'Buick': 'Encore GX:M:4|Envista:M:4|Envision:M:4|Enclave:L:4',
    'Cadillac': 'CT4:S:4|CT5:S:4|CT5-V Blackwing:C:4|XT4:M:4|XT5:M:4|XT6:L:4|Lyriq:L:4|Escalade:L:4|Escalade ESV:L:4|Escalade IQ:X:4',
    'Chevrolet': 'Malibu:S:4|Trax:M:4|Trailblazer:M:4|Equinox:M:4|Equinox EV:M:4|Blazer:M:4|Blazer EV:M:4|Traverse:L:4|Tahoe:L:4|Suburban:L:4|Colorado:T:4|Silverado 1500:T:4|Silverado HD:T:4|Silverado EV:T:4|Camaro:C:2|Corvette:E:2|Bolt:S:4',
    'Chrysler': 'Pacifica:L:4|300:S:4|Grand Caravan:L:4',
    'Dodge': 'Charger:C:4|Challenger:C:2|Durango:L:4|Hornet:M:4',
    'Ferrari': '296:E:2|Roma:E:2|F8:E:2|SF90:E:2|812:E:2|Purosangue:E:4',
    'Ford': 'Mustang:C:2|Mustang Mach-E:M:4|Escape:M:4|Bronco Sport:M:4|Bronco:X:4|Edge:M:4|Explorer:L:4|Expedition:L:4|Maverick:T:4|Ranger:T:4|F-150:T:4|F-150 Lightning:T:4|F-150 Raptor:X:4|F-250:T:4|F-350:T:4|Super Duty:T:4|Transit:L:4',
    'Genesis': 'G70:S:4|G80:S:4|G90:S:4|GV60:M:4|GV70:M:4|GV80:L:4',
    'GMC': 'Terrain:M:4|Acadia:L:4|Yukon:L:4|Yukon XL:L:4|Canyon:T:4|Sierra 1500:T:4|Sierra HD:T:4|Sierra EV:T:4|Hummer EV:X:4',
    'Honda': 'Civic:S:4|Civic Type R:C:4|Accord:S:4|HR-V:M:4|CR-V:M:4|Passport:M:4|Pilot:L:4|Odyssey:L:4|Ridgeline:T:4|Prologue:M:4',
    'Hyundai': 'Elantra:S:4|Elantra N:S:4|Sonata:S:4|Ioniq 5:M:4|Ioniq 5 N:M:4|Ioniq 6:S:4|Kona:M:4|Tucson:M:4|Santa Fe:M:4|Palisade:L:4|Santa Cruz:T:4|Venue:S:4',
    'Infiniti': 'Q50:S:4|Q60:C:2|QX50:M:4|QX55:M:4|QX60:L:4|QX80:L:4',
    'Jaguar': 'F-Pace:M:4|E-Pace:M:4|I-Pace:M:4|F-Type:C:2|XF:S:4',
    'Jeep': 'Compass:M:4|Cherokee:M:4|Wrangler:X:4|Gladiator:X:4|Grand Cherokee:L:4|Grand Cherokee L:L:4|Wagoneer:L:4|Grand Wagoneer:L:4',
    'Kia': 'Forte:S:4|K5:S:4|Stinger:C:4|Seltos:M:4|Niro:M:4|Sportage:M:4|Sorento:M:4|EV6:M:4|EV9:L:4|Telluride:L:4|Carnival:L:4|Soul:S:4',
    'Lamborghini': 'Huracan:E:2|Revuelto:E:2|Urus:E:4',
    'Land Rover': 'Defender:X:4|Discovery:L:4|Discovery Sport:M:4|Range Rover:X:4|Range Rover Sport:X:4|Range Rover Velar:M:4|Range Rover Evoque:M:4',
    'Lexus': 'IS:S:4|ES:S:4|LS:S:4|RC:C:2|LC:E:2|UX:M:4|NX:M:4|RZ:M:4|RX:M:4|TX:L:4|GX:X:4|LX:X:4',
    'Lincoln': 'Corsair:M:4|Nautilus:M:4|Aviator:L:4|Navigator:L:4',
    'Lotus': 'Emira:E:2|Eletre:X:4',
    'Lucid': 'Air:S:4|Gravity:L:4',
    'Maserati': 'Ghibli:S:4|Quattroporte:S:4|Grecale:M:4|Levante:L:4|MC20:E:2|GranTurismo:E:2',
    'Mazda': 'Mazda3:S:4|MX-5 Miata:C:2|CX-30:M:4|CX-5:M:4|CX-50:M:4|CX-70:L:4|CX-90:L:4',
    'McLaren': 'Artura:E:2|750S:E:2|GT:E:2',
    'Mercedes-Benz': 'A-Class:S:4|CLA:S:4|C-Class:S:4|C 300:S:4|AMG C 43:S:4|AMG C 63:C:4|E-Class:S:4|AMG E 53:S:4|S-Class:S:4|Maybach S-Class:X:4|CLE:C:2|AMG GT:E:2|SL:E:2|EQE:S:4|EQS:S:4|GLA:M:4|GLB:M:4|GLC:M:4|GLC Coupe:M:4|EQB:M:4|GLE:L:4|GLE Coupe:L:4|AMG GLE 63:X:4|EQE SUV:L:4|EQS SUV:L:4|GLS:L:4|Maybach GLS:X:4|G-Class:X:4|G 550:X:4|AMG G 63:X:4|G 580 EQ:X:4|Sprinter:L:4',
    'Mini': 'Cooper:S:2|Cooper S:S:2|Countryman:M:4|John Cooper Works:C:2',
    'Mitsubishi': 'Mirage:S:4|RVR:M:4|Eclipse Cross:M:4|Outlander:M:4',
    'Nissan': 'Sentra:S:4|Altima:S:4|Versa:S:4|Leaf:S:4|Kicks:M:4|Qashqai:M:4|Rogue:M:4|Murano:M:4|Ariya:M:4|Pathfinder:L:4|Armada:L:4|Frontier:T:4|Titan:T:4|Z:C:2|GT-R:E:2',
    'Polestar': 'Polestar 2:S:4|Polestar 3:L:4|Polestar 4:M:4',
    'Porsche': '718 Cayman:C:2|718 Boxster:C:2|911 Carrera:C:2|911 GTS:C:2|911 Turbo:E:2|911 GT3:E:2|911 GT3 RS:E:2|Taycan:C:4|Panamera:S:4|Macan:M:4|Macan Electric:M:4|Cayenne:L:4|Cayenne Coupe:L:4|Cayenne Turbo GT:X:4',
    'Ram': '1500:T:4|1500 TRX:X:4|1500 RHO:X:4|2500:T:4|3500:T:4|ProMaster:L:4',
    'Rivian': 'R1T:X:4|R1S:X:4|R2:M:4',
    'Rolls-Royce': 'Ghost:E:4|Phantom:E:4|Cullinan:E:4|Spectre:E:2|Wraith:E:2',
    'Subaru': 'Impreza:S:4|WRX:S:4|BRZ:C:2|Crosstrek:M:4|Forester:M:4|Outback:M:4|Solterra:M:4|Ascent:L:4',
    'Tesla': 'Model 3:S:4|Model Y:M:4|Model S:S:4|Model X:L:4|Cybertruck:X:4',
    'Toyota': 'Corolla:S:4|GR Corolla:S:4|Camry:S:4|Prius:S:4|Crown:S:4|GR86:C:2|GR Supra:C:2|C-HR:M:4|Corolla Cross:M:4|RAV4:M:4|bZ4X:M:4|Venza:M:4|Highlander:L:4|Grand Highlander:L:4|Sienna:L:4|4Runner:L:4|Sequoia:L:4|Land Cruiser:X:4|Tacoma:T:4|Tundra:T:4',
    'Volkswagen': 'Jetta:S:4|Jetta GLI:S:4|Golf:S:4|Golf GTI:S:4|Golf R:S:4|Taos:M:4|Tiguan:M:4|ID.4:M:4|Atlas Cross Sport:L:4|Atlas:L:4',
    'Volvo': 'S60:S:4|S90:S:4|V60:S:4|XC40:M:4|EX30:M:4|C40:M:4|XC60:M:4|XC90:L:4|EX90:L:4'
  };
  var list = [];
  Object.keys(raw).forEach(function (make) {
    raw[make].split('|').forEach(function (row) {
      var p = row.split(':');
      list.push({ make: make, model: p[0], cls: p[1], doors: +p[2] });
    });
  });
  return list;
})();
