/**
 * Erzeugt die klickbare PDF-Fassung der Marktübersicht aus dem SVG.
 *
 * Wunsch 18.12.2026, nach dem Vorbild der klickbaren PDF-Fassung der
 * Digitale Praxis Solution Map: Ein Klick auf ein Logo öffnet die Website des
 * Anbieters. Die Links stehen schon im SVG (scripts/gen-grafik.mjs, Funktion
 * `verlinkt`); hier wird daraus ein PDF mit echten Link-Flächen.
 *
 * Eingebettete SVG-Logos werden vorher in PNG gewandelt – svg-to-pdfkit setzt
 * nur Raster- und JPEG-Bilder. Schrift: Helvetica aus dem PDF-Standard, damit
 * die Datei klein bleibt und überall gleich aussieht.
 *
 * Läuft nach gen-grafik.mjs. Aufruf: node scripts/gen-pdf.mjs
 */
import { createWriteStream, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';
import SVGtoPDF from 'svg-to-pdfkit';
import sharp from 'sharp';
import { EDITION } from '../src/config/edition.ts';
import { providers } from '../src/data/providers.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASIS = join(ROOT, 'public', 'downloads', 'digitale-tierarztpraxis-marktuebersicht');

// svg-to-pdfkit erkennt Fettschrift nur am Wort „bold“, nicht an „700“ – sonst wären alle Titel mager.
let svg = readFileSync(`${BASIS}.svg`, 'utf8').replace(/font-weight="(?:600|700|800)"/g, 'font-weight="bold"');

// SVG-Logos als PNG einbetten (je Logo einmal, 600 px breit – scharf beim Zoomen).
const svgLogos = [...new Set(svg.match(/data:image\/svg\+xml;base64,[A-Za-z0-9+/=]+/g) ?? [])];
for (const uri of svgLogos) {
  const roh = Buffer.from(uri.split(',')[1], 'base64');
  const png = await sharp(roh, { density: 300 }).resize({ width: 600, withoutEnlargement: false }).png().toBuffer();
  svg = svg.split(uri).join(`data:image/png;base64,${png.toString('base64')}`);
}

const breite = Number(svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)[1]);
const hoehe = Number(svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)[2]);
// 1 Bildeinheit = 0,75 pt (wie 96 dpi auf 72 dpi): Die Seite ist so groß wie das Bild am Bildschirm.
const SKALA = 0.75;

const doc = new PDFDocument({
  size: [breite * SKALA, hoehe * SKALA],
  margin: 0,
  info: {
    Title: `Die digitale Tierarztpraxis – Marktübersicht (${EDITION})`,
    Author: 'Thomas Freimoser',
    Subject: `${providers.length} digitale Lösungen für Tierarztpraxen im DACH-Raum, alphabetisch, ohne Rangfolge. Klick auf ein Logo öffnet die Website des Anbieters.`,
    Keywords: 'Tierarztpraxis, Digitalisierung, Marktübersicht, Praxissoftware, Tiermedizin',
    Creator: 'tiermedizin-in-digital.org',
  },
});
const ziel = `${BASIS}.pdf`;
const fertig = new Promise((resolve, reject) => {
  const strom = createWriteStream(ziel);
  strom.on('finish', resolve);
  strom.on('error', reject);
  doc.pipe(strom);
});

let links = 0;
SVGtoPDF(doc, svg, 0, 0, {
  width: breite * SKALA,
  height: hoehe * SKALA,
  assumePt: false,
  fontCallback: (familie, fett, kursiv) => (fett ? (kursiv ? 'Helvetica-BoldOblique' : 'Helvetica-Bold') : kursiv ? 'Helvetica-Oblique' : 'Helvetica'),
  warningCallback: (w) => {
    if (!/font|Font/.test(w)) console.warn(`  PDF-Hinweis: ${w}`);
  },
});
links = (svg.match(/<a href=/g) ?? []).length;
doc.end();
await fertig;

const groesse = (readFileSync(ziel).length / 1024 / 1024).toFixed(1);
console.log(`Klickbares PDF erzeugt: ${links} verlinkte Logos, ${groesse} MB\n  downloads/digitale-tierarztpraxis-marktuebersicht.pdf`);
