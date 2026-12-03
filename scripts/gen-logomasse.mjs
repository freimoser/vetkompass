/**
 * Seitenmaße aller Logos, damit jedes <img> width/height trägt und der Browser
 * den Platz reserviert, bevor das Bild geladen ist (Lighthouse „unsized
 * images“, SEO-Audit 03.12.2026: 51 Logos ohne Maße).
 *
 * Ausgabe: src/data/logoMasse.ts – erzeugt, nicht von Hand pflegen.
 */
import { readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ORDNER = join(ROOT, 'public', 'logos');
const masse = {};
for (const datei of readdirSync(ORDNER).sort()) {
  if (!/\.(png|jpe?g|webp|svg|gif)$/i.test(datei)) continue;
  try {
    const m = await sharp(join(ORDNER, datei)).metadata();
    if (m.width && m.height) masse[`logos/${datei}`] = [m.width, m.height];
  } catch {
    /* nicht lesbar: ohne Maße, das <img> funktioniert trotzdem */
  }
}
writeFileSync(
  join(ROOT, 'src', 'data', 'logoMasse.ts'),
  `/** Erzeugt von scripts/gen-logomasse.mjs – nicht von Hand ändern. */\n` +
    `export const LOGO_MASSE: Record<string, [number, number]> = ${JSON.stringify(masse, null, 2)};\n`,
  'utf8',
);
console.log(`Logomaße: ${Object.keys(masse).length} Dateien.`);
