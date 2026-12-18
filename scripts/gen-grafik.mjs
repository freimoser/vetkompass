/**
 * Erzeugt die herunterladbare Marktübersicht als Bild – aus den Daten.
 *
 * Der Anlass: Die bisherige Datei war von Hand gebaut und blieb beim Stand von
 * 35 Anbietern stehen, während die Seite längst 51 führte. Ein Bild, das
 * jemand herunterlädt und weitergibt, ist die Fassung, die im Umlauf bleibt –
 * es darf nicht die veraltete sein. Deshalb entsteht es jetzt bei jedem Build
 * neu, und `scripts/check-launch.mjs` bricht ab, wenn die Anbieterzahl im Bild
 * nicht zu den Daten passt.
 *
 * Ausgabe:
 *  - `public/downloads/<name>.svg`  – die Quelle, scharf in jeder Größe
 *  - `public/downloads/<name>.png`  – 3840 px breit (doppelt), zum Hineinzoomen
 *  - `public/og/marktuebersicht.png` – dasselbe Bild als Social-Vorschau
 *
 * Ohne `sharp` entsteht nur das SVG, und der Download verweist darauf. Das ist
 * kein Fehlerfall: Ein SVG lässt sich überall öffnen und ist schärfer. Für
 * LinkedIn und Präsentationen ist das PNG aber das brauchbarere Format,
 * deshalb ist `sharp` im Projekt als Entwicklungsabhängigkeit eingetragen.
 *
 * Aufruf: node scripts/gen-grafik.mjs
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { providers } from '../src/data/providers.ts';
import { categories, feldNr, PHASEN } from '../src/data/categories.ts';
import { MARKE } from '../src/config/verbund.ts';
import { EDITION } from '../src/config/edition.ts';
import { BILDFORMATE, BILDSTEMPEL } from '../src/config/bildstempel.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(ROOT, 'public');
const BASISNAME = 'digitale-tierarztpraxis-marktuebersicht';

const AUTOR = 'Thomas Freimoser';
const ROLLE = 'Experte für digitale Tiermedizin';

/* ================================================================== */
/* Maße                                                               */
/* ================================================================== */

const W = 1920;
const PAD = 56;
const KOPF = 168;
const FUSS = 78;

const KARTEN_GAP = 24;
const KARTEN_PAD = 18;
const KACHEL_GAP = 10;

const FARBE = {
  ink: '#0f1419',
  soft: '#333c45',
  muted: '#5b6874',
  brand: '#1a7eb8',
  brandHell: '#7cc3e8',
  linie: '#dceffa',
  kartenRand: '#cfe7f7',
  hintergrund: '#f4fafd',
};

/*
  Schriftstapel mit DejaVu Sans vorn: Der Rasterer auf dem Build-Server kennt
  Helvetica und Arial nicht, DejaVu ist dort vorhanden. Lokal auf macOS greift
  der zweite Eintrag. Beides ist lesbar, die Zeilenumbrüche können minimal
  abweichen.
*/
const SCHRIFT = "'DejaVu Sans','Helvetica Neue',Arial,sans-serif";

const esc = (v) =>
  String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ================================================================== */
/* Textumbruch                                                        */
/* ================================================================== */

/*
  SVG bricht Text nicht selbst um. Die Breitenschätzung ist bewusst grob –
  sie muss nur verhindern, dass eine Zeile aus dem Kasten läuft. Großbuchstaben
  und Sperrung brauchen mehr Platz, deshalb der Zuschlag über `faktor`.
*/
function umbruch(text, maxBreite, groesse, faktor = 0.55) {
  const proZeichen = groesse * faktor;
  const maxZeichen = Math.max(4, Math.floor(maxBreite / proZeichen));
  /*
    Getrennt wird an Leerzeichen und nach Bindestrichen. Ohne Letzteres blieb
    „Tierarzneimittel-Kompendium“ ein Stück und lief über die Kachel hinaus.
  */
  const stuecke = [];
  for (const wort of String(text).split(/\s+/)) {
    wort.split(/(?<=-)/).forEach((teil, i) => stuecke.push({ teil, angehaengt: i > 0 }));
  }
  const zeilen = [];
  let aktuell = '';
  for (const { teil, angehaengt } of stuecke) {
    const versuch = aktuell ? (angehaengt ? `${aktuell}${teil}` : `${aktuell} ${teil}`) : teil;
    if (versuch.length <= maxZeichen) {
      aktuell = versuch;
    } else {
      if (aktuell) zeilen.push(aktuell);
      aktuell = teil;
    }
  }
  if (aktuell) zeilen.push(aktuell);
  return zeilen;
}

/* ================================================================== */
/* Logos als Daten einbetten                                          */
/* ================================================================== */

const MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

const cache = new Map();

/** Liest eine Logodatei als data-URI. Fehlt sie, kommt null zurück. */
function datenUri(pfad) {
  if (!pfad) return null;
  if (cache.has(pfad)) return cache.get(pfad);
  const voll = join(PUBLIC, pfad);
  const typ = MIME[extname(pfad).toLowerCase()];
  let ergebnis = null;
  if (typ && existsSync(voll)) {
    ergebnis = `data:${typ};base64,${readFileSync(voll).toString('base64')}`;
  }
  cache.set(pfad, ergebnis);
  return ergebnis;
}

/* ================================================================== */
/* Formate, die der Rasterer nicht einbetten kann                     */
/* ================================================================== */

/*
  Der SVG-Rasterer von sharp stellt eingebettetes WebP und GIF nicht dar – die
  Kachel bleibt dann einfach leer, ohne Fehlermeldung. So fehlte AnimalChat in
  zwei Fassungen der Grafik, bevor es jemand bemerkte.

  Deshalb werden diese Formate vorab in PNG umgewandelt und im Zwischenspeicher
  hinterlegt. Die Website behält ihre Originaldateien; Browser können WebP.
*/
let sharpModul = null;
try {
  sharpModul = (await import('sharp')).default;
} catch {
  // Ohne sharp entsteht nur das SVG – und im Browser funktioniert WebP.
}

const alleLogos = new Set(
  providers.flatMap((p) => [p.logo, ...Object.values(p.variants ?? {}).map((v) => v.logo)]).filter(Boolean),
);
const umgewandelt = [];

/*
  Seitenverhältnis je Logo – für den Flächenausgleich beim Zeichnen.
  Rasterlogos werden außerdem auf ihren Inhalt zugeschnitten: Die meisten
  Dateien tragen 10–25 % Rand, manche (Vetnio) über die Hälfte. Mit Rand
  wirkt dasselbe Logo in derselben Kachel kleiner als sein Nachbar ohne.
  Die Website behält die Originale.
*/
const seitenverh = new Map();
for (const pfad of alleLogos) {
  const voll = join(PUBLIC, pfad);
  if (!existsSync(voll)) continue;
  if (/\.svg$/i.test(pfad)) {
    const kopf = readFileSync(voll, 'utf8').match(/<svg[^>]*>/)?.[0] ?? '';
    const vb = kopf.match(/viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/);
    const b = vb ? +vb[1] : parseFloat(kopf.match(/\swidth="([\d.]+)/)?.[1]);
    const h = vb ? +vb[2] : parseFloat(kopf.match(/\sheight="([\d.]+)/)?.[1]);
    if (b > 0 && h > 0) seitenverh.set(pfad, b / h);
    continue;
  }
  if (!sharpModul) continue;
  /*
    Nur weißen oder transparenten Rand abschneiden. Bei einem Logo auf einer
    Farbfläche (Vetnio: grüne Kachel) ist die Fläche Teil des Logos – der
    Zuschnitt nahm ihr den Innenabstand, und die Schrift stieß an die Kante.
  */
  const ecke = await sharpModul(voll).ensureAlpha().extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
  const randLeer = ecke[3] < 20 || (ecke[0] > 235 && ecke[1] > 235 && ecke[2] > 235);
  const { data, info } = await (randLeer ? sharpModul(voll).trim({ threshold: 10 }) : sharpModul(voll))
    .png()
    .toBuffer({ resolveWithObject: true })
    .catch(() => sharpModul(voll).png().toBuffer({ resolveWithObject: true }));
  cache.set(pfad, `data:image/png;base64,${data.toString('base64')}`);
  seitenverh.set(pfad, info.width / info.height);
  if (/\.(webp|gif)$/i.test(pfad)) umgewandelt.push(pfad);
}

/* ================================================================== */
/* Layout-Engine                                                      */
/* ================================================================== */

/*
  Wie die Engine vorgeht – und warum in dieser Reihenfolge.

  Die erste Fassung übernahm die Spaltenzuordnung der Website stur. Das ergab
  einen schmalen, überlangen Turm links (Kategorie 10 unter 1, 3 und 5), neben
  dem rechts ein Drittel der Fläche leer blieb. Beim Reinzoomen waren die
  Logos zu klein, weil der Platz nicht dort war, wo die Logos standen.

  Jetzt in vier Schritten:

   1. Messen    – jede Kategorie weiß, wie hoch sie bei gegebener Breite und
                  Kachelhöhe wird.
   2. Packen    – Kategorien in ihre Bahnen: links zwei, Mitte eine, rechts
                  eine. Links reihum, damit die Reihenfolge der Website gilt.
   3. Bänder    – Solange eine Bahn deutlich länger ist als die übrigen, prüft
                  die Engine, ob ihre unterste Karte als Band über die volle
                  Breite kürzer wird. Ein Band legt die Logos nebeneinander
                  statt übereinander – bei sieben Logos eine Reihe statt vier.
                  Übernommen wird der Schritt nur, wenn das Gesamtbild dadurch
                  kürzer wird. Kein fest verdrahteter Sonderfall: Kommt eine
                  elfte Kategorie dazu, entscheidet die Engine neu.
   4. Angleichen – Kürzere Bahnen wachsen, bis alle auf derselben Linie enden.
                  Der Zuwachs geht in die Kachelhöhe, also in die Logos, nicht
                  in Leerraum. Gedeckelt, damit kein Logo aufgebläht wirkt; was
                  darüber hinaus fehlt, streckt die letzte Karte der Bahn.
*/

const KACHEL_H_BASIS = 60;
const KACHEL_H_MAX = 96;
const BAND_KACHEL_H = 78;
const BAND_KOPF_B = 400;
const BAND_KACHEL_MIN_B = 150;
const UNTERGRUPPE_KOPF = 30;
const GRUPPEN_ABSTAND = 16;
/** Platz rechts im Kartenkopf für die Anzahl der Lösungen. */
const ZAHL_B = 38;

const alphabetisch = (a, b) => a.name.localeCompare(b.name, 'de', { sensitivity: 'base' });
const labelFor = (p, id) => p.variants?.[id]?.label ?? p.name;
const logoFor = (p, id) => p.variants?.[id]?.logo ?? p.logo;

/**
 * Die Einträge einer Kategorie, aufgeteilt in Hauptgruppe und Untergruppen.
 *
 * Gleiche Regel wie auf der Website (`src/lib/market.ts`): Ein Anbieter, der
 * einer Untergruppe der Kategorie angehört, erscheint nur dort, nicht
 * zusätzlich in der Hauptgruppe. Die erste Fassung der Grafik hat das
 * ignoriert und die PIMS-Add-ons unter die Praxissoftware gemischt.
 */
function gruppenVon(kategorie) {
  const eintrag = (p) => ({
    link: p.website,
    label: labelFor(p, kategorie.id),
    uri: datenUri(logoFor(p, kategorie.id)),
    verh: seitenverh.get(logoFor(p, kategorie.id)),
  });
  const alle = providers.filter((p) => p.categories.includes(kategorie.id)).sort(alphabetisch);
  const untergruppen = kategorie.subgroups ?? [];
  const ids = new Set(untergruppen.map((u) => u.id));

  const gruppen = [
    { titel: null, eintraege: alle.filter((p) => !p.subgroups?.some((s) => ids.has(s))).map(eintrag) },
  ];
  for (const u of untergruppen) {
    const drin = alle.filter((p) => p.subgroups?.includes(u.id)).map(eintrag);
    if (drin.length > 0) gruppen.push({ titel: u.title, eintraege: drin });
  }
  return gruppen.filter((g) => g.eintraege.length > 0);
}

/** Titel- und Beschreibungszeilen samt ihrer Y-Positionen. */
function kopfVon(kategorie, innenBreite) {
  // Zweistellige Nummern (ab Kategorie 10) brauchen mehr Platz vor dem Titel.
  // 0,82 statt 0,72: gemessen an DejaVu Sans Bold mit Sperrung auf dem Build-Server
  // (18.12.2026) – mit 0,72 lief „TIERÄRZTE-SUCHMASCHINEN“ in die Anzahl hinein.
  const titelZeilen = umbruch(kategorie.title.toUpperCase(), innenBreite - titelEinzug(feldNr(kategorie.id)) - ZAHL_B, 12, 0.82);
  /*
    Vier Zeilen, und wenn es dann immer noch nicht reicht, ein Auslassungs-
    zeichen. Ein Satz, der mitten im Wort endet, sieht aus wie ein Fehler –
    ein gekürzter Satz sieht aus wie eine Kürzung.
  */
  const alle = umbruch(kategorie.description, innenBreite, 10.5);
  const beschrZeilen = alle.slice(0, 4);
  if (alle.length > 4) beschrZeilen[3] = `${beschrZeilen[3].replace(/[\s–-]+$/, '')} …`;

  const titelY = KARTEN_PAD + 14;
  const beschrY = Math.max(titelY + (titelZeilen.length - 1) * 15 + 20, KARTEN_PAD + 48);
  const hoehe = beschrY + (beschrZeilen.length - 1) * 13 + 20;
  return { titelZeilen, beschrZeilen, titelY, beschrY, hoehe };
}

/** Höhe eines Kachelrasters mit Untergruppen. */
function rasterHoehe(gruppen, spalten, kachelH) {
  let h = 0;
  gruppen.forEach((g, i) => {
    if (i > 0) h += GRUPPEN_ABSTAND;
    if (g.titel) h += UNTERGRUPPE_KOPF;
    const reihen = Math.ceil(g.eintraege.length / spalten);
    h += reihen * (kachelH + KACHEL_GAP) - KACHEL_GAP;
  });
  return h;
}

/** Anzahl Kachelreihen – dorthin fließt beim Angleichen der Zuwachs. */
const reihenVon = (gruppen, spalten) =>
  gruppen.reduce((n, g) => n + Math.ceil(g.eintraege.length / spalten), 0);

/* ---- 1. Messen ------------------------------------------------------ */

function messeKarte(kategorie, breite, kachelH = KACHEL_H_BASIS, spalten = kategorie.logoColumns ?? 2) {
  const innen = breite - 2 * KARTEN_PAD;
  const gruppen = gruppenVon(kategorie);
  const kopf = kopfVon(kategorie, innen);
  const hoehe = kopf.hoehe + rasterHoehe(gruppen, spalten, kachelH) + KARTEN_PAD;
  return { art: 'karte', kategorie, breite, spalten, gruppen, kopf, kachelH, hoehe };
}

function messeBand(kategorie, breite = W - 2 * PAD, kachelMinB = BAND_KACHEL_MIN_B, kopfB = BAND_KOPF_B) {
  const gruppen = gruppenVon(kategorie);
  const kopf = kopfVon(kategorie, kopfB - 2 * KARTEN_PAD);

  // So viele Kacheln nebeneinander, wie bei Mindestbreite passen.
  const logoBreite = breite - kopfB - KARTEN_PAD;
  const meiste = Math.max(...gruppen.map((g) => g.eintraege.length));
  const hoechstens = Math.max(1, Math.min(meiste, Math.floor(logoBreite / kachelMinB)));
  // Reihen gleichmäßig füllen: 9 Logos als 5 + 4 statt 4 + 4 + 1.
  const spalten = Math.ceil(meiste / Math.ceil(meiste / hoechstens));

  const raster = rasterHoehe(gruppen, spalten, BAND_KACHEL_H);
  const hoehe = Math.max(kopf.hoehe, raster + KARTEN_PAD) + KARTEN_PAD;
  return { art: 'band', kategorie, breite, spalten, gruppen, kopf, kachelH: BAND_KACHEL_H, hoehe, logoBreite, kopfB };
}

/* ---- 2. Aufbau entlang des Tierarztbesuchs (seit 18.12.2026) -------- */

/*
  Fünf Spalten: die vier Schritte des Besuchs und „Praxis & Team“, darüber
  die Prozessleiste. Darunter die Praxissoftware als Band über die volle
  Breite – das Fundament, auf dem alles aufsetzt. Vorbild ist der Aufbau der
  Digitale Praxis Solution Map (Patient Journey).

  Die Spalten werden auf eine gemeinsame Unterkante gebracht: Kürzere Spalten
  bekommen höhere Kacheln (größere Logos), gedeckelt; der Rest streckt die
  letzte Karte. Dieselbe Funktion baut das Originalbild und die Formate –
  nur Breite und Logo-Spalten unterscheiden sich.
*/
const SPALTEN_GAP = 24;
const LEISTE_H = 58;
const FUNDAMENT_KOPF = 30;
const SPALTEN_PHASEN = PHASEN.filter((p) => p.id !== 'fundament' && p.id !== 'neben');
const NEBEN_PHASE = PHASEN.find((p) => p.id === 'neben');
const ABLAUF_ANZAHL = SPALTEN_PHASEN.filter((p) => p.id !== 'praxis').length;
const FUNDAMENT_PHASE = PHASEN.find((p) => p.id === 'fundament');
const katNach = new Map(categories.map((k) => [k.id, k]));

function baueReise(breite, logoSpalten, kachelMinB = BAND_KACHEL_MIN_B) {
  const n = SPALTEN_PHASEN.length;
  const cw = (breite - (n - 1) * SPALTEN_GAP) / n;
  const spalten = SPALTEN_PHASEN.map((phase, i) => {
    const karten = phase.felder.map((id) => messeKarte(katNach.get(id), cw, KACHEL_H_BASIS, logoSpalten));
    return { phase, x: i * (cw + SPALTEN_GAP), karten, hoehe: bahnHoehe(karten) };
  });
  const fundament = FUNDAMENT_PHASE.felder.map((id) => messeBand(katNach.get(id), breite, kachelMinB));
  // „Neben der Praxis“ (optional): Bänder nebeneinander, gleich hoch.
  const nf = NEBEN_PHASE?.felder ?? [];
  const nb = (breite - (nf.length - 1) * SPALTEN_GAP) / Math.max(1, nf.length);
  const neben = nf.map((id) => messeBand(katNach.get(id), nb, kachelMinB, 300));
  const nebenH = neben.length ? Math.max(...neben.map((b) => b.hoehe)) : 0;
  neben.forEach((b, i) => { b.hoehe = nebenH; b.x = i * (nb + SPALTEN_GAP); });
  return { breite, cw, logoSpalten, spalten, fundament, neben, nebenH };
}

const bahnHoehe = (karten) => karten.reduce((h, k, i) => h + (k.gestreckt ?? k.hoehe) + (i > 0 ? KARTEN_GAP : 0), 0);

/** Bringt alle Spalten auf `ziel` (mindestens die längste Spalte). */
function gleicheAn(reise, ziel = 0, maxH = KACHEL_H_MAX) {
  const zielH = Math.max(ziel, ...reise.spalten.map((s) => s.hoehe));
  for (const sp of reise.spalten) {
    const fehlt = zielH - sp.hoehe;
    if (fehlt <= 0.5) continue;
    const reihen = sp.karten.reduce((n, k) => n + reihenVon(k.gruppen, k.spalten), 0);
    const proReihe = Math.min(fehlt / reihen, maxH - KACHEL_H_BASIS);
    sp.karten = sp.karten.map((k) => messeKarte(k.kategorie, k.breite, KACHEL_H_BASIS + proReihe, k.spalten));
    sp.hoehe = bahnHoehe(sp.karten);
    const rest = zielH - sp.hoehe;
    if (rest > 0.5) {
      const letzte = sp.karten[sp.karten.length - 1];
      letzte.gestreckt = letzte.hoehe + rest;
      sp.hoehe = zielH;
    }
  }
  reise.spaltenH = zielH;
  reise.hoehe =
    LEISTE_H + KARTEN_GAP + zielH + KARTEN_GAP + (reise.neben.length ? FUNDAMENT_KOPF + reise.nebenH + KARTEN_GAP : 0) + FUNDAMENT_KOPF +
    reise.fundament.reduce((h, b, i) => h + b.hoehe + (i > 0 ? KARTEN_GAP : 0), 0);
  return reise;
}

/** Höhe der Reise ohne Angleichen – zum Vergleichen von Varianten. */
function reiseHoehe(reise) {
  return gleicheAn({ ...reise, spalten: reise.spalten.map((s) => ({ ...s, karten: [...s.karten] })) }).hoehe;
}

/* ================================================================== */
/* Zeichnen                                                           */
/* ================================================================== */

/** Abstand des Titels von der Kartenkante: hinter der Nummer, ein- oder zweistellig. */
function titelEinzug(id) {
  return id >= 10 ? 60 : 44;
}

function zeichneKopf(k, x, y) {
  const anzahl = k.gruppen.reduce((n, g) => n + g.eintraege.length, 0);
  // Rechts oben die Anzahl der Lösungen im Feld (Legende in der Fußzeile).
  const zahlX = x + (k.art === 'band' ? k.kopfB : k.breite) - KARTEN_PAD;
  const teile = [
    `<text x="${x + KARTEN_PAD}" y="${y + KARTEN_PAD + 27}" font-size="32" font-weight="700" fill="${FARBE.brandHell}">${feldNr(k.kategorie.id)}</text>`,
    `<rect x="${zahlX - 30}" y="${y + KARTEN_PAD}" width="30" height="20" rx="10" fill="${FARBE.linie}"/>`,
    `<text x="${zahlX - 15}" y="${y + KARTEN_PAD + 14.5}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${FARBE.brand}">${anzahl}</text>`,
  ];
  k.kopf.titelZeilen.forEach((zeile, i) =>
    teile.push(
      `<text x="${x + KARTEN_PAD + titelEinzug(feldNr(k.kategorie.id))}" y="${y + k.kopf.titelY + i * 15}" font-size="12" font-weight="700" letter-spacing="1.1" fill="${FARBE.ink}">${esc(zeile)}</text>`,
    ),
  );
  k.kopf.beschrZeilen.forEach((zeile, i) =>
    teile.push(
      `<text x="${x + KARTEN_PAD}" y="${y + k.kopf.beschrY + i * 13}" font-size="10.5" fill="${FARBE.muted}">${esc(zeile)}</text>`,
    ),
  );
  return teile;
}

/*
  Jede Kachel verlinkt auf die Website des Anbieters – im SVG und im daraus
  erzeugten PDF klickbar (Wunsch 18.12.2026, nach dem Vorbild der klickbaren
  PDF-Fassung der Digitale Praxis Solution Map). Die unsichtbare Fläche macht
  die ganze Kachel zur Klickfläche, nicht nur die Pixel des Logos.
*/
function verlinkt(e, inhalt, kx, ky, kb, kh) {
  if (!e.link) return inhalt;
  const ziel = esc(e.link);
  return `<a href="${ziel}" xlink:href="${ziel}" target="_blank"><title>${esc(e.label)}</title><rect x="${kx.toFixed(1)}" y="${ky.toFixed(1)}" width="${kb.toFixed(1)}" height="${kh.toFixed(1)}" fill="#ffffff" fill-opacity="0"/>${inhalt}</a>`;
}

function zeichneRaster(gruppen, x, y, breite, spalten, kachelH) {
  const kachelB = (breite - KACHEL_GAP * (spalten - 1)) / spalten;
  const teile = [];
  let cy = y;

  gruppen.forEach((g, gi) => {
    if (gi > 0) cy += GRUPPEN_ABSTAND;
    if (g.titel) {
      teile.push(
        `<line x1="${x}" y1="${cy}" x2="${x + breite}" y2="${cy}" stroke="${FARBE.linie}" stroke-width="1.5"/>`,
        `<text x="${x}" y="${cy + 20}" font-size="10.5" font-weight="700" letter-spacing="0.9" fill="${FARBE.soft}">${esc(g.titel.toUpperCase())}</text>`,
      );
      cy += UNTERGRUPPE_KOPF;
    }

    g.eintraege.forEach((e, i) => {
      const kx = x + (i % spalten) * (kachelB + KACHEL_GAP);
      const ky = cy + Math.floor(i / spalten) * (kachelH + KACHEL_GAP);
      // Luft ringsum wächst mit der Kachel, damit große Logos nicht anstoßen.
      const luft = Math.round(kachelH * 0.12);
      if (e.uri) {
        /*
          Flächenausgleich: Jedes Logo bekommt etwa dieselbe Fläche, nicht
          dieselbe Breite. Mit reinem „passt in die Kachel“ füllt eine lange
          Wortmarke die ganze Breite, ein quadratisches Symbol daneben nur ein
          Viertel davon – es wirkt unwichtiger, obwohl es das nicht ist.
          Höchstens so groß wie die Kachel; ohne bekanntes Seitenverhältnis
          wie bisher einpassen.
        */
        const boxB = kachelB - 2 * luft;
        const boxH = kachelH - 2 * luft;
        let w = boxB;
        let h = boxH;
        if (e.verh) {
          const flaeche = 2.6 * boxH * boxH;
          w = Math.sqrt(flaeche * e.verh);
          h = w / e.verh;
          const zuGross = Math.max(w / boxB, h / boxH, 1);
          w /= zuGross;
          h /= zuGross;
        }
        teile.push(
          verlinkt(
            e,
            `<image x="${(kx + luft + (boxB - w) / 2).toFixed(1)}" y="${(ky + luft + (boxH - h) / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="xMidYMid meet" href="${e.uri}"/>`,
            kx, ky, kachelB, kachelH,
          ),
        );
      } else {
        /*
          Ohne Logodatei eine Wortmarke setzen. Früher dünner grauer Text in
          Fließtextgröße – zwischen farbigen Logos sah das aus wie eine
          Lücke oder ein fehlgeschlagenes Bild. Jetzt kräftig und so groß,
          dass der Name optisch mit den Logos daneben mithält.
        */
        /*
          Die größte Schrift, bei der der Name in höchstens drei Zeilen in die
          Kachel passt – auch die längste Zeile, auch in der Höhe.
        */
        const breiteFrei = kachelB - 2 * luft;
        let groesse = Math.min(20, 15 + (kachelH - KACHEL_H_BASIS) / 8);
        let zeilen = umbruch(e.label, breiteFrei, groesse, 0.6);
        const passt = () =>
          zeilen.length <= 3 &&
          Math.max(...zeilen.map((z) => z.length)) * groesse * 0.6 <= breiteFrei &&
          zeilen.length * groesse * 1.15 <= kachelH - luft;
        while (!passt() && groesse > 9) {
          groesse -= 0.5;
          zeilen = umbruch(e.label, breiteFrei, groesse, 0.6);
        }
        zeilen = zeilen.slice(0, 3);
        const zeilenH = groesse * 1.15;
        const start = ky + kachelH / 2 - ((zeilen.length - 1) * zeilenH) / 2 + groesse * 0.35;
        teile.push(
          verlinkt(
            e,
            zeilen
              .map(
                (zeile, z) =>
                  `<text x="${kx + kachelB / 2}" y="${(start + z * zeilenH).toFixed(1)}" text-anchor="middle" font-size="${groesse.toFixed(1)}" font-weight="700" letter-spacing="-0.2" fill="${FARBE.soft}">${esc(zeile)}</text>`,
              )
              .join(''),
            kx, ky, kachelB, kachelH,
          ),
        );
      }
    });
    cy += Math.ceil(g.eintraege.length / spalten) * (kachelH + KACHEL_GAP) - KACHEL_GAP;
  });
  return teile;
}

function zeichneKarte(k, x, y) {
  const h = k.gestreckt ?? k.hoehe;
  return [
    `<rect x="${x}" y="${y}" width="${k.breite}" height="${h}" rx="14" fill="#ffffff" stroke="${FARBE.kartenRand}" stroke-width="1"/>`,
    ...zeichneKopf(k, x, y),
    ...zeichneRaster(k.gruppen, x + KARTEN_PAD, y + k.kopf.hoehe, k.breite - 2 * KARTEN_PAD, k.spalten, k.kachelH),
  ].join('\n  ');
}

function zeichneBand(b, x, y) {
  const rasterH = rasterHoehe(b.gruppen, b.spalten, b.kachelH);
  // Logos senkrecht mittig zum Kopfbereich, wenn der höher ist.
  const rasterY = y + Math.max(KARTEN_PAD, (b.hoehe - rasterH) / 2);
  const trennX = x + b.kopfB;
  return [
    `<rect x="${x}" y="${y}" width="${b.breite}" height="${b.hoehe}" rx="14" fill="#ffffff" stroke="${FARBE.kartenRand}" stroke-width="1"/>`,
    ...zeichneKopf(b, x, y),
    `<line x1="${trennX}" y1="${y + KARTEN_PAD}" x2="${trennX}" y2="${y + b.hoehe - KARTEN_PAD}" stroke="${FARBE.linie}" stroke-width="1.5"/>`,
    ...zeichneRaster(b.gruppen, trennX + KARTEN_PAD, rasterY, b.logoBreite - KARTEN_PAD, b.spalten, b.kachelH),
  ].join('\n  ');
}

/** Prozessleiste, fünf Spalten und das Fundament – ab (x, y). */
function zeichneReise(r, x, y) {
  const teile = [];
  // Prozessleiste: vier Pfeile über den Schritten, „Praxis & Team“ gestrichelt.
  r.spalten.forEach((sp, i) => {
    const px = x + sp.x;
    const begleitend = sp.phase.id === 'praxis';
    const spitze = 16;
    if (begleitend) {
      teile.push(
        `<rect x="${px}" y="${y}" width="${r.cw}" height="${LEISTE_H}" rx="12" fill="#ffffff" stroke="${FARBE.brandHell}" stroke-width="1.5" stroke-dasharray="6 5"/>`,
        `<text x="${px + 18}" y="${y + 25}" font-size="13" font-weight="700" letter-spacing="1.2" fill="${FARBE.ink}">${esc(sp.phase.titel.toUpperCase())}</text>`,
        `<text x="${px + 18}" y="${y + 44}" font-size="11" fill="${FARBE.muted}">begleitet jeden Schritt</text>`,
      );
      return;
    }
    const rechts = px + r.cw + (i < ABLAUF_ANZAHL - 1 ? spitze : 0);
    const links = px;
    const kerbe = i > 0 ? spitze : 0;
    const m = y + LEISTE_H / 2;
    teile.push(
      `<path d="M${links} ${y} L${rechts - spitze} ${y} L${rechts} ${m} L${rechts - spitze} ${y + LEISTE_H} L${links} ${y + LEISTE_H} L${links + kerbe} ${m} Z" fill="${FARBE.brand}"/>`,
      `<text x="${px + 18 + kerbe}" y="${y + 25}" font-size="13" font-weight="700" letter-spacing="1.2" fill="#ffffff">${i + 1} · ${esc(sp.phase.titel.toUpperCase())}</text>`,
      `<text x="${px + 18 + kerbe}" y="${y + 44}" font-size="11" fill="#dceffa">${esc(sp.phase.beschreibung)}</text>`,
    );
  });
  const kartenY = y + LEISTE_H + KARTEN_GAP;
  for (const sp of r.spalten) {
    let ky = kartenY;
    for (const k of sp.karten) {
      teile.push(zeichneKarte(k, x + sp.x, ky));
      ky += (k.gestreckt ?? k.hoehe) + KARTEN_GAP;
    }
  }
  let fy = kartenY + r.spaltenH + KARTEN_GAP;
  if (r.neben.length) {
    teile.push(
      `<text x="${x}" y="${fy + 19}" font-size="13" font-weight="700" letter-spacing="1.2" fill="${FARBE.ink}">${esc(NEBEN_PHASE.titel.toUpperCase())}</text>`,
      `<text x="${x + 200}" y="${fy + 19}" font-size="13" fill="${FARBE.muted}">${esc(NEBEN_PHASE.beschreibung)}</text>`,
    );
    fy += FUNDAMENT_KOPF;
    for (const b of r.neben) teile.push(zeichneBand(b, x + b.x, fy));
    fy += r.nebenH + KARTEN_GAP;
  }
  teile.push(
    `<text x="${x}" y="${fy + 19}" font-size="13" font-weight="700" letter-spacing="1.2" fill="${FARBE.ink}">${esc(FUNDAMENT_PHASE.titel.toUpperCase())}</text>`,
    `<text x="${x + 118}" y="${fy + 19}" font-size="13" fill="${FARBE.muted}">${esc(FUNDAMENT_PHASE.beschreibung)}</text>`,
  );
  fy += FUNDAMENT_KOPF;
  for (const b of r.fundament) {
    teile.push(zeichneBand(b, x, fy));
    fy += b.hoehe + KARTEN_GAP;
  }
  return teile.join('\n  ');
}

/* ================================================================== */
/* Seite setzen                                                       */
/* ================================================================== */

const reise = gleicheAn(baueReise(W - 2 * PAD, 2));
const reiseSvg = zeichneReise(reise, PAD, KOPF);
const H = Math.round(KOPF + reise.hoehe + FUSS);

const heute = new Date();
const datumDe = heute.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
const anzahl = providers.length;
const kategorienAnzahl = categories.length;

/*
  Kopfzeile rechts: Stand, Erstellungsdatum und die Mengen. Das Datum ist der
  Grund, warum diese Datei existiert – wer das Bild weitergibt, soll sehen
  können, wie alt es ist.
*/
/*
  Unter diesen drei Zeilen setzt der Browser beim Herunterladen eine Plakette
  „Heruntergeladen am …“ (src/lib/bildstempel.ts). Ihre Lage steht in
  src/config/bildstempel.ts – stimmt sie nicht mehr mit diesem Kopf überein,
  bricht der Build ab, statt dass der Stempel über einer Zeile landet.
*/
if (BILDSTEMPEL.breite !== W || BILDSTEMPEL.rechts !== W - PAD || BILDSTEMPEL.oben < 52 + 2 * 22 + 6 || BILDSTEMPEL.oben + BILDSTEMPEL.hoehe > KOPF - 22 - 6) {
  throw new Error('src/config/bildstempel.ts passt nicht mehr zum Kopf des Bildes.');
}
const kopfRechts = [
  { text: `Stand der Übersicht: ${EDITION}`, groesse: 15, gewicht: 700, farbe: FARBE.ink },
  { text: `Bild erstellt am ${datumDe}`, groesse: 13, gewicht: 400, farbe: FARBE.muted },
  { text: `${anzahl} Anbieter in ${kategorienAnzahl} Lösungsfeldern`, groesse: 13, gewicht: 400, farbe: FARBE.muted },
];

const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${SCHRIFT}">
  <rect width="${W}" height="${H}" fill="${FARBE.hintergrund}"/>

  <text x="${PAD}" y="62" font-size="38" font-weight="700" fill="${FARBE.ink}">Die digitale Tierarztpraxis</text>
  <text x="${PAD}" y="97" font-size="21" font-weight="400" fill="${FARBE.brand}">Marktübersicht ${EDITION.split(' ')[1]} · Digitale Lösungen für Tierarztpraxen im DACH-Markt</text>
  <text x="${PAD}" y="126" font-size="13" fill="${FARBE.muted}">Herausgegeben von ${esc(AUTOR)} · ${esc(ROLLE)} · Keine Rangfolge, keine Bewertung, kein Anspruch auf Vollständigkeit</text>

${kopfRechts
  .map(
    (z, i) =>
      `  <text x="${W - PAD}" y="${52 + i * 22}" text-anchor="end" font-size="${z.groesse}" font-weight="${z.gewicht}" fill="${z.farbe}">${esc(z.text)}</text>`,
  )
  .join('\n')}

  <line x1="${PAD}" y1="${KOPF - 22}" x2="${W - PAD}" y2="${KOPF - 22}" stroke="${FARBE.linie}" stroke-width="2"/>

  ${reiseSvg}

  <line x1="${PAD}" y1="${H - FUSS + 16}" x2="${W - PAD}" y2="${H - FUSS + 16}" stroke="${FARBE.linie}" stroke-width="2"/>
  <text x="${PAD}" y="${H - FUSS + 42}" font-size="12" fill="${FARBE.muted}">Alle Marken-, Produkt- und Unternehmensnamen sowie Logos sind Eigentum der jeweiligen Rechteinhaber. Nennung ausschließlich zu Informationszwecken; eine geschäftliche Verbindung entsteht daraus nicht.</text>
  <text x="${W - PAD}" y="${H - FUSS + 52}" text-anchor="end" font-size="20" font-weight="700" fill="${FARBE.brand}">tiermedizin-in-digital.org</text>
  <text x="${PAD}" y="${H - FUSS + 60}" font-size="12" fill="${FARBE.muted}">Zahl oben rechts = Anzahl Lösungen je Feld. Sortierung je Feld alphabetisch, ohne Gewähr auf Vollständigkeit. Der Herausgeber ist an einem der genannten Anbieter beteiligt (Offenlegung auf der Website).</text>
</svg>
`;

/** Für die Ausgabe: was die Engine entschieden hat. */
const entscheidung = {
  kachelHoehen: reise.spalten.map((s) => `${s.phase.id} ${Math.round(s.karten[0]?.kachelH ?? 0)}px`),
};

/* ================================================================== */
/* Schreiben                                                          */
/* ================================================================== */

mkdirSync(join(PUBLIC, 'downloads'), { recursive: true });
mkdirSync(join(PUBLIC, 'og'), { recursive: true });

const svgPfad = join(PUBLIC, 'downloads', `${BASISNAME}.svg`);
writeFileSync(svgPfad, svg, 'utf8');

let png = false;
try {
  const sharp = (await import('sharp')).default;
  /*
    Doppelte Auflösung, damit man hineinzoomen kann. Welche Dichte 1:1
    bedeutet (72 oder 96 dpi), hängt von der Rasterer-Version ab – deshalb
    wird sie gemessen statt geraten. Die frühere feste Dichte 220 rasterte auf
    fast 5900 px und verkleinerte dann: über eine Minute pro Build für nichts.
  */
  const breiteBei72 = (await sharp(Buffer.from(svg), { density: 72 }).metadata()).width;
  const dichte = Math.ceil((72 * W * 2) / breiteBei72);
  const puffer = await sharp(Buffer.from(svg), { density: dichte })
    .resize({ width: W * 2 })
    .png({ compressionLevel: 9 })
    .toBuffer();
  writeFileSync(join(PUBLIC, 'downloads', `${BASISNAME}.png`), puffer);

  /*
    Die Social-Vorschau ist eine eigene Komposition, kein Ausschnitt. Der
    frühere obere Ausschnitt schnitt die Karten mitten durch und ließ
    Kategorie 10 ganz weg – geteilt sah die Übersicht unvollständig aus.
    Jetzt: links groß lesbar, worum es geht (LinkedIn zeigt das Bild mit rund
    550 px Breite, kleine Schrift verschwindet), rechts die ganze Karte.
  */
  const OG_W = 1200;
  const OG_H = 630;
  /*
    Die Karte passt sich in Breite UND Höhe ein. Mit fester Breite brach die
    Erzeugung ab, als die Karte mit Kategorie 11 und 12 höher wurde als die
    Vorschau – das Bild war größer als die Fläche, in die es sollte.
  */
  const KARTE_B = Math.min(744, Math.floor(((OG_H - 48) * W) / H));
  const KARTE_H = Math.round((H * KARTE_B) / W);
  const KARTE_X = OG_W - 40 - KARTE_B;
  const KARTE_Y = Math.round((OG_H - KARTE_H) / 2);
  const karte = await sharp(puffer).resize({ width: KARTE_B * 2 }).png().toBuffer();
  const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_W * 2}" height="${OG_H * 2}" viewBox="0 0 ${OG_W} ${OG_H}" font-family="${SCHRIFT}">
  <defs><filter id="schatten" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="10"/></filter></defs>
  <rect width="${OG_W}" height="${OG_H}" fill="${FARBE.hintergrund}"/>
  <rect x="0" y="0" width="10" height="${OG_H}" fill="${FARBE.brand}"/>
  <text x="52" y="92" font-size="17" font-weight="700" letter-spacing="2.5" fill="${FARBE.brand}">${esc(MARKE.toUpperCase())}</text>
  <text x="52" y="160" font-size="46" font-weight="700" fill="${FARBE.ink}">Die digitale</text>
  <text x="52" y="214" font-size="46" font-weight="700" fill="${FARBE.ink}">Tierarztpraxis</text>
  <text x="52" y="258" font-size="25" fill="${FARBE.soft}">Marktübersicht ${EDITION.split(' ')[1]} · DACH</text>
  <text x="52" y="372" font-size="64" font-weight="700" fill="${FARBE.brand}">${anzahl}</text>
  <text x="52" y="404" font-size="20" fill="${FARBE.soft}">Anbieter</text>
  <text x="206" y="372" font-size="64" font-weight="700" fill="${FARBE.brand}">${kategorienAnzahl}</text>
  <text x="206" y="404" font-size="20" fill="${FARBE.soft}">Lösungsfelder</text>
  <text x="52" y="500" font-size="17" fill="${FARBE.muted}">Ohne Rangfolge, alphabetisch</text>
  <text x="52" y="526" font-size="17" fill="${FARBE.muted}">Stand ${EDITION} · Bild vom ${datumDe}</text>
  <text x="52" y="580" font-size="22" font-weight="700" fill="${FARBE.brand}">tiermedizin-in-digital.org</text>
  <rect x="${KARTE_X}" y="${KARTE_Y + 6}" width="${KARTE_B}" height="${KARTE_H}" rx="6" fill="#0f4c75" opacity="0.18" filter="url(#schatten)"/>
  <rect x="${KARTE_X - 1}" y="${KARTE_Y - 1}" width="${KARTE_B + 2}" height="${KARTE_H + 2}" rx="6" fill="#ffffff" stroke="${FARBE.kartenRand}"/>
</svg>`;
  // Zwei Schritte: sharp skaliert sonst vor dem Einsetzen, nicht danach.
  const ogGross = await sharp(Buffer.from(ogSvg))
    .composite([{ input: karte, left: KARTE_X * 2, top: KARTE_Y * 2 }])
    .png()
    .toBuffer();
  await sharp(ogGross)
    .resize({ width: OG_W, height: OG_H })
    .png({ compressionLevel: 9 })
    .toFile(join(PUBLIC, 'og', 'marktuebersicht.png'));

  /*
    Ein Vorschaubild je Lösungsfeld. Wer einen Artikel teilt, soll im Feed
    sehen, worum es in diesem Artikel geht – nicht wieder die ganze Karte,
    die bei 550 px Breite ohnehin niemand lesen kann. Links Titel und Zahl,
    rechts die Karte dieses Feldes, gezeichnet wie in der großen Übersicht.
  */
  mkdirSync(join(PUBLIC, 'og', 'kategorie'), { recursive: true });
  for (const kat of categories) {
    const KB = 600;
    const k = messeKarte(kat, KB, 96);
    const platzH = OG_H - 80;
    const skala = Math.min(1, platzH / k.hoehe);
    const kx = OG_W - 40 - KB * skala;
    const ky = (OG_H - k.hoehe * skala) / 2;
    // Umbruch für die breitere DejaVu des Build-Servers gerechnet (0,62 statt
    // 0,56) – sonst reichte „KI-Dokumentations- &“ dort bis an die Karte.
    // Kleiner setzen, bis höchstens drei Zeilen bleiben und kein Bruchstück
    // wie „KI-“ allein in einer Zeile steht.
    let tg = 40;
    let titel = umbruch(kat.title, 440, tg, 0.62);
    while (tg > 30 && (titel.length > 3 || titel.some((z) => z.length < 5))) {
      tg -= 2;
      titel = umbruch(kat.title, 440, tg, 0.62);
    }
    const n = providers.filter((p) => p.categories.includes(kat.id)).length;
    const titelY = 160;
    const nachTitel = titelY + (titel.length - 1) * tg * 1.25;
    const katSvg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${OG_W * 2}" height="${OG_H * 2}" viewBox="0 0 ${OG_W} ${OG_H}" font-family="${SCHRIFT}">
  <rect width="${OG_W}" height="${OG_H}" fill="${FARBE.hintergrund}"/>
  <rect x="0" y="0" width="10" height="${OG_H}" fill="${FARBE.brand}"/>
  <text x="52" y="92" font-size="17" font-weight="700" letter-spacing="2.5" fill="${FARBE.brand}">${esc(MARKE.toUpperCase())} · FELD ${kat.id}</text>
${titel.map((z, i) => `  <text x="52" y="${(titelY + i * tg * 1.25).toFixed(1)}" font-size="${tg}" font-weight="700" fill="${FARBE.ink}">${esc(z)}</text>`).join('\n')}
  <text x="52" y="${nachTitel + 110}" font-size="64" font-weight="700" fill="${FARBE.brand}">${n}</text>
  <text x="52" y="${nachTitel + 142}" font-size="20" fill="${FARBE.soft}">Anbieter im DACH-Markt</text>
  <text x="52" y="${OG_H - 70}" font-size="17" fill="${FARBE.muted}">Die digitale Tierarztpraxis · Marktübersicht ${EDITION.split(' ')[1]}</text>
  <text x="52" y="${OG_H - 44}" font-size="17" fill="${FARBE.muted}">Alphabetisch, ohne Rangfolge · Stand ${EDITION}</text>
  <g transform="translate(${kx.toFixed(1)} ${ky.toFixed(1)}) scale(${skala.toFixed(4)})">
  ${zeichneKarte(k, 0, 0)}
  </g>
</svg>`;
    await sharp(Buffer.from(katSvg), { density: 144 })
      .resize({ width: OG_W, height: OG_H })
      .png({ compressionLevel: 9 })
      .toFile(join(PUBLIC, 'og', 'kategorie', `${kat.slug}.png`));
  }

  /*
    Formate für Posts und Folien (Wunsch 25.11.2026). Die Karten werden für
    jedes Format neu in Spalten verteilt – nicht die hochformatige Karte
    verkleinert in einen Rahmen gesetzt (erste Fassung: viel Leerfläche,
    winzige Logos). Gewählt wird die Spaltenzahl, bei der die Logos am
    größten werden. Kopf mit Website-Adresse; Platz für den Download-Stempel
    laut src/config/bildstempel.ts.
  */
  const URL_TEXT = 'tiermedizin-in-digital.org';
  const jahr = EDITION.split(' ')[1];
  /*
    Seit 18.12.2026 zeigen auch die Formate den Aufbau entlang des
    Tierarztbesuchs. Gesucht wird die Variante (logische Breite × Logo-Spalten
    je Karte), bei der die Logos im fertigen Bild am größten werden; danach
    wachsen die Kacheln, bis die Fläche gefüllt ist.
  */
  function besteReise(innenB, flaecheH) {
    /*
      Jede Variante wird fertig gebaut (Spalten gefüllt) und dann gemessen:
      Wie groß erscheint ein Logo im Bild? Ein Logo füllt höchstens rund das
      2,6-Fache seiner Kachelhöhe in der Breite (Flächenausgleich beim
      Zeichnen) – breitere Kacheln machen es nicht größer. Die erste Fassung
      maß die Kachelbreite und wählte darum die breiteste Variante mit den
      kleinsten Logos.
    */
    let beste = null;
    for (const faktor of [1, 1.1, 1.2, 1.35, 1.5, 1.7]) {
      const lw = innenB * faktor;
      for (const ls of [2, 3, 4]) {
        const roh = baueReise(lw, ls, BAND_KACHEL_MIN_B);
        if (roh.cw < 300) continue;
        const h0 = reiseHoehe(roh);
        const skala0 = Math.min(innenB / lw, flaecheH / h0);
        const extra = h0 - Math.max(...roh.spalten.map((s) => s.hoehe));
        const r = gleicheAn(baueReise(lw, ls, BAND_KACHEL_MIN_B), flaecheH / skala0 - extra, 124);
        const skala = Math.min(innenB / lw, flaecheH / r.hoehe);
        const kachelB = (r.cw - 2 * KARTEN_PAD - (ls - 1) * KACHEL_GAP) / ls;
        const kh = r.spalten.flatMap((s) => s.karten.map((k) => k.kachelH));
        const kachelH = Math.min(...kh);
        const logo = Math.min(kachelB * 0.76, kachelH * 0.76 * 1.6) * skala;
        const fuellung = (r.hoehe * skala) / flaecheH;
        const wert = logo * Math.min(1, fuellung + 0.05);
        if (!beste || wert > beste.wert) beste = { r, lw, ls, skala, wert };
      }
    }
    return beste;
  }
  const FORMAT_KOPF = {
    '16x9': { pad: 64, kopf: 208, fuss: 52, titel: 54, unter: 25, url: 40, marke: 18, klein: 17, fussText: 13 },
    '1x1': { pad: 48, kopf: 176, fuss: 58, titel: 44, unter: 19, url: 28, marke: 15, klein: 14, fussText: 11 },
  };
  for (const f of BILDFORMATE) {
    const m = FORMAT_KOPF[f.id];
    if (!m) continue;
    const innenB = f.w - 2 * m.pad;
    const flaecheH = f.h - m.kopf - m.fuss;
    const { r, skala, lw, ls } = besteReise(innenB, flaecheH);
    const inhaltB = lw * skala;
    const inhaltH = r.hoehe * skala;
    const x0 = m.pad + (innenB - inhaltB) / 2;
    const y0 = m.kopf + Math.max(0, (flaecheH - inhaltH) / 2);
    const kartenF = zeichneReise(r, 0, 0);
    const st = f.stempel;
    const formatSvg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${f.px}" height="${Math.round((f.px * f.h) / f.w)}" viewBox="0 0 ${f.w} ${f.h}" font-family="${SCHRIFT}">
  <rect width="${f.w}" height="${f.h}" fill="${FARBE.hintergrund}"/>
  <rect width="${f.w}" height="8" fill="${FARBE.brand}"/>
  <text x="${m.pad}" y="50" font-size="${m.marke}" font-weight="700" letter-spacing="2.5" fill="${FARBE.brand}">${esc(MARKE.toUpperCase())}</text>
  <text x="${m.pad}" y="${50 + m.titel + 6}" font-size="${m.titel}" font-weight="700" fill="${FARBE.ink}">Die digitale Tierarztpraxis</text>
  <text x="${m.pad}" y="${50 + m.titel + 6 + m.unter + 16}" font-size="${m.unter}" fill="${FARBE.soft}">Marktübersicht ${jahr} · ${anzahl} Anbieter in ${kategorienAnzahl} Lösungsfeldern · DACH · alphabetisch, ohne Rangfolge</text>
  <text x="${f.w - m.pad}" y="${50 + m.url}" text-anchor="end" font-size="${m.url}" font-weight="700" fill="${FARBE.brand}">${URL_TEXT}</text>
  <text x="${f.w - m.pad}" y="${50 + m.url + m.klein + 12}" text-anchor="end" font-size="${m.klein}" fill="${FARBE.muted}">Stand ${EDITION} · Bild vom ${datumDe}</text>
  <line x1="${m.pad}" y1="${m.kopf - 16}" x2="${f.w - m.pad}" y2="${m.kopf - 16}" stroke="${FARBE.linie}" stroke-width="2"/>
  <g transform="translate(${x0.toFixed(1)} ${y0.toFixed(1)}) scale(${skala.toFixed(4)})">
  ${kartenF}
  </g>
  <text x="${m.pad}" y="${f.h - m.fuss + 30}" font-size="${m.fussText}" fill="${FARBE.muted}">Zahl = Anzahl Lösungen je Feld · alphabetisch, ohne Gewähr auf Vollständigkeit · Marken und Logos gehören den Rechteinhabern · Herausgeber an einem Anbieter beteiligt (Offenlegung auf der Website)</text>
</svg>`;
    if (st.oben < 50 + m.url + m.klein + 20 || st.oben + st.hoehe > m.kopf - 20 || st.breite !== f.w) {
      throw new Error(`Stempellage für ${f.id} passt nicht zum Kopf (src/config/bildstempel.ts).`);
    }
    await sharp(Buffer.from(formatSvg)).png({ compressionLevel: 9 }).toFile(join(PUBLIC, f.datei));
    entscheidung[`format${f.id}`] = `Breite ${Math.round(lw)}, ${ls} Logos je Reihe, Skala ${skala.toFixed(2)}, Füllung ${((inhaltH / flaecheH) * 100).toFixed(0)} %`;
  }

  png = true;
} catch (fehler) {
  /*
    Nur ein fehlendes sharp ist erlaubt. Jeder andere Fehler bricht ab: Am
    14.10.2026 scheiterte die Social-Vorschau, der Build lief weiter, und das
    alte Vorschaubild wäre unbemerkt live gegangen.
  */
  if (!sharpModul) {
    console.log(
      `Kein PNG erzeugt (${String(fehler.message).slice(0, 60)}).\n` +
        'Das SVG steht bereit und der Download funktioniert. Für PNG: npm i -D sharp',
    );
  } else {
    throw fehler;
  }
}

console.log(
  `Marktübersicht erzeugt: ${W}×${H} (PNG ${W * 2}×${H * 2}), ${anzahl} Anbieter in ${kategorienAnzahl} Kategorien, Stand ${datumDe}.\n` +
    `  Kachelhöhen: ${entscheidung.kachelHoehen.join(' · ')}\n` +
    `  Formate: 16:9 ${entscheidung.format16x9 ?? '–'} · 1:1 ${entscheidung.format1x1 ?? '–'}\n` +
    (umgewandelt.length ? `  Für den Rasterer in PNG gewandelt: ${umgewandelt.join(', ')}\n` : '') +
    `  downloads/${BASISNAME}.svg${png ? `\n  downloads/${BASISNAME}.png\n  og/marktuebersicht.png` : ''}`,
);
