// Erzeugt die Fotoebenen der Start-Animation aus eigenen Fotos (public/hero)
// Aufruf: node scripts/gen-hero.mjs   – Quellen über HERO_* unten anpassen.
// Tipp: Für große Bildschirme Originale mit mind. 2400 px Breite verwenden.
import sharp from "sharp";

const HERO = {
  aerial: "seed/images/1.jpg", // Szene 4: Felder aus der Luft
  coast: "seed/images/9.jpg", // Szene 5: Küste & grüne Hänge
  landing: "seed/images/7.jpg", // Szene 6: Landung in der Landschaft
};

for (const [name, src] of Object.entries(HERO)) {
  for (const w of [960, 1920]) {
    const img = sharp(src).rotate().resize({ width: w, kernel: "lanczos3" });
    await img.clone().avif({ quality: 50 }).toFile(`public/hero/${name}-${w}.avif`);
    await img.clone().webp({ quality: 76 }).toFile(`public/hero/${name}-${w}.webp`);
  }
  console.log("hero", name);
}
