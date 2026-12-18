/**
 * Adressen ohne „.html“ (seit 18.12.2026).
 *
 * Die Seiten liegen weiter als `methodik.html` usw. in dist/ – GitHub Pages
 * liefert sie unter `/methodik` wie unter `/methodik.html` aus (geprüft
 * 18.12.2026, beide 200). Verlinkt, kanonisiert und in die Sitemap
 * eingetragen wird nur noch die Form ohne Endung: Links mit „.html“ wirken
 * veraltet, und zwei Schreibweisen derselben Seite wären doppelter Inhalt.
 *
 * Läuft als letzter Build-Schritt über alles, was Adressen enthält: HTML,
 * JS-Bundle (React-Links), Sitemap, llms.txt und Feeds. Ersetzt werden nur
 * Namen von Seiten, die es in dist/ wirklich gibt, und nur relativ, ab der
 * Wurzel oder mit der eigenen Domain – Adressen anderer Websites mit
 * zufällig gleichem Dateinamen bleiben unberührt.
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const DOMAIN = 'https://tiermedizin-in-digital.org/';
const AUSNAHMEN = new Set(['index', '404']);

function alleDateien(dir, liste = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) alleDateien(p, liste);
    else liste.push(p);
  }
  return liste;
}

const seiten = readdirSync(DIST)
  .filter((e) => e.endsWith('.html'))
  .map((e) => e.slice(0, -5))
  .filter((n) => !AUSNAHMEN.has(n));

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const domain = esc(DOMAIN);
// Davor: eigene Domain, Anführungszeichen/Klammer/Gleich/Leerraum (relativ)
// oder deren Variante mit führendem „/“. Danach: Ende der Adresse.
const MUSTER = new RegExp(
  `(?<=${domain}|["'\`(=\\s>]|["'\`(=\\s>]/|^/|^)(${seiten.map(esc).join('|')})\\.html(?=[#?"'\\s)<,;\\\`\\]]|$)`,
  'gm',
);

export function ohneEndung(text) {
  return text.replace(MUSTER, '$1');
}

const ENDUNGEN = /\.(html|js|xml|txt|json|webmanifest)$/;
let dateien = 0;
let treffer = 0;
for (const datei of alleDateien(DIST)) {
  if (!ENDUNGEN.test(datei)) continue;
  const alt = readFileSync(datei, 'utf8');
  let n = 0;
  const neu = alt.replace(MUSTER, (_, name) => (n++, name));
  if (n) {
    writeFileSync(datei, neu, 'utf8');
    dateien++;
    treffer += n;
  }
}
console.log(`Saubere Adressen: ${treffer} Verweise in ${dateien} Dateien ohne „.html“.`);
