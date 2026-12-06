/* Version française de ../packages.js. Garder la même logique et les mêmes clés.
   "crm" reste en anglais : ce sont les valeurs exactes du menu déroulant du formulaire GHL. */
const packages = {
  "high-impact": {
    "name": "Zones à impact élevé",
    "price": "399,99 $",
    "description": "Protège les zones avant qui reçoivent en premier le sable et le gravier de la route.",
    "panels": [
      "Capot partiel",
      "Ailes avant partielles",
      "Phares"
    ],
    "crm": "Rockers /\nHigh-Impact Areas"
  },
  "partial-front": {
    "name": "Avant partiel",
    "price": "899,99 $",
    "description": "Ajoute le pare-chocs avant au complet, en plus de protéger le devant du capot et des ailes.",
    "panels": [
      "Pare-chocs avant complet",
      "Capot partiel",
      "Ailes avant partielles",
      "Phares"
    ],
    "crm": "Partial Front"
  },
  "full-front": {
    "name": "Avant complet",
    "price": "1 699 $",
    "description": "Couvre tout l’avant pour la conduite sur l’autoroute, avec un fini continu sur tout le capot.",
    "panels": [
      "Capot complet",
      "Ailes avant complètes",
      "Pare-chocs avant complet",
      "Phares",
      "Calottes de rétroviseurs"
    ],
    "crm": "Full Front"
  },
  "full-vehicle": {
    "name": "Véhicule complet",
    "price": "4 499 $",
    "description": "Prolonge la protection du pare-chocs avant jusqu’à l’arrière, sur tous les panneaux extérieurs peints.",
    "panels": [
      "Pare-chocs peints",
      "Capot et ailes",
      "Portières et ailes arrière",
      "Toit peint et couvercle de coffre"
    ],
    "crm": "Full\nVehicle"
  }
};
// Film per package now lives in ../config.js (FILM, FILM_CONFIRMED).
