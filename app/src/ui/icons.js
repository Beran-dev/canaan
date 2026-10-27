const paths = {
  deck: "M3 7h13v15H3ZM6 4h13v15M9 1h13v15M7 12h5m-5 4h5",
  discard: "M4 11h11v11H4ZM10 4h8a4 4 0 0 1 4 4v5m0-1-3-3m3 3 2-4M10 4l3-3m-3 3 3 3",
  exhausted: "M12 21 4 13C-2 6 7 1 12 7c5-6 14-1 8 6ZM8 12h8",
  burned: "M7 16C1 13 3 3 12 3s11 10 5 13v5H7ZM8 10h1m6 0h1m-5 4h2m-3 4v3m4-3v3",
  journal: "M12 5C8 2 3 3 2 4v16c3-2 7-2 10 0 3-2 7-2 10 0V4c-3-2-7-2-10 1Zm0 0v15M5 7l4 1M5 11l4 1m6-4 4-1m-4 5 4-1",
  music: "M9 18V5l11-3v13M9 8l11-3M9 18a3 3 0 1 1-3-3c2 0 3 1 3 3Zm11-3a3 3 0 1 1-3-3c2 0 3 1 3 3Z",
  cards: "M3 6h12v16H3ZM8 2h13v16h-3M6 10h6m-6 4h6",
  equipment: "M8 3h8l2 6-3 2v10H9V11L6 9Z M9 6h6",
  recruit:
    "M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21v-3a5 5 0 0 1 10 0v3m6-11v8m-4-4h8",
  scout:
    "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm7 0a3 3 0 1 0 6 0 3 3 0 0 0-6 0",
  command: "M5 3h14v14l-7 5-7-5ZM8 7h8m-4 0v9",
  hourglass: "M6 2h12M6 22h12M7 2v5l10 10v5M17 2v5L7 17v5",
  shield: "M4 3h16v8c0 6-8 11-8 11S4 17 4 11Z",
  guerre: "M12 2 8 9h3v12h2V9h3Z",
  science: "m4 17 5-12 11 5-8 10-8-3M9 5l3 15M4 17l16-7",
  travail: "m4 6 5-4 7 8-5 4-7-8m7 8-7 8",
  passage: "M3 21V8l9-6 9 6v13M8 21V12a4 4 0 0 1 8 0v9M2 21h20",
  ouvrage: "M2 20h20M4 20V8h16v12M4 11h16M9 20v-4a3 3 0 0 1 6 0v4M8 8V4h8v4",
  itineraire:
    "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 1v3m0 16v3M1 12h3m16 0h3M15 9l-2 4-4 2 2-4Z",
  vivres: "M3 9h18l-2 11H5L3 9ZM8 9l4-7 4 7M9 12v5m6-5v5",
  hp: "M12 21 3 12C-3 3 8-1 12 6c4-7 15-3 9 6Z",
  route: "m3 20 5-5-2-5 8-6 7 3m-5 12 5-4",
  sun: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  lock: "M6 10h12v12H6Zm3 0V6a3 3 0 0 1 6 0v4",
  power: "m12 2 2 7 7 3-7 2-2 8-3-8-7-2 7-3Z",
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
