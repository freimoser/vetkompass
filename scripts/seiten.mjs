/**
 * Das Verzeichnis aller erzeugten Artikelseiten – eine Quelle für alle, die es
 * brauchen.
 *
 * Warum getrennt: `gen-artikel.mjs` schreibt die Seiten, `gen-seo.mjs` trägt
 * sie in die Sitemap ein, `check-launch.mjs` prüft beides gegeneinander. Stünde
 * die Liste an drei Stellen, würde sie an zwei davon veralten – und der
 * Livegang-Check meldete einen Widerspruch, den niemand verursacht hat.
 *
 * Alle Adressen tragen die Endung `.html`. GitHub Pages liefert die Seiten zwar
 * auch ohne aus, aber `/seite` und `/seite.html` sind für eine Suchmaschine
 * zwei Adressen mit demselben Inhalt.
 */
import { artikel, artikelPfad, HAUPTARTIKEL as HAUPT } from '../src/data/articles.ts';
import { ratgeber } from '../src/data/ratgeber.ts';
import { THEMEN } from '../src/data/statistiken.ts';
import { categories, feldNr } from '../src/data/categories.ts';
import { providers } from '../src/data/providers.ts';
import { zahlwort } from '../src/lib/zahlwort.ts';

/*
  Platzhalter in den Artikeltexten: {anzahl} und {Anzahl} (am Satzanfang) werden
  zur Zahl der Einträge der jeweiligen Kategorie, als Wort.

  Warum: In Kategorie 10 stand „Sieben Portale“ und „alle sieben durchgehen“ von
  Hand im Text. Mit dem nächsten Eintrag wäre beides falsch gewesen – dieselbe
  Fehlerklasse wie die „neun Kategorien“, die nach Kategorie 10 an sieben
  Stellen stehen blieben.

  Deshalb bricht der Build ab, wenn eine Zahl von Hand vor einem Wort steht, das
  eine Menge aus den Daten bezeichnet. „Anbieter“ ist bewusst ausgenommen: In
  Kategorie 5 steht „kamen neun Anbieter dazu“ – eine Aussage über das Feedback
  auf den ersten Beitrag, keine Zählung der Daten.
*/
const MENGENWORT = /\b(zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|\d+)\s+(Kategorien|Lösungsfeldern?|Suchportale|Portale)\b/i;

function fuelle(wert, anzahl, ort) {
  if (typeof wert === 'string') {
    const treffer = wert.match(MENGENWORT);
    if (treffer) {
      throw new Error(
        `Von Hand geschriebene Zahl in ${ort}: „${treffer[0]}“. ` +
          '{anzahl} verwenden oder die Zahl aus den Daten ableiten.',
      );
    }
    const wort = zahlwort(anzahl);
    return wert
      .replaceAll('{Anzahl}', wort.charAt(0).toUpperCase() + wort.slice(1))
      .replaceAll('{anzahl}', wort);
  }
  if (Array.isArray(wert)) return wert.map((w, i) => fuelle(w, anzahl, `${ort}[${i}]`));
  if (wert && typeof wert === 'object') {
    return Object.fromEntries(Object.entries(wert).map(([k, v]) => [k, fuelle(v, anzahl, `${ort}.${k}`)]));
  }
  return wert;
}

/** Der Hauptartikel deckt Kategorie 6 (PIMS) ab und trägt den Begriffsteil. */
export const HAUPTARTIKEL = {
  kategorie: HAUPT.kategorie,
  datei: artikelPfad(HAUPT.slug),
  pfad: `/${artikelPfad(HAUPT.slug)}`,
  kurzTitel: 'Praxissoftware (PIMS) und Begriffe',
  prioritaet: '0.9',
};

/** Die Kategorie-Artikel, abgeleitet aus den redaktionellen Inhalten. */
export const KATEGORIE_ARTIKEL = artikel.map((a) => ({
  kategorie: a.kategorie,
  datei: artikelPfad(a.slug),
  pfad: `/${artikelPfad(a.slug)}`,
  kurzTitel: categories.find((c) => c.id === a.kategorie)?.title ?? a.h1,
  prioritaet: '0.8',
  inhalt: fuelle(a, providers.filter((p) => p.categories.includes(a.kategorie)).length, `Artikel ${a.slug}`),
}));

/**
 * Alle Artikel in Kategoriereihenfolge – so steht der Hauptartikel an
 * Position 6 und nicht am Ende. Die Reihenfolge ist die der Karte, damit
 * Leserinnen und Leser dieselbe Gliederung wiederfinden.
 */
export const ALLE_ARTIKEL = [HAUPTARTIKEL, ...KATEGORIE_ARTIKEL].sort(
  (a, b) => feldNr(a.kategorie) - feldNr(b.kategorie),
);

/** Nachschlagen für Querverweise: Kategorie-Nummer → Artikelseite. */
export const ARTIKEL_NACH_KATEGORIE = new Map(ALLE_ARTIKEL.map((s) => [s.kategorie, s]));

/**
 * Seiten außerhalb der Kategorie-Artikel. Sie stehen in der Sitemap und in
 * llms.txt, aber nicht in der Liste der Lösungsfelder.
 */
export const ENTWICKLUNG = {
  datei: 'entwicklung.html',
  pfad: '/entwicklung.html',
  kurzTitel: 'Wie die Marktübersicht gewachsen ist',
  prioritaet: '0.6',
};
/** Ratgeber: Seiten zu einer Regel oder einem Ablauf quer zu den Lösungsfeldern. */
export const RATGEBER_SEITEN = ratgeber.map((r) => ({
  datei: artikelPfad(r.slug),
  pfad: `/${artikelPfad(r.slug)}`,
  kurzTitel: r.kurzTitel,
  prioritaet: '0.7',
  inhalt: r,
}));
/** Wer die Übersicht herausgibt (SEO-Audit 25.11.2026: keine Autorenseite auf der eigenen Domain). */
export const UEBER = {
  datei: 'ueber.html',
  pfad: '/ueber.html',
  kurzTitel: 'Über den Herausgeber',
  prioritaet: '0.5',
};
/**
 * Wie die Einträge entstehen: Grundsätze, Aufnahmekriterien je Feld, Prüfung,
 * Offenlegung. Vorher verstreut über Startseite, Entwicklung und Über-Seite;
 * seit 18.12.2026 an einer Adresse, auf die das Schema (publishingPrinciples)
 * verweisen kann.
 */
export const METHODIK = {
  datei: 'methodik.html',
  pfad: '/methodik.html',
  kurzTitel: 'So entstehen die Einträge',
  prioritaet: '0.6',
};
/** Statistiken zur Digitalisierung (seit 29.12.2026), Daten in src/data/statistiken.ts. */
export const ZAHLEN = {
  datei: 'zahlen.html',
  pfad: '/zahlen.html',
  kurzTitel: 'Statistiken',
  prioritaet: '0.9',
};
/** Themenseiten zu den Statistiken. */
export const THEMEN_SEITEN = THEMEN.map((t) => ({
  datei: artikelPfad(t.slug),
  pfad: `/${artikelPfad(t.slug)}`,
  kurzTitel: t.kurzTitel,
  prioritaet: '0.8',
  inhalt: t,
}));
export const ZUSATZSEITEN = [ZAHLEN, ...THEMEN_SEITEN, ENTWICKLUNG, METHODIK, ...RATGEBER_SEITEN, UEBER];

/**
 * Anker eines Meilensteins auf der Entwicklungsseite. Der Atom-Feed
 * (gen-seo.mjs) verlinkt jeden Eintrag hierher – eine Funktion für beide,
 * damit Link und Ziel nicht auseinanderlaufen.
 */
export const meilensteinAnker = (m) =>
  `${m.datum}-${m.titel
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;
