/**
 * Ogham – die frühmittelalterliche irische Schrift der Grenz- und Grabsteine.
 * Zeichnet ein Wort als echte Ogham-Inschrift: Striche an einer Stammlinie,
 * waagerecht von links nach rechts gelesen (Beith-Gruppe unterhalb, Huath-Gruppe oberhalb,
 * Muin-Gruppe schräg durch die Linie, Vokale als kurze Kerben quer über der Linie).
 */
const GROUPS: [string[], "below" | "above" | "across" | "notch"][] = [
  [["b", "l", "f", "s", "n"], "below"],
  [["h", "d", "t", "c", "q"], "above"],
  [["m", "g", "ng", "z", "r"], "across"],
  [["a", "o", "u", "e", "i"], "notch"],
];

const ALIAS: Record<string, string> = { k: "c", p: "b", v: "f", w: "f", y: "i", j: "g", x: "cs", ä: "a", ö: "o", ü: "u", ß: "s" };

type Glyph = { kind: "below" | "above" | "across" | "notch"; n: number };

function toGlyphs(text: string): (Glyph | null)[] {
  const s = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[kpvwyjxäöüß]/g, (c) => ALIAS[c] ?? c);
  const out: (Glyph | null)[] = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] === " ") {
      out.push(null);
      continue;
    }
    const two = s.slice(i, i + 2);
    const letter = two === "ng" ? two : s[i];
    for (const [letters, kind] of GROUPS) {
      const n = letters.indexOf(letter);
      if (n >= 0) {
        out.push({ kind, n: n + 1 });
        if (letter === "ng") i++;
        break;
      }
    }
  }
  return out;
}

const STROKE_GAP = 4;
const LETTER_GAP = 9;
const WORD_GAP = 16;

export function Ogham({ text, className = "", strokeWidth = 1.6 }: { text: string; className?: string; strokeWidth?: number }) {
  const glyphs = toGlyphs(text);
  const H = 28;
  const mid = H / 2;
  const parts: string[] = [];
  let x = 12; // Platz für die Anfangsmarke

  for (const g of glyphs) {
    if (!g) {
      x += WORD_GAP;
      continue;
    }
    for (let k = 0; k < g.n; k++) {
      const px = x + k * STROKE_GAP;
      if (g.kind === "below") parts.push(`M${px} ${mid}V${mid + 10}`);
      if (g.kind === "above") parts.push(`M${px} ${mid}V${mid - 10}`);
      if (g.kind === "across") parts.push(`M${px - 3} ${mid + 9}L${px + 3} ${mid - 9}`);
      if (g.kind === "notch") parts.push(`M${px} ${mid - 3.5}V${mid + 3.5}`);
    }
    x += (g.n - 1) * STROKE_GAP + LETTER_GAP;
  }
  const W = x + 6;
  // Federmarken ᚛ … ᚜ an Anfang und Ende
  const feathers = `M2 ${mid - 5}L8 ${mid}L2 ${mid + 5}M${W - 2} ${mid - 5}L${W - 8} ${mid}L${W - 2} ${mid + 5}`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={className}
      style={{ aspectRatio: `${W} / ${H}` }}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      role="img"
      aria-label={`Ogham-Inschrift: ${text}`}
    >
      <title>{`Ogham: ${text}`}</title>
      <path d={`M8 ${mid}H${W - 8}`} />
      <path d={feathers} />
      <path d={parts.join("")} />
    </svg>
  );
}
