/**
 * Erzeugt das Video zur Statistikseite aus src/data/statistiken.ts.
 * Bild für Bild als SVG (sharp), zusammengesetzt mit ffmpeg. Läuft von Hand
 * (`node scripts/gen-video.mjs`), nicht im Build: Der Build-Server hat kein
 * ffmpeg, das Ergebnis liegt deshalb unter public/videos/ im Repository.
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { STATISTIKEN, VIDEO } from '../src/data/statistiken.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FPS = 25, B = 1920, H = 1080;
const SZENEN = ['ki-nutzung-nordamerika', 'telemedizin-recht-tieraerzte', 'digitaler-kontakt-tierhalter', 'zahlungsbereitschaft-telemedizin']
  .map((id) => {
    const s = STATISTIKEN.find((x) => x.id === id);
    if (!s) throw new Error(`Statistik ${id} fehlt`);
    return s;
  });
const TITEL = 2.5, SZENE = 5, ENDE = VIDEO.sekunden - TITEL - SZENE * SZENEN.length;
const QUELLE = {
  'ki-nutzung-nordamerika': 'Digitail und AAHA 2026',
  'telemedizin-recht-tieraerzte': 'Becker et al., Frontiers in Veterinary Science 2023',
  'digitaler-kontakt-tierhalter': 'Karsch et al., Frontiers in Veterinary Science 2026',
  'zahlungsbereitschaft-telemedizin': 'Karsch et al., Frontiers in Veterinary Science 2026',
};
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const umbruch = (t, n) => t.split(' ').reduce((z, w) => {
  if ((`${z.at(-1)} ${w}`).trim().length > n) z.push(w); else z[z.length - 1] = `${z.at(-1)} ${w}`.trim();
  return z;
}, ['']);
const text = (x, y, t, g, farbe = '#0f1419', extra = '') => `<text x="${x}" y="${y}" font-size="${g}" fill="${farbe}" ${extra}>${esc(t)}</text>`;
const sanft = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
const rahmen = (inhalt) => `<svg xmlns="http://www.w3.org/2000/svg" width="${B}" height="${H}" font-family="Helvetica Neue, Helvetica, Arial, sans-serif"><rect width="${B}" height="${H}" fill="#f7fbfe"/><rect width="${B}" height="14" fill="#176595"/>${inhalt}</svg>`;

function bild(sek) {
  if (sek < TITEL) {
    return rahmen(`${text(140, 430, 'TIERMEDIZIN IN DIGITAL', 36, '#176595', 'font-weight="700" letter-spacing="5"')}${text(140, 560, 'Die digitale Tierarztpraxis', 104, '#0f1419', 'font-weight="700"')}${text(140, 680, 'in Zahlen', 104, '#0f1419', 'font-weight="700"')}`);
  }
  const i = Math.floor((sek - TITEL) / SZENE);
  if (i >= SZENEN.length) {
    return rahmen(`${text(140, 520, 'Alle Zahlen mit Quelle und CSV:', 60, '#333c45')}${text(140, 640, 'tiermedizin-in-digital.org/zahlen', 92, '#176595', 'font-weight="700"')}`);
  }
  const s = SZENEN[i], t = sek - TITEL - i * SZENE;
  let y = 170;
  let svg = '';
  for (const z of umbruch(s.titel, 44)) { svg += text(140, y, z, 72, '#0f1419', 'font-weight="700"'); y += 88; }
  svg += text(140, y - 6, `${s.land}, ${s.zeitraum}`, 38, '#5b6874');
  y += 90;
  const hoehe = Math.min(190, (920 - y) / s.werte.length);
  s.werte.forEach((w, k) => {
    const anteil = sanft((t - 0.3 - k * 0.25) / 1.3);
    const v = w.wert * anteil, yy = y + k * hoehe;
    const zahl = v.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    svg += text(140, yy, w.name, 40, '#333c45') + `<rect x="140" y="${yy + 20}" width="1330" height="66" rx="8" fill="#dceffa"/><rect x="140" y="${yy + 20}" width="${Math.max(1, 13.3 * v)}" height="66" rx="8" fill="#176595"/>` + text(1510, yy + 75, `${zahl} %`, 66, '#0f1419', 'font-weight="700"');
  });
  svg += text(140, 1025, `Quelle: ${QUELLE[s.id]} · tiermedizin-in-digital.org`, 30, '#5b6874');
  return rahmen(svg);
}

mkdirSync(join(ROOT, 'public/videos'), { recursive: true });
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${B}x${H}`, '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(ROOT, 'public', VIDEO.datei)], { stdio: ['pipe', 'inherit', 'inherit'] });
const fertig = new Promise((ok, nein) => ff.on('close', (c) => (c ? nein(new Error(`ffmpeg ${c}`)) : ok())));
const rgb = (sek) => sharp(Buffer.from(bild(sek))).removeAlpha().raw().toBuffer();
let letztes, puffer;
const gesamt = VIDEO.sekunden * FPS;
for (let n = 0; n < gesamt; n++) {
  const svg = bild(n / FPS);
  if (svg !== letztes) { puffer = await rgb(n / FPS); letztes = svg; }
  if (!ff.stdin.write(puffer)) await new Promise((r) => ff.stdin.once('drain', r));
}
ff.stdin.end();
await fertig;
await sharp(Buffer.from(bild(TITEL + 4))).png({ palette: true }).toFile(join(ROOT, 'public', VIDEO.poster));
console.log(`${VIDEO.datei}: ${VIDEO.sekunden} s, ${ENDE} s Abspann`);
