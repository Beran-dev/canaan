const paths = {
  deck: "M3 7h13v15H3ZM6 4h13v15M9 1h13v15M7 12h5m-5 4h5",
  discard: "M4 11h11v11H4ZM10 4h8a4 4 0 0 1 4 4v5m0-1-3-3m3 3 2-4M10 4l3-3m-3 3 3 3",
  // A lying hourglass: out until the next region. The heart is kept for PV.
  exhausted: "M2 6v12M22 6v12M2 7h5l10 10h5M2 17h5L17 7h5",
  burned: "M7 16C1 13 3 3 12 3s11 10 5 13v5H7ZM8 10h1m6 0h1m-5 4h2m-3 4v3m4-3v3",
  journal: "M12 5C8 2 3 3 2 4v16c3-2 7-2 10 0 3-2 7-2 10 0V4c-3-2-7-2-10 1Zm0 0v15M5 7l4 1M5 11l4 1m6-4 4-1m-4 5 4-1",
  music: "M9 18V5l11-3v13M9 8l11-3M9 18a3 3 0 1 1-3-3c2 0 3 1 3 3Zm11-3a3 3 0 1 1-3-3c2 0 3 1 3 3Z",
  cards: "M3 6h12v16H3ZM8 2h13v16h-3M6 10h6m-6 4h6",
  equipment: "M8 3h8l2 6-3 2v10H9V11L6 9Z M9 6h6",
  recruit:
    "M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21v-3a5 5 0 0 1 10 0v3m6-11v8m-4-4h8",
  scout:
    "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm7 0a3 3 0 1 0 6 0 3 3 0 0 0-6 0",
  // A crown, so that it is never taken for the protection shield.
  command: "M3 19h18M4 19 3 8l5 4 4-7 4 7 5-4-1 11",
  hourglass: "M6 2h12M6 22h12M7 2v5l10 10v5M17 2v5L7 17v5",
  shield: "M4 3h16v8c0 6-8 11-8 11S4 17 4 11Z",
  // The three domains, concrete objects chosen on 2026-12-04: crossed swords, a scroll, a pickaxe.
  guerre: "M4 3l1.5 4 9 9M4 3l4 1.5 9 9M20 3l-1.5 4-9 9M20 3l-4 1.5-9 9M5 15l4 4M19 15l-4 4M3 21l3-3M21 21l-3-3",
  science: "M3.5 4h3v16h-3ZM17.5 4h3v16h-3ZM6.5 6h11M6.5 18h11M9.5 10h5M9.5 14h5",
  travail: "M5 6.5C9 4 15 4 19.5 8.5M12.3 5.5 4 20",
  passage: "M3 21V8l9-6 9 6v13M8 21V12a4 4 0 0 1 8 0v9M2 21h20",
  ouvrage: "M2 20h20M4 20V8h16v12M4 11h16M9 20v-4a3 3 0 0 1 6 0v4M8 8V4h8v4",
  itineraire:
    "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 1v3m0 16v3M1 12h3m16 0h3M15 9l-2 4-4 2 2-4Z",
  vivres: "M3 9h18l-2 11H5L3 9ZM8 9l4-7 4 7M9 12v5m6-5v5",
  // Campaign preparations (each needs its own drawing: an unknown name falls back to "route").
  toits: "M1 21h22M3 21v-7l4-4 4 4v7M13 21v-7l4-4 4 4v7M6 7q6-6 12 0m0 0-3 .2m3-.2-.4-3",
  reperes: "M5 17V3l4 2-4 2M12 17V8m7 9V5M2 20c2.5 1.8 4.5 1.8 6.7 0s4.3-1.8 6.6 0 4.2 1.8 6.7 0",
  canal: "M2 5h20M2 19h20M3 12c2-2 3.5-2 5.5 0s3.5 2 5.5 0M17 9l4 3-4 3",
  galeries: "M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2ZM9 4v14m6-12v14",
  cordes: "M4 3h16M12 3v3c-4 2-4 5 0 7s4 5 0 7v1",
  vergers: "M12 13c-4 0-7-2-7-5s3-5 7-5 7 2 7 5-3 5-7 5ZM12 13v8m0-4-3-2m3 1 3-2M3 21h18",
  traverse: "M4 3v18M20 3v18M4 12h12m-3-3 3 3-3 3",
  rampe: "M2 20h20M3 20 21 7v13M8 17v3m5-6.5V20m5-10v10",
  derivation: "M2 12c1.3-1.2 2.7-1.2 4 0s2.7 1.2 4 0c3 0 5-4 10-6m-10 6c3 0 5 4 10 6M17 3l3 3-3 2m0 8 3 2-3 3",
  poterne: "M2 21h20M4 21V7h16v14M4 7V3h3v2h3V3h4v2h3V3h3v4M10 21v-5a2 2 0 0 1 4 0v5",
  vantail: "M6 3h12v18H6ZM6 9h12M6 15h12M14 12h1",
  relais: "M7 21c-2-3-3-6-3-9a8 8 0 0 1 16 0c0 3-1 6-3 9h-3c1.5-2.5 2-5 2-8a5 5 0 0 0-10 0c0 3 .5 5.5 2 8ZM6.5 14h.5m10 0h.5M8 9h.5m7 0h.5",
  hp: "M12 21 3 12C-3 3 8-1 12 6c4-7 15-3 9 6Z",
  // Losing PV: the heart, cracked. When it strikes is a second, smaller sign.
  wound: "M12 21 3 12C-3 3 8-1 12 6c4-7 15-3 9 6ZM12 6l-2 4 3 2-2 4",
  everyturn: "M20 12a8 8 0 1 1-2.3-5.6M20 3v4h-4",
  incomplete: "M3 8h18v8H3ZM6 12h5",
  star: "m12 2 3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8Z",
  laurel: "M8 21C4 18 2.5 12 5 5M16 21c4-3 5.5-9 3-16M5 9l2.5 1M4.3 13.5l2.7.2M5.8 17.5l2.2-1.2M19 9l-2.5 1M19.7 13.5l-2.7.2M18.2 17.5 16 16.3",
  // Who a danger strikes: a small sign at the lower left of its seal.
  "target-robust": "M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M3 21v-2a6 6 0 0 1 12 0v2M19 21V9m-3 3 3-3 3 3",
  "target-fragile": "M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M3 21v-2a6 6 0 0 1 12 0v2M19 9v12m-3-3 3 3 3-3",
  "target-random": "M4 4h16v16H4ZM8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01",
  "target-group": "M12 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6 21v-2a6 6 0 0 1 12 0v2M5 12a2.5 2.5 0 1 1 0-5M19 12a2.5 2.5 0 1 0 0-5M1 20v-1a4 4 0 0 1 3-4M23 20v-1a4 4 0 0 0-3-4",
  "target-entry": "M15 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M9 21v-2a6 6 0 0 1 12 0v2M1 14h6m-3-3 3 3-3 3",
  route: "m3 20 5-5-2-5 8-6 7 3m-5 12 5-4",
  sun: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  lock: "M6 10h12v12H6Zm3 0V6a3 3 0 0 1 6 0v4",
  power: "m12 2 2 7 7 3-7 2-2 8-3-8-7-2 7-3Z",
  // Reading a power without its text (catalogue, section 10).
  place: "M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12Zm0-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6",
  "danger-off": "M12 3 21 12 12 21 3 12ZM4 20 20 4",
  "threshold-down": "M4 6h16M4 18h16M12 8v8m-4-4 4 4 4-4",
  "deck-order": "M3 5h10M3 12h10M3 19h10M18 4v15m-3-3 3 3 3-3",
  // Reserve: drawings not used yet, kept for later ideas (kinds of attack: the spear or the
  // sword alone, a bow for range, a dagger and mask for surprise...). See the catalogue, section 9.
  lance: "M12 2 8 9h3v12h2V9h3Z",
  epee: "M12 2l2.2 3.2V15H9.8V5.2ZM6.5 15h11M12 15v5M10 21.5h4",
  polyedre: "m4 17 5-12 11 5-8 10-8-3M9 5l3 15M4 17l16-7",
  lampe: "M2.5 15h12c3 0 4.5-1.5 6.5-3-1 4-4 7-8 7H7.5c-3 0-5-2-5-4ZM2.5 15c-1.5-1-1-3 1-3M20.5 9.5c-1.6-1.6-1.4-3.6.4-6 1.6 2.4 1.6 4.4-.4 6Z",
  compas: "M12 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4M11 7 5 21M13 7l6 14M7.5 15.5h9",
  outil: "m4 6 5-4 7 8-5 4-7-8m7 8-7 8",
  marteau: "M11 6l4-4 7 7-4 4ZM14.5 9.5 3.5 20.5",
};
export function icon(name, cls = "") {
  return (
    '<svg class="icon ' +
    cls +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    (paths[name] ?? paths.route) +
    '"/></svg>'
  );
}
