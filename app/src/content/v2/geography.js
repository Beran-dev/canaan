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
