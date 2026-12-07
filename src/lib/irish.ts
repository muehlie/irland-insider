/**
 * Irische Namen für Regionen und Rubriken – zweisprachig wie auf irischen Wegweisern.
 * Nur gesicherte, gebräuchliche Bezeichnungen; unbekannte Regionen bleiben ohne irische Zeile.
 */
export const REGION_GA: Record<string, string> = {
  Kerry: "Ciarraí",
  Cork: "Corcaigh",
  Clare: "An Clár",
  Galway: "Gaillimh",
  Connemara: "Conamara",
  Mayo: "Maigh Eo",
  Donegal: "Dún na nGall",
  Dublin: "Baile Átha Cliath",
  Wicklow: "Cill Mhantáin",
  Waterford: "Port Láirge",
  Nordirland: "Tuaisceart Éireann",
  Midlands: "Lár na hÉireann",
};

export const regionGa = (region: string) => REGION_GA[region];

export const GA = {
  welcome: "Céad míle fáilte",
  welcomeDe: "Hunderttausendmal willkommen",
  latest: "Na turais is déanaí",
  photos: "Grianghraif",
  favorites: "Na háiteanna is fearr liom",
  where: "Cá bhfuil tú ag dul?",
  general: "Éire",
  blog: "Dialann taistil",
  info: "Eolas úsáideach",
  map: "Léarscáil",
  gallery: "Gailearaí",
  goodbye: "Slán abhaile",
  landed: "Fáilte go hÉirinn",
} as const;
