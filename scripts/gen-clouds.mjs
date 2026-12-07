// Erzeugt die Wolkenebenen der Start-Animation als WebP mit Transparenz (einmalig, Ergebnis liegt in public/hero)
import sharp from "sharp";
const W = 2400, H = 1400;
const layer = (seed, freq, oct, cut, mask, tint = "#ffffff", shade = "#c9d3dc") => `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
 <defs>
  <filter id="c" x="0" y="0" width="100%" height="100%">
   <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${oct}" seed="${seed}" result="n"/>
   <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  ${cut[0]} 0 0 0 ${cut[1]}" result="a"/>
   <feGaussianBlur in="a" stdDeviation="3" result="b"/>
   <feDiffuseLighting in="n" lighting-color="${tint}" surfaceScale="4" result="l"><feDistantLight azimuth="235" elevation="38"/></feDiffuseLighting>
   <feComponentTransfer in="l" result="lb"><feFuncR type="linear" slope="1.35" intercept="0.12"/><feFuncG type="linear" slope="1.35" intercept="0.12"/><feFuncB type="linear" slope="1.3" intercept="0.16"/></feComponentTransfer>
   <feComposite in="lb" in2="b" operator="in"/>
  </filter>
  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">${mask}</linearGradient>
  <mask id="m"><rect width="100%" height="100%" fill="url(#g)"/></mask>
 </defs>
 <rect width="100%" height="100%" fill="${shade}" filter="url(#c)" mask="url(#m)"/>
</svg>`;
const jobs = [
  ["cloud-sea", layer(7, "0.0016 0.0045", 6, [4.2, -1.2], `<stop offset="0" stop-color="#000"/><stop offset=".32" stop-color="#555"/><stop offset=".5" stop-color="#fff"/>`)],
  ["cloud-mid", layer(21, "0.0022 0.0038", 5, [4.4, -1.8], `<stop offset="0" stop-color="#000"/><stop offset=".25" stop-color="#fff"/><stop offset=".85" stop-color="#fff"/><stop offset="1" stop-color="#000"/>`)],
  ["cloud-near", layer(43, "0.0012 0.0022", 5, [4.0, -1.1], `<stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff"/>`)],
  ["cloud-wisps", layer(88, "0.0009 0.006", 4, [4.0, -2.3], `<stop offset="0" stop-color="#000"/><stop offset=".3" stop-color="#fff"/><stop offset=".7" stop-color="#fff"/><stop offset="1" stop-color="#000"/>`)],
];
for (const [name, svg] of jobs) {
  for (const w of [1200, 2400]) {
    await sharp(Buffer.from(svg)).resize(w).webp({ quality: 72, alphaQuality: 80 }).toFile(`public/hero/${name}-${w}.webp`);
  }
  console.log(name);
}
