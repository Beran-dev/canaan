// Geometry and descriptions for the local map; gameplay routes remain in journey.js.
export const GEOGRAPHY = Object.freeze({
  "salt-region": {
    "shortName": "Namar",
    "landscape": "Salines",
    "x": 253,
    "y": 502,
    "description": "Les pistes longent un bassin salé, entre croûtes blanches et rives rocheuses."
  },
  "marsh": {
    "shortName": "Sarel",
    "landscape": "Marais",
    "x": 427,
    "y": 291,
    "description": "Au nord, digues et barques relient les refuges des terres basses."
  },
  "pass": {
    "shortName": "Kédran",
    "landscape": "Défilé",
    "x": 428,
    "y": 678,
    "description": "Au sud, les convois gagnent l’intérieur par des gorges et des ouvrages de pierre."
  },
  "oasis": {
    "shortName": "Tazir",
    "landscape": "Oasis",
    "x": 694,
    "y": 302,
    "description": "Puits et résurgences nourrissent les palmiers au milieu des terres sèches."
  },
  "ruins": {
    "shortName": "Méren",
    "landscape": "Cité ensevelie",
    "x": 697,
    "y": 635,
    "description": "Ateliers et marché occupent encore les quartiers de l’ancienne cité."
  },
  "highlands": {
    "shortName": "Rémat",
    "landscape": "Hauts plateaux",
    "x": 990,
    "y": 449,
    "description": "Les pistes montent vers les cols et les crêtes, avant le versant oriental."
  },
  "canaan": {
    "shortName": "Canaan",
    "landscape": "Portes",
    "x": 1202,
    "y": 535,
    "description": "Au pied des hauteurs, la ville s’élève près d’un grand lac d’eau douce."
  }
});
export const ROAD_GEOMETRY = Object.freeze({
  "salt-region:marsh": "M253 502Q301 389 427 291",
  "salt-region:pass": "M253 502Q300 631 428 678",
  "marsh:oasis": "M427 291Q557 248 694 302",
  "marsh:ruins": "M427 291Q523 456 697 635",
  "pass:oasis": "M428 678Q542 467 694 302",
  "pass:ruins": "M428 678Q563 722 697 635",
  "oasis:highlands": "M694 302Q846 332 990 449",
  "ruins:highlands": "M697 635Q844 627 990 449",
  "highlands:canaan": "M990 449Q1081 396 1202 535"
});
// Campaign: the five confrontations around Tazir, placed on the same painted map
// (positions validated by the user on 8 December 2026, Annexes/canaan-carte-campagne).
export const CONFRONTATION_SITES = Object.freeze({
  "quarry-captives": { "x": 478, "y": 505, "label": { "x": 478, "y": 560 }, "landscape": "Terrasses de calcaire", "road": "M694 302Q560 390 478 505" },
  "water-sanctuary": { "x": 618, "y": 452, "label": { "x": 590, "y": 412 }, "landscape": "Source en ravine", "road": "M694 302Q640 380 618 452" },
  "pass-fortress": { "x": 878, "y": 252, "label": { "x": 878, "y": 212 }, "landscape": "Pied nord de Rémat", "road": "M694 302Q800 250 878 252" },
  "oath-house": { "x": 770, "y": 690, "label": { "x": 790, "y": 745 }, "landscape": "Près de Méren", "road": "M694 302Q790 520 770 690" },
  "pursuer-camp": { "x": 806, "y": 418, "label": { "x": 880, "y": 470 }, "landscape": "Dunes ouvertes", "road": "M694 302Q820 360 806 418" }
});
// The fixed campaign route: the flight from Canaan by the south (told, not played), then the return.
export const CAMPAIGN_ROADS = Object.freeze({
  "flight": "M1202 535Q1120 770 880 775Q620 790 428 690Q330 620 330 480Q340 360 427 291",
  "marsh:oasis": "M427 291Q557 248 694 302",
  "oasis:ruins": "M694 302Q735 470 697 635",
  "ruins:highlands": "M697 635Q844 627 990 449",
  "highlands:canaan": "M990 449Q1081 396 1202 535"
});
