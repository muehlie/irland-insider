// Legt Beispielinhalte an: verarbeitet die Fotos aus seed/images und schreibt data/db.json.
// Aufruf: npm run seed      (bestehende data/db.json wird NICHT überschrieben – mit --force erzwingen)
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const DATA_DIR = path.resolve(process.env.DATA_DIR ?? "./data");
const MEDIA_DIR = path.join(DATA_DIR, "media");
const DB_FILE = path.join(DATA_DIR, "db.json");
const force = process.argv.includes("--force");

if (fs.existsSync(DB_FILE) && !force) {
  console.log(`${DB_FILE} existiert bereits – nichts zu tun (mit --force überschreiben).`);
  process.exit(0);
}

const WIDTHS = [480, 960, 1600, 2400];
async function processImage(file, id) {
  const base = sharp(file).rotate();
  const meta = await base.metadata();
  const swap = (meta.orientation ?? 1) >= 5;
  const w0 = swap ? meta.height : meta.width;
  const h0 = swap ? meta.width : meta.height;
  const maxW = Math.min(w0, 2400);
  const widths = [...WIDTHS.filter((w) => w < maxW), maxW];
  const dir = path.join(MEDIA_DIR, id);
  fs.mkdirSync(dir, { recursive: true });
  for (const w of widths) {
    const r = base.clone().resize({ width: w });
    await r.clone().avif({ quality: 52, effort: 4 }).toFile(path.join(dir, `${w}.avif`));
    await r.clone().webp({ quality: 78 }).toFile(path.join(dir, `${w}.webp`));
  }
  const { dominant } = await base.clone().resize(32).stats();
  return { width: maxW, height: Math.round((h0 * maxW) / w0), widths, color: `rgb(${dominant.r}, ${dominant.g}, ${dominant.b})` };
}

// ---------------------------------------------------------------- Orte
// Ortsnamen und Koordinaten sind nach den Fotos geschätzt – bitte im Admin-Bereich prüfen!
const places = [
  ["anflug-kerry", "Anflug auf Kerry", "Kerry", 52.18, -9.52, "Felder, Hecken und Fichtenwäldchen – der erste Blick auf Irland aus dem Flugzeugfenster.", ["Landschaften"], "img-01", false],
  ["torc-wasserfall", "Torc-Wasserfall", "Kerry", 52.0047, -9.5079, "Moosbewachsene Eichen und Rhododendren säumen den Bach unterhalb des Torc-Wasserfalls im Killarney-Nationalpark.", ["Seen & Flüsse", "Landschaften"], "img-11", true],
  ["galways-bridge", "Galways Bridge", "Kerry", 51.9447, -9.6023, "Alte Steinbrücke an der N71, unter der das Wasser zwischen dunklen Felsen rauscht.", ["Seen & Flüsse", "Straßen"], "img-12", false],
  ["ladies-view", "Ladies View", "Kerry", 51.9768, -9.6037, "Der berühmte Aussichtspunkt über dem Upper Lake – auch bei Nieselwetter magisch.", ["Landschaften", "Seen & Flüsse"], "img-10", true],
  ["looscaunagh-lough", "Looscaunagh Lough", "Kerry", 51.9452, -9.6255, "Die N71 schlängelt sich zwischen Felsen und Moor an diesem kleinen See vorbei.", ["Straßen", "Seen & Flüsse"], "img-13", false],
  ["black-valley", "Black Valley", "Kerry", 51.9903, -9.7172, "Blick vom Pass hinunter ins Black Valley – eines der abgelegensten Täler Irlands.", ["Landschaften"], "img-07", true],
  ["molls-gap", "Moll's Gap", "Kerry", 51.9286, -9.6639, "Weites Moorland, Felsbuckel und die Gipfel der MacGillycuddy's Reeks am Horizont.", ["Landschaften"], "img-14", false],
  ["kenmare-bay", "Kenmare Bay", "Kerry", 51.8433, -9.7442, "Sonnenstrahlen brechen durch die Wolken über den Bergen von Beara.", ["Küsten"], "img-02", true],
  ["uragh-stone-circle", "Uragh Stone Circle", "Kerry", 51.8119, -9.6936, "Bronzezeitlicher Steinkreis auf einer Kuppe zwischen zwei Seen – ein Ort voller Ruhe.", ["Geschichte", "Landschaften"], "img-04", true],
  ["lough-inchiquin", "Lough Inchiquin & Uragh Wood", "Kerry", 51.8167, -9.6806, "Einer der letzten alten Eichenwälder Irlands spiegelt sich im dunklen Wasser.", ["Seen & Flüsse", "Landschaften"], "img-03", false],
  ["healy-pass", "Healy Pass", "Cork", 51.7078, -9.7742, "Serpentinen, Felsen – und Schafe, die sich von nichts aus der Ruhe bringen lassen.", ["Straßen", "Tiere", "Landschaften"], "img-08", false],
  ["hochland-beara", "Hochland von Beara", "Kerry", 51.875, -9.62, "Goldenes Gras, graue Felsen, darüber ein Himmel, der minütlich wechselt.", ["Landschaften"], "img-15", false],
  ["dursey-sound", "Dursey Sound", "Cork", 51.6125, -10.1525, "Die Meerenge zwischen Festland und Dursey Island – die Strömung ist hier gewaltig.", ["Küsten"], "img-09", true],
  ["baltimore-beacon", "Baltimore Beacon", "Cork", 51.4733, -9.3833, "Das weiße Seezeichen „Lot's Wife“ wacht über die Hafeneinfahrt von Baltimore.", ["Küsten", "Geschichte"], "img-16", true],
  ["sherkin-friary", "Sherkin Island Friary", "Cork", 51.4744, -9.3966, "Die Ruine des Franziskanerklosters aus dem 15. Jahrhundert, direkt am Fähranleger.", ["Klöster", "Geschichte"], "img-19", true],
  ["kueste-west-cork", "Felsküste in West Cork", "Cork", 51.4795, -9.4105, "Zerklüftete Felsen, türkisfarbenes Wasser und weiße Cottages in der Ferne.", ["Küsten"], "img-20", false],
].map(([slug, name, region, lat, lng, description, categories, coverImageId, favorite]) => ({
  id: "pl-" + slug,
  slug,
  name,
  region,
  lat,
  lng,
  description,
  categories,
  coverImageId,
  favorite,
}));

// ---------------------------------------------------------------- Bilder
const T1 = "trip-kerry", T2 = "trip-beara", T3 = "trip-westcork";
const imageMeta = {
  1: [T1, "anflug-kerry", "Luftbild: Felder, Hecken und Wäldchen in Kerry", "Kurz vor der Landung – Irland sieht wirklich so grün aus.", ["Landschaften"], true],
  2: [T2, "kenmare-bay", "Sonnenstrahlen über den Bergen an der Kenmare Bay", "Abendlicht an der Kenmare Bay.", ["Küsten", "Landschaften"], true],
  3: [T2, "lough-inchiquin", "See vor bewaldetem Berghang mit Wolkenhimmel", "Lough Inchiquin und der alte Eichenwald von Uragh.", ["Seen & Flüsse", "Landschaften"], false],
  4: [T2, "uragh-stone-circle", "Steinkreis mit großem Menhir auf grünem Hügel", "Uragh Stone Circle – fünf Steine und ein Riese.", ["Geschichte", "Landschaften"], true],
  5: [T2, "kenmare-bay", "Silhouette der Berge im Gegenlicht über der Bucht", "Derselbe Abend, ein paar Minuten später.", ["Küsten"], false],
  6: [T2, "healy-pass", "Zwei Schafe zwischen Felsen am Hang", "Die eigentlichen Herrscher über die Pässe.", ["Tiere"], false],
  7: [T1, "black-valley", "Blick in ein weites Tal zwischen grünen Bergen", "Black Valley – Ruhe, so weit das Auge reicht.", ["Landschaften"], true],
  8: [T2, "healy-pass", "Markiertes Schaf grast zwischen Felsen", "Farbmarkierung statt Zaun.", ["Tiere", "Landschaften"], true],
  9: [T2, "dursey-sound", "Felsige Insel über tiefblauem Meer", "Dursey Island, gesehen vom Festland.", ["Küsten"], true],
  10: [T1, "ladies-view", "Herbstliche Moorlandschaft mit See und Bergen", "Ladies View an einem grauen Oktobertag.", ["Landschaften", "Seen & Flüsse"], true],
  11: [T1, "torc-wasserfall", "Bach mit kleinen Kaskaden im moosigen Wald", "Unterhalb des Torc-Wasserfalls.", ["Seen & Flüsse", "Landschaften"], true],
  12: [T1, "galways-bridge", "Alte Steinbrücke über einen felsigen Fluss", "Steinbrücke an der N71.", ["Seen & Flüsse", "Straßen"], false],
  13: [T1, "looscaunagh-lough", "Straße schlängelt sich an einem See vorbei", "Unterwegs auf der N71.", ["Straßen", "Landschaften"], true],
  14: [T1, "molls-gap", "Weites, goldenes Moorland unter Bergen", "Moll's Gap im Nachmittagslicht.", ["Landschaften"], false],
  15: [T2, "hochland-beara", "Dramatische Wolken über Hügeln und Tal", "Gleich kommt der nächste Schauer.", ["Landschaften"], false],
  16: [T3, "baltimore-beacon", "Weißes Seezeichen auf grüner Landzunge am Meer", "Baltimore Beacon – „Lot's Wife“.", ["Küsten", "Geschichte"], true],
  17: [T3, "sherkin-friary", "Klosterruine am Hafen von Sherkin Island", "Sherkin Island vom Wasser aus.", ["Klöster", "Küsten"], false],
  18: [T3, "baltimore-beacon", "Seezeichen mit Blick auf Sherkin Island", "Blick vom Beacon nach Sherkin Island.", ["Küsten"], true],
  19: [T3, "sherkin-friary", "Ruine eines Franziskanerklosters", "Sherkin Friary, 15. Jahrhundert.", ["Klöster", "Geschichte"], true],
  20: [T3, "kueste-west-cork", "Felsige Bucht mit Cottages im Hintergrund", "Kleine Buchten in West Cork.", ["Küsten"], false],
};

const images = [];
for (let i = 1; i <= 20; i++) {
  const id = `img-${String(i).padStart(2, "0")}`;
  const [tripId, placeSlug, alt, caption, categories, featured] = imageMeta[i];
  const info = await processImage(`seed/images/${i}.jpg`, id);
  images.push({
    id,
    ...info,
    alt,
    caption,
    tripId,
    placeId: "pl-" + placeSlug,
    categories,
    featured,
    takenAt: null,
    createdAt: new Date().toISOString(),
  });
  process.stdout.write(`.${i}`);
}
console.log();

// ---------------------------------------------------------------- Reisen
const day = (id, title, date, body, imageIds, placeSlugs) => ({
  id,
  title,
  date,
  body,
  imageIds,
  placeIds: placeSlugs.map((s) => "pl-" + s),
});

const trips = [
  {
    id: T1,
    slug: "ring-of-kerry-killarney",
    title: "Kerry im Herbst",
    subtitle: "Zwischen Seen, Pässen und alten Steinbrücken",
    startDate: "2025-10-03",
    endDate: "2025-10-07",
    publishDate: "2025-11-02",
    status: "published",
    excerpt: "Fünf Tage rund um Killarney: Wasserfälle im Regenwald, der Blick vom Ladies View und die einsamen Straßen hinauf zum Moll's Gap.",
    intro:
      "Es gibt diesen Moment kurz vor der Landung, wenn die Wolken aufreißen und darunter ein Flickenteppich aus Grün auftaucht. Spätestens da weiß ich jedes Mal: **Ich bin wieder da.**\n\nDiese Reise führte mich in den Killarney-Nationalpark und über die N71 Richtung Kenmare – mit viel Regen, noch mehr Licht und Begegnungen, die man nicht planen kann.",
    coverImageId: "img-07",
    regions: ["Kerry"],
    days: [
      day("d1", "Ankunft über den Wolken", "2025-10-03", "Der Flug war ruhig, der Anflug spektakulär: Hecken, Fichtenwäldchen, einzelne weiße Höfe. Am Flughafen Kerry wartete der Mietwagen – und die erste Lektion in Linksverkehr.\n\n## Erste Kilometer\n\nKreisverkehre im Uhrzeigersinn, der Schalthebel links: Die ersten zwanzig Minuten fahre ich hochkonzentriert. Danach kommt die Gelassenheit.", ["img-01"], ["anflug-kerry"]),
      day("d2", "Der Regenwald von Killarney", "2025-10-04", "Kaum jemand erwartet in Irland einen Regenwald – aber genau so fühlt es sich unterhalb des Torc-Wasserfalls an. Alles ist mit Moos bedeckt, sogar die Baumstämme.\n\n> Tipp: Früh morgens kommen, dann hat man den Weg fast für sich allein.\n\nAuf dem Rückweg halte ich an einer alten Steinbrücke, unter der das Wasser zwischen schwarzen Felsen hindurchschießt.", ["img-11", "img-12"], ["torc-wasserfall", "galways-bridge"]),
      day("d3", "Ladies View und die N71", "2025-10-05", "Der Himmel ist grau, die Farben trotzdem unglaublich: rostrotes Farnkraut, gelbe Birkenblätter, silbernes Wasser. Am **Ladies View** stehen nur zwei andere Autos.\n\nWeiter Richtung Moll's Gap schlängelt sich die Straße an kleinen Seen vorbei. Hinter jeder Kurve möchte ich anhalten.", ["img-10", "img-13"], ["ladies-view", "looscaunagh-lough"]),
      day("d4", "Hinab ins Black Valley", "2025-10-06", "Heute scheint die Sonne. Vom Pass aus öffnet sich der Blick ins Black Valley – eines der letzten Täler Irlands, das erst in den 1970ern Strom bekam.\n\n## Moll's Gap\n\nAm Nachmittag wandere ich ein Stück über das Moor. Der Boden federt, überall Wasser, über mir Wolkenberge.", ["img-07", "img-14"], ["black-valley", "molls-gap"]),
    ],
    updatedAt: new Date().toISOString(),
  },
  {
    id: T2,
    slug: "beara-halbinsel",
    title: "Die Beara-Halbinsel",
    subtitle: "Steinkreise, Schafe und die Meerenge von Dursey",
    startDate: "2025-10-08",
    endDate: "2025-10-11",
    publishDate: "2025-11-16",
    status: "published",
    excerpt: "Abseits des Ring of Kerry: Lichtspiele über der Kenmare Bay, der Steinkreis von Uragh, der Healy Pass und das Ende der Welt am Dursey Sound.",
    intro:
      "Beara ist rauer, stiller und weniger besucht als der Ring of Kerry. Wer hier unterwegs ist, teilt sich die Straße eher mit Schafen als mit Reisebussen.",
    coverImageId: "img-04",
    regions: ["Kerry", "Cork"],
    days: [
      day("b1", "Licht über der Kenmare Bay", "2025-10-08", "Kurz vor Sonnenuntergang reißt die Wolkendecke auf. Lichtstrahlen fallen wie Scheinwerfer auf die Berge gegenüber – ich stehe am Ufer und vergesse fast, den Auslöser zu drücken.", ["img-02", "img-05"], ["kenmare-bay"]),
      day("b2", "Uragh – fünf Steine und ein Riese", "2025-10-09", "Der Weg zum Steinkreis ist schmal und führt an Lough Inchiquin vorbei. Oben auf der Kuppe stehen fünf Steine im Kreis, daneben ein drei Meter hoher Menhir.\n\nSeit über 3000 Jahren schauen sie auf dieses Tal. Ich setze mich ins Gras und bleibe eine Stunde.", ["img-04", "img-03"], ["uragh-stone-circle", "lough-inchiquin"]),
      day("b3", "Über den Healy Pass", "2025-10-10", "Serpentinen, Felsen, Moor – und Schafe mit bunten Farbmarkierungen, die mitten auf der Straße stehen und mich gelassen anschauen.\n\n- Langsam fahren, Schafe haben Vorfahrt\n- Ausweichbuchten nutzen\n- Immer eine Jacke dabeihaben", ["img-08", "img-06", "img-15"], ["healy-pass", "hochland-beara"]),
      day("b4", "Am Dursey Sound", "2025-10-11", "Ganz im Westen endet die Straße am Dursey Sound. Die Strömung zwischen Festland und Insel ist so stark, dass das Wasser zu kochen scheint. Ein Ort, an dem man sich klein fühlt – im besten Sinne.", ["img-09"], ["dursey-sound"]),
    ],
    updatedAt: new Date().toISOString(),
  },
  {
    id: T3,
    slug: "west-cork-baltimore",
    title: "West Cork: Baltimore & Sherkin Island",
    subtitle: "Ein Seezeichen, eine Klosterruine und viel Atlantik",
    startDate: "2025-10-12",
    endDate: "2025-10-14",
    publishDate: "2025-12-01",
    status: "published",
    excerpt: "Zum Abschluss an die Südküste: Wind am Baltimore Beacon, die Fähre nach Sherkin Island und kleine Buchten voller Licht.",
    intro: "Die letzten Tage verbringe ich in West Cork. Hier wird die Küste weicher, die Dörfer bunter – und der Atlantik ist trotzdem nie weit.",
    coverImageId: "img-18",
    regions: ["Cork"],
    days: [
      day("w1", "Am Baltimore Beacon", "2025-10-12", "Der Wind bläst so kräftig, dass ich mich gegen das weiße Seezeichen lehnen muss. Die Einheimischen nennen es **Lot's Wife**. Unten zieht ein Fischerboot in den Hafen.", ["img-16", "img-18", "img-20"], ["baltimore-beacon", "kueste-west-cork"]),
      day("w2", "Mit der Fähre nach Sherkin", "2025-10-13", "Zehn Minuten dauert die Überfahrt, dann steht man direkt vor der Ruine des Franziskanerklosters. Auf der Insel gibt es kaum Autos, dafür Ruhe, Vögel und Wege an der Küste entlang.", ["img-17", "img-19"], ["sherkin-friary"]),
    ],
    updatedAt: new Date().toISOString(),
  },
];

// ---------------------------------------------------------------- Seiten
const sec = (id, title, body, imageId = null) => ({ id, title, body, imageId });
const pages = {
  home: {
    title: "Willkommen auf irlandinsider.de",
    intro:
      "Seit meiner ersten Reise lässt mich diese Insel nicht mehr los: das Licht, das sich minütlich ändert, die Stille auf den Pässen, die Gespräche im Pub. Hier sammle ich meine Reisen, Fotos und Lieblingsorte – ganz persönlich, ohne Werbung und ohne Tracking.\n\nKomm mit und entdecke Irland so, wie ich es erlebt habe.",
    sections: [],
  },
  allgemeines: {
    title: "Irland – die grüne Insel",
    intro: "Ein persönlicher Überblick über Land und Leute, Geschichte, Kultur und all die Dinge, die Irland so besonders machen.",
    sections: [
      sec("land", "Land und Leute", "Die Insel ist geteilt: Die **Republik Irland** umfasst 26 Grafschaften, **Nordirland** mit sechs Grafschaften gehört zum Vereinigten Königreich. Zusammen leben auf der Insel rund sieben Millionen Menschen.\n\nWas mir am meisten auffällt: Zeit für ein Gespräch ist immer. Ob an der Tankstelle oder auf dem Wanderweg – man wird gegrüßt, gefragt, woher man kommt, und bekommt garantiert einen Tipp.", "img-17"),
      sec("landschaft", "Landschaft", "Grüne Weiden mit Steinmauern, braunes Moor, schroffe Klippen am Atlantik, stille Seen und überraschend hohe Berge – der Carrauntoohil in Kerry ist mit 1.038 m der höchste. Der Golfstrom sorgt für ein mildes Klima, in dem sogar Palmen und Rhododendren gedeihen.", "img-07"),
      sec("kultur", "Kultur", "Erzählen gehört in Irland zum Alltag. Das Land hat erstaunlich viele große Schriftsteller hervorgebracht, von Jonathan Swift über James Joyce bis Seamus Heaney. Dazu kommen Gaelic Football und Hurling – Sportarten, für die ganze Grafschaften auf die Straße gehen."),
      sec("geschichte", "Geschichte", "Steinkreise und Hügelgräber erzählen von Jahrtausenden Besiedlung. Es folgten Kelten, frühchristliche Klöster, Wikinger und Normannen, Jahrhunderte englischer Herrschaft, die Große Hungersnot ab 1845 und schließlich die Unabhängigkeit 1922. Überall im Land stößt man auf Ruinen, die diese Geschichte greifbar machen.", "img-04"),
      sec("musik", "Musik", "Traditionelle irische Musik lebt in den Pubs: Bei einer **Session** sitzen Musikerinnen und Musiker mit Fiddle, Flöte, Bodhrán und Gitarre zusammen und spielen einfach los. Zuhören ist ausdrücklich erwünscht – laut dazwischen reden eher nicht."),
      sec("essen", "Essen & Trinken", "Irish Stew, Seafood Chowder mit Brown Bread, frische Muscheln und Lachs, dazu kräftige Käse aus West Cork. Das berühmte Full Irish Breakfast hält bis zum Nachmittag. Und natürlich: ein frisch gezapftes Stout oder ein Glas Whiskey."),
      sec("sprache", "Sprache", "Amtssprachen sind Irisch (**Gaeilge**) und Englisch. Im Alltag spricht man fast überall Englisch, in den **Gaeltacht**-Gebieten an der Westküste hört man aber noch Irisch. Ortsschilder sind zweisprachig.\n\n- *Dia duit* – Hallo\n- *Go raibh maith agat* – Danke\n- *Sláinte* – Prost"),
      sec("wetter", "Wetter", "Vier Jahreszeiten an einem Tag sind keine Übertreibung. Es ist selten richtig kalt oder richtig heiß, dafür wechseln Sonne und Schauer ständig. Genau das sorgt für das berühmte Licht – und für Regenbögen."),
      sec("linksverkehr", "Linksverkehr", "Auf der ganzen Insel wird links gefahren. In der Republik gelten km/h, in Nordirland Meilen pro Stunde. Kreisverkehre werden im Uhrzeigersinn befahren, Vorfahrt hat, wer schon drin ist."),
      sec("besonderheiten", "Besonderheiten Irlands", "- Steckdosen vom Typ G (Adapter mitnehmen)\n- In der Republik zahlt man mit Euro, in Nordirland mit Pfund Sterling\n- Schafe haben auf kleinen Straßen gefühlt immer Vorfahrt\n- Notruf: 112 oder 999"),
    ],
  },
  infos: {
    title: "Nützliche Infos",
    intro: "Praktische Tipps aus meinen Reisen – ohne Gewähr, Preise und Regeln ändern sich. Bitte vor der Reise die offiziellen Seiten prüfen.",
    sections: [
      sec("anreise", "Anreise", "Am schnellsten geht es per Flugzeug, z. B. nach Dublin, Cork, Shannon oder Kerry. Wer das eigene Auto mitnehmen möchte, nimmt die Fähre über Frankreich oder Großbritannien.", "img-01"),
      sec("mietwagen", "Mietwagen", "Für die Westküste ist ein Auto fast unverzichtbar. Ein **kleines Auto** ist auf den engen Straßen Gold wert. Vollkasko ohne Selbstbeteiligung lohnt sich – Hecken und Steinmauern stehen sehr nah an der Fahrbahn.", "img-13"),
      sec("links", "Linksverkehr", "- Am Anfang bewusst langsam fahren\n- Beim Abbiegen: »Links ist eng, rechts ist weit«\n- Auf schmalen Straßen Ausweichbuchten nutzen und freundlich grüßen\n- Die Dubliner Ringautobahn M50 hat eine elektronische Maut ohne Schranke – bis zum nächsten Tag online bezahlen"),
      sec("faehren", "Fähren", "Verbindungen gibt es u. a. von Cherbourg nach Rosslare oder Dublin und von Holyhead nach Dublin. Zu den Inseln (z. B. Sherkin, die Aran Islands oder Skellig Michael) fahren kleine Fähren und Boote – bei Wind fallen sie auch mal aus."),
      sec("flughaefen", "Flughäfen", "- **Dublin** – größter Flughafen, viele Direktflüge\n- **Cork** – ideal für den Süden\n- **Shannon** – praktisch für Clare und Galway\n- **Kerry (Farranfore)** – klein und entspannt\n- **Knock** – für den Nordwesten"),
      sec("uebernachten", "Übernachtungen", "Mein Favorit sind **B&Bs**: persönlich, mit großem Frühstück und den besten Tipps der Gastgeber. Dazu gibt es Hotels, Hostels und Ferienhäuser. In der Hauptsaison früh buchen!"),
      sec("camping", "Camping", "Es gibt schöne Campingplätze, viele schließen aber im Winter. **Wildcampen** ist grundsätzlich nur mit Erlaubnis der Grundbesitzer erlaubt."),
      sec("wetter", "Wetter", "Regenjacke, Zwiebellook und feste Schuhe gehören ins Gepäck – egal zu welcher Jahreszeit. Für die Planung nutze ich die Vorhersage des irischen Wetterdienstes Met Éireann."),
      sec("reisezeit", "Beste Reisezeit", "Mai, Juni und September sind meine Favoriten: lange Tage, weniger Trubel. Der Oktober belohnt mit Herbstfarben und dramatischem Licht, Juli und August sind am vollsten."),
      sec("bezahlen", "Bezahlung", "Karte und kontaktloses Bezahlen funktionieren fast überall, auch für kleine Beträge. Etwas Bargeld ist für Honesty-Boxen, kleine Fähren oder Parkplätze praktisch."),
      sec("essen", "Essen & Trinken", "Pub Food ist meist gut und bodenständig. Mittags gibt es oft günstige Tagesgerichte. Leitungswasser kann man bedenkenlos trinken."),
      sec("pubs", "Pubs", "Bestellt wird an der Bar, Trinkgeld am Tresen ist unüblich. Wer eine Runde ausgegeben bekommt, gibt später selbst eine aus. Live-Musik gibt es oft erst ab 21:30 Uhr."),
      sec("apps", "Wichtige Apps & Webseiten", "- **Met Éireann** – Wetter und Unwetterwarnungen\n- **Discover Ireland** / **Discover Northern Ireland** – offizielle Tourismusseiten\n- **TFI** – Busse und Bahnen in der Republik\n- **Translink** – öffentlicher Verkehr in Nordirland\n- **eFlow** – Maut für die M50"),
    ],
  },
  impressum: {
    title: "Impressum",
    intro: "",
    sections: [
      sec("angaben", "Angaben gemäß § 5 DDG und § 18 Abs. 2 MStV", "[Vorname Nachname]\n[Straße Hausnummer]\n[PLZ Ort]\nDeutschland"),
      sec("kontakt", "Kontakt", "E-Mail: [kontakt@irlandinsider.de]"),
      sec("verantwortlich", "Verantwortlich für den Inhalt", "[Vorname Nachname], Anschrift wie oben."),
      sec("hinweis", "Hinweis", "irlandinsider.de ist eine private, nicht-kommerzielle Webseite. Alle Fotos und Texte stammen, sofern nicht anders angegeben, von mir und sind urheberrechtlich geschützt. Für Inhalte externer Links sind ausschließlich deren Betreiber verantwortlich."),
      sec("karten", "Kartendaten", "Kartendaten © OpenStreetMap-Mitwirkende, lizenziert unter der Open Database License (ODbL). Umrisse der Übersichtskarte: Natural Earth (gemeinfrei)."),
    ],
  },
  datenschutz: {
    title: "Datenschutzerklärung",
    intro: "Der Schutz deiner Daten ist mir wichtig. Diese Webseite verzichtet bewusst auf Tracking, Werbung, Analyse-Tools, Social-Media-Plugins und eingebettete Inhalte Dritter.",
    sections: [
      sec("verantwortlicher", "1. Verantwortlicher", "[Vorname Nachname], [Anschrift], E-Mail: [kontakt@irlandinsider.de]"),
      sec("hosting", "2. Hosting und Server-Logfiles", "Beim Aufruf der Webseite verarbeitet der Webserver technisch notwendige Daten (IP-Adresse, Datum und Uhrzeit, aufgerufene Seite, Browser-Typ, Referrer). Dies dient dem sicheren und stabilen Betrieb (Art. 6 Abs. 1 lit. f DSGVO). Die Logfiles werden nach spätestens [14] Tagen gelöscht.\n\nHoster: [Name und Anschrift des Hosters]. Mit dem Hoster besteht ein Vertrag zur Auftragsverarbeitung."),
      sec("cookies", "3. Cookies und lokaler Speicher", "Für Besucherinnen und Besucher werden **keine Cookies** gesetzt. Nur im passwortgeschützten Administrationsbereich wird ein technisch notwendiges Sitzungs-Cookie verwendet (§ 25 Abs. 2 TDDDG).\n\nWenn du auf der Kartenseite »Auswahl merken« wählst, wird diese Entscheidung im lokalen Speicher deines Browsers abgelegt (§ 25 Abs. 2 TDDDG, auf deinen ausdrücklichen Wunsch). Du kannst sie jederzeit über die Browsereinstellungen löschen."),
      sec("schriften", "4. Schriftarten", "Alle Schriftarten werden lokal von diesem Server geladen. Es findet keine Verbindung zu Google Fonts oder anderen Anbietern statt."),
      sec("karte", "5. Interaktive Karte (OpenStreetMap)", "Die interaktive Karte wird **erst nach deiner Einwilligung** per Klick geladen (Art. 6 Abs. 1 lit. a DSGVO). Dann werden Kartenkacheln von den Servern der OpenStreetMap Foundation (St John’s Innovation Centre, Cowley Road, Cambridge, CB4 0WS, Großbritannien) abgerufen; dabei wird deine IP-Adresse übertragen. Für das Vereinigte Königreich besteht ein Angemessenheitsbeschluss der EU-Kommission. Weitere Infos: [osmfoundation.org/wiki/Privacy_Policy](https://osmfoundation.org/wiki/Privacy_Policy).\n\nOhne Einwilligung siehst du eine lokal erzeugte Übersichtskarte, für die keine externen Daten geladen werden."),
      sec("kontaktaufnahme", "6. Kontakt per E-Mail", "Wenn du mir eine E-Mail schreibst, verarbeite ich deine Angaben ausschließlich zur Beantwortung deiner Anfrage (Art. 6 Abs. 1 lit. f DSGVO) und lösche sie, sobald sie nicht mehr benötigt werden."),
      sec("rechte", "7. Deine Rechte", "Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch sowie das Recht, eine erteilte Einwilligung jederzeit zu widerrufen. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren."),
      sec("stand", "Stand", "[Monat Jahr]. Hinweis: Diese Vorlage ersetzt keine Rechtsberatung – bitte vor Veröffentlichung an das tatsächliche Hosting anpassen."),
    ],
  },
};

const db = { version: 1, images, places, trips, pages };
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
console.log(`Fertig: ${images.length} Bilder, ${places.length} Orte, ${trips.length} Reisen → ${DB_FILE}`);
