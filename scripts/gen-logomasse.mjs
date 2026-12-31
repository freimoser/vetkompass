/**
 * Seitenmaße aller Logos, damit jedes <img> width/height trägt und der Browser
 * den Platz reserviert, bevor das Bild geladen ist (Lighthouse „unsized
 * images“, SEO-Audit 03.12.2026: 51 Logos ohne Maße).
 *
 * Ausgabe: src/data/logoMasse.ts – erzeugt, nicht von Hand pflegen.
 */
import { mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ORDNER = join(ROOT, 'public', 'logos');
const masse = {};
/*
  Verkleinerte WebP-Fassung für die Karte (SEO-Audit 30.12.2026). Eine Kachel
  zeigt Logos höchstens 56 px hoch, 400 × 168 px reichen für scharfe
  Bildschirme. Nur wenn sie wirklich kleiner ist; Detailansicht, PDF und
  Grafik nehmen weiter das Original.
*/
const KLEIN = join(ORDNER, 'klein');
mkdirSync(KLEIN, { recursive: true });
const klein = {};
for (const datei of readdirSync(ORDNER).sort()) {
  if (!/\.(png|jpe?g|webp|svg|gif)$/i.test(datei)) continue;
  try {
    const m = await sharp(join(ORDNER, datei)).metadata();
    if (m.width && m.height) masse[`logos/${datei}`] = [m.width, m.height];
    if (!/\.svg$/i.test(datei)) {
      const bild = await sharp(join(ORDNER, datei))
        .resize({ width: 400, height: 168, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 88, alphaQuality: 95, effort: 6 })
        .toBuffer();
      if (bild.length < statSync(join(ORDNER, datei)).size) {
        const name = datei.replace(/\.\w+$/, '.webp');
        writeFileSync(join(KLEIN, name), bild);
        klein[`logos/${datei}`] = `logos/klein/${name}`;
      }
    }
  } catch {
    /* nicht lesbar: ohne Maße, das <img> funktioniert trotzdem */
  }
}
writeFileSync(
  join(ROOT, 'src', 'data', 'logoMasse.ts'),
  `/** Erzeugt von scripts/gen-logomasse.mjs – nicht von Hand ändern. */\n` +
    `export const LOGO_MASSE: Record<string, [number, number]> = ${JSON.stringify(masse, null, 2)};\n\n` +
    `/** Kleine WebP-Fassung für die Kacheln; fehlt sie, gilt das Original. */\n` +
    `export const LOGO_KLEIN: Record<string, string> = ${JSON.stringify(klein, null, 2)};\n`,
  'utf8',
);
console.log(`Logomaße: ${Object.keys(masse).length} Dateien, ${Object.keys(klein).length} als kleines WebP.`);
