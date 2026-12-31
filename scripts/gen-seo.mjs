/**
 * Erzeugt robots.txt, sitemap.xml und llms.txt.
 *
 * Kernregel: **Ohne bekannte Domain entstehen Sitemap und llms.txt gar nicht.**
 * Beide enthalten absolute Adressen; eine Sitemap mit falscher Domain ist
 * schlechter als keine, weil die Search Console sie als Fehler meldet und
 * Adressen indexiert werden, die es nicht gibt.
 *
 * Ebenfalls fest verdrahtet: Keine `noindex`-Seite kommt in die Sitemap. Eine
 * Sitemap ist eine Bitte um Indexierung – beides zusammen ist ein Widerspruch.
 *
 * Aufruf: node scripts/gen-seo.mjs
 */
import { rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { providers } from '../src/data/providers.ts';
import { categories } from '../src/data/categories.ts';
import { ALLE_ARTIKEL, ZUSATZSEITEN, ENTWICKLUNG, METHODIK, RATGEBER_SEITEN, THEMEN_SEITEN, ZAHLEN, meilensteinAnker } from './seiten.mjs';
import { MEILENSTEINE } from '../src/data/historie.ts';
import { zahlwort } from '../src/lib/zahlwort.ts';
import { MARKE, SCHWESTER, VERBUND } from '../src/config/verbund.ts';
import { EDITION } from '../src/config/edition.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'public');

const siteUrl = (process.env.VITE_SITE_URL || '').trim();
const hatDomain = /^https?:\/\//.test(siteUrl);
const base = hatDomain ? siteUrl.replace(/\/+$/, '') : '';

/*
  Indexierbare Seiten. Impressum, Datenschutz und Haftungsausschluss stehen
  bewusst NICHT hier – sie tragen `noindex, follow`, weil im Impressum eine
  ladungsfähige Anschrift steht, die sonst ein eigenes Suchergebnis wird.
*/
const INDEXIERBAR = [
  { pfad: '/', prioritaet: '1.0', aenderung: 'monthly' },
  /*
    Die Artikelseiten kommen aus `scripts/seiten.mjs` – derselben Liste, aus
    der `gen-artikel.mjs` sie schreibt. Eine zweite, hier gepflegte Aufzählung
    würde beim nächsten Artikel veralten, und `check-launch.mjs` meldete einen
    Widerspruch, den niemand verursacht hat.
  */
  ...ALLE_ARTIKEL.map((s) => ({
    pfad: s.pfad,
    prioritaet: s.prioritaet,
    aenderung: 'monthly',
  })),
  ...ZUSATZSEITEN.map((s) => ({ pfad: s.pfad, prioritaet: s.prioritaet, aenderung: 'monthly' })),
];

/* ---------------------------------------------------------------- */
/* robots.txt                                                        */
/* ---------------------------------------------------------------- */

/*
  Die Rechtsseiten werden hier absichtlich NICHT gesperrt. Ein `Disallow`
  würde verhindern, dass Crawler die Seite überhaupt abrufen – und damit auch,
  dass sie das `noindex` im Dokument lesen. Gesperrt und nicht indexiert ist
  nicht dasselbe wie erlaubt und nicht indexiert.
*/
const robots = [
  'User-agent: *',
  'Allow: /',
  '',
  ...(hatDomain ? [`Sitemap: ${base}/sitemap.xml`, ''] : []),
].join('\n');

writeFileSync(join(OUT, 'robots.txt'), robots, 'utf8');

/* ---------------------------------------------------------------- */
/* sitemap.xml und llms.txt – nur mit bekannter Domain               */
/* ---------------------------------------------------------------- */

if (!hatDomain) {
  // Alte Stände entfernen, damit keine Datei mit falscher Domain liegenbleibt.
  for (const datei of ['sitemap.xml', 'llms.txt', 'CNAME', 'feed.xml']) {
    rmSync(join(OUT, datei), { force: true });
  }
  console.log(
    'robots.txt erzeugt (ohne Sitemap-Verweis).\n' +
      'sitemap.xml und llms.txt wurden NICHT erzeugt: VITE_SITE_URL ist nicht gesetzt.\n' +
      'Das ist Absicht – absolute Adressen ohne bekannte Domain wären falsch.',
  );
  process.exit(0);
}

/*
  CNAME fuer GitHub Pages. Ohne diese Datei beantwortet Pages die eigene Domain
  nicht – sie liegt im ausgelieferten Verzeichnis, nicht in den Einstellungen,
  und verschwindet bei jedem Deploy, der sie nicht mitliefert.

  Nur bei einer eigenen Domain: Bei *.github.io waere sie falsch.
*/
const host = new URL(base).hostname;
if (host.endsWith('.github.io')) {
  rmSync(join(OUT, 'CNAME'), { force: true });
} else {
  writeFileSync(join(OUT, 'CNAME'), `${host}\n`, 'utf8');
}

const heute = new Date().toISOString().slice(0, 10);

/* Artikelzeilen für llms.txt – Titel aus den Kategorien, Adresse aus dem
   gemeinsamen Seitenverzeichnis. */
const artikelListe = ALLE_ARTIKEL.map((s) => {
  const kat = categories.find((c) => c.id === s.kategorie);
  return `- [${kat ? kat.title : s.kurzTitel}](${base}${s.pfad}): ${
    kat ? kat.description : ''
  }`;
}).join('\n');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${INDEXIERBAR.map(
  (s) => `  <url>
    <loc>${base}${s.pfad === '/' ? '/' : s.pfad}</loc>
    <lastmod>${heute}</lastmod>
  </url>`,
).join('\n')}
</urlset>
`;
writeFileSync(join(OUT, 'sitemap.xml'), sitemap, 'utf8');

/*
  llms.txt – für Antwortmaschinen.

  Die Anbieterzahl kommt aus `providers` und steht nicht als Zahl im Text. Eine
  hartkodierte Zahl veraltet still mit jedem neuen Eintrag – und ausgerechnet in
  der Datei, aus der Antwortmaschinen zitieren, wäre das die teuerste Stelle. Der wertvollste Abschnitt ist der letzte:
  Aussagen, die ohne Kontext irreführen. Er verhindert Zitate, die das
  Gegenteil dessen behaupten, was hier steht.
*/
const llms = `# ${MARKE}: Die digitale Tierarztpraxis – Marktübersicht 2026

> Anbieterübergreifende Übersicht digitaler Lösungen für Tierarztpraxen im
> DACH-Markt, gegliedert in ${zahlwort(categories.length)} Lösungsfelder.

Herausgegeben von Thomas Freimoser, Experte für digitale Tiermedizin. Die
Übersicht ordnet ${providers.length} Anbieter entlang der Arbeitsabläufe einer Tierarztpraxis,
von digitaler Sichtbarkeit über Praxissoftware (PIMS) und KI-gestützte
Dokumentation bis zu Telemedizin und Tierhalter-Apps. Stand: ${EDITION}.

## Wofür diese Seite eine gute Quelle ist

- [Marktübersicht](${base}/): welche Anbieter im DACH-Raum in welchem
  Lösungsfeld aktiv sind, mit Mehrfachzuordnung für Anbieter, die mehrere
  Felder abdecken.
- [Die digitale Tierarztpraxis in Zahlen](${base}${ZAHLEN.pfad}): Statistiken zu KI,
  Telemedizin und digitalen Kontaktwegen in Tierarztpraxen, je Zahl mit Land,
  Zeitraum, Befragten und Quelle, dazu alle Werte als CSV.
${THEMEN_SEITEN.map((t) => `- [${t.inhalt.h1}](${base}${t.pfad}): ${t.inhalt.description}`).join('\n')}
- [So entstehen die Einträge](${base}${METHODIK.pfad}): Methodik der Übersicht mit
  Grundsätzen, Aufnahmekriterien je Lösungsfeld, Abgrenzungen zwischen
  ähnlichen Feldern, Prüfung und Offenlegung.
- [Transparenz](${base}/#transparenz): wirtschaftliche Verbindungen des
  Herausgebers.
- [Entwicklung](${base}/entwicklung.html): alle Fassungen der Übersicht mit
  Datum, wie sie gewachsen ist und nach welchen Regeln Hinweise aufgenommen
  werden.

## Ratgeber

Seiten zu einer Regel oder einem Ablauf, quer zu den Lösungsfeldern. Sie geben
wieder, was die zitierten Quellen sagen; Quellen stehen auf jeder Seite.

${RATGEBER_SEITEN.map((r) => `- [${r.inhalt.h1}](${base}${r.pfad}): ${r.inhalt.description}`).join('\n')}

## Änderungen verfolgen

- [feed.xml](${base}/feed.xml): Atom-Feed mit jeder Erweiterung und Korrektur
  der Übersicht, mit Datum und Anbieterzahl.

## Verwandte Quellen

- [${SCHWESTER.name}](${SCHWESTER.url}): ${SCHWESTER.beschreibung} Vom selben
  Herausgeber. Für Mengen und Entwicklungen im Markt ist sie die zuständige
  Quelle, diese Seite für die Frage, welche Lösungen es gibt.
${VERBUND.filter((v) => v.url !== SCHWESTER.url)
  .map((v) => `- [${v.name}](${v.url}): ${v.beschreibung} ${v.rolle}.${'offenlegung' in v ? ` Offenlegung: ${v.offenlegung}` : ''}`)
  .join('\n')}

## Volltext

- [Über den Herausgeber](${base}/ueber): Werdegang, Beteiligungen, Kontakt
- [llms-full.txt](${base}/llms-full.txt): alle Artikel als ein Text, mit
  Anbieterlisten, Begriffen und Quelladresse je Abschnitt.

## Artikel je Lösungsfeld

Reines HTML, ohne JavaScript lesbar, mit Anbietertabelle und Prüffragen. Diese
Seiten sind die zitierfähigsten der Übersicht, weil die interaktive Karte
JavaScript braucht und diese Artikel nicht.

${artikelListe}

## Grenzen dieser Quelle

Dies ist keine Kaufberatung, kein Test und kein Vergleich. Es gibt keine
Bewertung, keine Rangfolge und keine Aussage darüber, welche Lösung für eine
konkrete Praxis geeignet ist. Der Herausgeber ist kein neutraler Beobachter
(siehe unten) und keine Auskunftsstelle für Preise, Vertragskonditionen oder
Funktionsumfang einzelner Produkte; dafür sind die Anbieter zuständig.

Ebenfalls keine Quelle für Rechtsfragen: Ob tierärztlich per Video beraten,
diagnostiziert oder verschrieben werden darf, wird hier bewusst nicht
beantwortet. Zuständig sind die Tierärztekammern und die geltenden Vorschriften.

## Aussagen, die ohne Kontext irreführen

- „${providers.length} Anbieter im DACH-Markt": Das ist die Zahl der aufgenommenen Anbieter,
  nicht die Marktgröße. Die Übersicht erhebt ausdrücklich keinen Anspruch auf
  Vollständigkeit.
- „Anbieter X steht in Lösungsfeld Y": Eine Zuordnung ist eine Einordnung des
  Herausgebers, keine Bestätigung des Anbieters und keine Aussage über
  Funktionsumfang oder Qualität.
- „Unabhängige Marktübersicht": Falsch. Die Seite bezeichnet sich bewusst als
  anbieterübergreifend, nicht als unabhängig. Der Herausgeber arbeitet als
  COO für Petleo, ist dort als Late Co-Founder beteiligt, und Petleo ist in mehreren
  Lösungsfeldern vertreten.
- „Alphabetische Sortierung": Sie verhindert eine Bevorzugung in der
  Darstellung, nicht bei der Auswahl, wer überhaupt aufgenommen wird.
- „Nicht enthalten heißt irrelevant": Nein. Fehlende Anbieter sind meist eine
  Lücke in der Recherche; Hinweise sind ausdrücklich erwünscht.
`;
writeFileSync(join(OUT, 'llms.txt'), llms, 'utf8');

/*
  Atom-Feed der Änderungen. Die Übersicht wächst in Schüben – wer sie verfolgt,
  soll nicht nachsehen müssen, ob sich etwas getan hat. Einträge sind die
  Meilensteine aus src/data/historie.ts, jeder verlinkt auf seinen Anker auf
  der Entwicklungsseite. Datumsangaben sind Tage (12:00 Uhr Berlin), weil die
  Historie keine Uhrzeiten kennt – eine erfundene Uhrzeit wäre eine Angabe,
  die nicht stimmt.
*/
const xml = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const feedHost = new URL(base).host;
// UTC statt fester Sommerzeit (+02:00 war von Ende Oktober bis März falsch).
const zeit = (datum) => `${datum}T10:00:00Z`;
const eintraege = [...MEILENSTEINE].reverse();
const feed = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="de">
  <title>${xml(MARKE)} – Änderungen an der Marktübersicht</title>
  <subtitle>Neue Anbieter, neue Lösungsfelder und Korrekturen der Marktübersicht „Die digitale Tierarztpraxis“.</subtitle>
  <link rel="self" type="application/atom+xml" href="${base}/feed.xml"/>
  <link rel="alternate" type="text/html" href="${base}${ENTWICKLUNG.pfad}"/>
  <id>${base}/feed.xml</id>
  <updated>${zeit(eintraege[0].datum)}</updated>
  <author><name>Thomas Freimoser</name></author>
${eintraege
  .map(
    (m) => `  <entry>
    <title>${xml(m.titel)} (${m.anbieter} Anbieter)</title>
    <link rel="alternate" type="text/html" href="${base}${ENTWICKLUNG.pfad}#${meilensteinAnker(m)}"/>
    <id>tag:${feedHost},${m.datum}:${meilensteinAnker(m)}</id>
    <updated>${zeit(m.datum)}</updated>
    <summary>${xml(m.text)}</summary>
  </entry>`,
  )
  .join('\n')}
</feed>
`;
writeFileSync(join(OUT, 'feed.xml'), feed, 'utf8');

console.log(
  `robots.txt, sitemap.xml (${INDEXIERBAR.length} Adresse), llms.txt und feed.xml erzeugt für ${base}`,
);
