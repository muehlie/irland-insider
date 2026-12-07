import { feature } from "topojson-client";
import fs from "node:fs";
const topo = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const land = feature(topo, topo.objects.land);
const polys = [];
for (const f of land.features) {
  const g = f.geometry;
  const list = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  for (const p of list) {
    const ring = p[0];
    const inIre = ring.every(([x, y]) => x > -11 && x < -5.3 && y > 51.2 && y < 55.6);
    if (inIre && ring.length > 8) polys.push(ring);
  }
}
// projection
const W = 1000, lon0 = -10.7, lon1 = -5.3, lat0 = 51.35, lat1 = 55.45;
const k = Math.cos((53.4 * Math.PI) / 180);
const sx = W / ((lon1 - lon0) * k);
const H = Math.round((lat1 - lat0) * sx);
const proj = ([x, y]) => [((x - lon0) * k * sx).toFixed(1), ((lat1 - y) * sx).toFixed(1)];
const d = polys.map(r => "M" + r.map(p => proj(p).join(",")).join("L") + "Z").join("");
fs.writeFileSync(process.argv[3], `// Generated from Natural Earth (public domain) via world-atlas – scripts/ireland-path.mjs
export const IRELAND_VIEWBOX = { width: ${W}, height: ${H} };
export const IRELAND_BOUNDS = { lon0: ${lon0}, lon1: ${lon1}, lat0: ${lat0}, lat1: ${lat1}, k: ${k}, scale: ${sx} };
export const IRELAND_PATH = ${JSON.stringify(d)};
`);
console.log(polys.length, H, d.length);
