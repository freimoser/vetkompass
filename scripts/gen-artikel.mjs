/**
 * Erzeugt alle Artikelseiten als statisches HTML.
 *
 * Zehn Seiten: ein Hauptartikel zu Praxissoftware samt Begriffsteil, dazu je
 * ein Artikel für die übrigen acht Kategorien der Karte. Die Karte bleibt das
 * Hauptthema – die Artikel erklären, was auf ihr steht.
 *
 * Warum statisch und nicht als Teil der React-Anwendung:
 *
 *  1. **Lesbarkeit ohne JavaScript.** Vor dem Vorrendern enthielt das
 *     ausgelieferte `index.html` null Zeichen Text. Googlebot rendert nach,
 *     GPTBot und ClaudeBot überwiegend nicht. Statische Seiten haben dieses
 *     Problem gar nicht erst.
 *  2. **Keine Routenlogik.** Auf GitHub Pages gibt es keinen Server, der eine
 *     unbekannte Adresse auf die Anwendung zurückführt. Eine Datei je Adresse
 *     ist die einzige Form, die dort zuverlässig funktioniert.
 *
 * Aufgabenteilung: Der Text steht in `src/data/articles.ts`, die Anbieter in
 * `src/data/providers.ts`, das Seitenverzeichnis in `scripts/seiten.mjs`.
 * Hier steht nur, wie daraus HTML wird.
 *
 * Aufruf: node scripts/gen-artikel.mjs
 */
import { KOPFLEISTE_CSS, kopfleisteHtml } from './kopfleiste.mjs';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { providers } from '../src/data/providers.ts';
import { AUFNAHME_STANDARD, PHASEN, categories, feldNr } from '../src/data/categories.ts';
import { HAUPTARTIKEL_DEFINITION } from '../src/data/articles.ts';
import { ZAHLEN_BRUECKE } from '../src/data/zahlenBruecke.ts';
import { ALLE_ARTIKEL, ARTIKEL_NACH_KATEGORIE, ENTWICKLUNG, HAUPTARTIKEL, METHODIK, RATGEBER_SEITEN, THEMEN_SEITEN, UEBER, ZAHLEN, meilensteinAnker } from './seiten.mjs';
import { AUS_HINWEISEN, BETEILIGUNG, FASSUNGEN, MEILENSTEINE } from '../src/data/historie.ts';
import { STATISTIKEN, VIDEO } from '../src/data/statistiken.ts';
import { zahlwort } from '../src/lib/zahlwort.ts';
import { HERAUSGEBER, MARKE, SCHWESTER, VERBUND } from '../src/config/verbund.ts';
import { EDITION } from '../src/config/edition.ts';
import { TRANSPARENZ } from '../src/config/transparenz.ts';
import { LEGAL } from '../src/config/legal.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'public');

const siteUrl = (process.env.VITE_SITE_URL || '').trim().replace(/\/+$/, '');
const hatDomain = /^https?:\/\//.test(siteUrl);

/*
  Cloudflare Web Analytics auf jeder erzeugten Seite – nicht nur auf der
  Startseite, die Vite baut. Bis zum 25.11.2026 fehlte das Zählskript auf allen
  Artikeln; gezählt hätte nur die Startseite, Besucher aus der Suche landen aber
  meist auf Artikeln. Ohne Token entsteht nichts (siehe vite.config.ts).
*/
const CF_TOKEN = (process.env.VITE_CF_ANALYTICS_TOKEN || '').trim();
const zaehlskript = CF_TOKEN
  ? `    <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${JSON.stringify({ token: CF_TOKEN })}'></script>\n`
  : '';
const absolut = (pfad) => (hatDomain ? `${siteUrl}${pfad}` : '');

const STAND_ISO = '2026-09-23';
const AUTOR = 'Thomas Freimoser';
const ROLLE = 'Experte für digitale Tiermedizin';

/*
  ------------------------------------------------------------------------
  Verweise nach außen
  ------------------------------------------------------------------------

  Entschieden am 24.09.2026: **Anbieterverweise folgen** – für alle Anbieter
  gleich, Petleo eingeschlossen. Eine Marktübersicht, die auf die Anbieter
  verweist, die sie beschreibt, ist ein redaktioneller Verweis und kein
  Link-Schema. Ihn zu entwerten, hätte nur den Zweck gehabt, Vorsicht zu
  demonstrieren.

  Die Gleichbehandlung trägt das: Jeder Anbieter bekommt genau einen Verweis je
  Kategorie, in der er steht, und die Sortierung ist alphabetisch. Es gibt
  keinen Anbieter mit mehr Verweisen, als seine Einordnung hergibt.

  **Eine Ausnahme bleibt, und sie ist der Grund, warum das trägt:** Der Verweis
  im Offenlegungskasten steht auf *jeder* Artikelseite. Ein seitenweit
  wiederholter Verweis auf das eigene Unternehmen ist genau das Muster, das
  Google als Eigenwerbung erkennt – und er wäre eine Bevorzugung, die die
  Tabellenverweise gerade nicht darstellen. Er trägt deshalb `nofollow`.
  Petleo profitiert damit wie jeder andere Anbieter, aber nicht darüber hinaus.
*/
const REL_OFFENLEGUNG = 'nofollow noopener';
const REL_ANBIETER = 'noopener external';

/*
  Angebote des Herausgebers, auf die die Artikel im Offenlegungskasten
  verweisen. Was hier nicht steht, erscheint nicht – es gibt keinen Zustand
  "kommt noch". Die Analyse-Seite wird ergänzt, sobald ihre Adresse feststeht.
*/
const VERBUNDENE_ANGEBOTE = [
  {
    name: 'Petleo',
    url: 'https://www.petleo.net',
    beschreibung:
      'Anbieter digitaler Lösungen für Tierarztpraxen. Der Herausgeber arbeitet als COO für ' +
      'das Unternehmen und ist als Late Co-Founder an ihm beteiligt.',
  },
];

const esc = (v) =>
  String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/* ================================================================== */
/* Bausteine                                                          */
/* ================================================================== */

const LAND = { DE: 'Deutschland', AT: 'Österreich', CH: 'Schweiz' };
/* Leere Länderliste heißt „nicht geprüft“ – nie einen Markt behaupten, der nicht belegt ist. */
const alphabetisch = (a, b) => a.name.localeCompare(b.name, 'de', { sensitivity: 'base' });

const kategorieVon = (id) => categories.find((c) => c.id === id);
const anbieterVon = (id) => providers.filter((p) => p.categories.includes(id)).sort(alphabetisch);

/** Eine Anbieterzeile. Der Name ist immer Text – ein Logo ist kein Name. */
/** Kurzbeschreibung in einer Kategorie – wie `descriptionFor` in src/lib/market.ts. */
const beschreibung = (p, id) => p.variants?.[id]?.description ?? p.description;
/** Wie merkmalFor in src/lib/market.ts – gleiche Regel für Tabelle und Karte. */
function merkmalVon(p, id) {
  if (!p.merkmal || p.variants?.[id]?.description) return null;
  const woerter = (t) => t.toLowerCase().match(/[a-zäöüß]{5,}/g) ?? [];
  const besch = new Set(woerter(p.description));
  const eigene = woerter(p.merkmal);
  const doppelt = eigene.filter((w) => besch.has(w)).length;
  return eigene.length && doppelt / eigene.length >= 0.5 ? null : p.merkmal;
}

/*
  Märkte: Ein Strich heißt „nicht geprüft“ – nie einen Markt behaupten, der
  nicht belegt ist. Früher stand „nicht geprüft“ in fast jeder Zeile (98-mal,
  SEO-Audit 25.11.2026: liest sich wie eine leere Tabelle). Ist in einer
  Tabelle für keinen Anbieter ein Markt geprüft, entfällt die Spalte ganz.
*/
/*
  Vergleichsspalten je Lösungsfeld (SEO-Audit 03.12.2026: Suchende vergleichen
  Eigenschaften). Die Werte stammen ausschließlich aus Beschreibung und
  belegtem Merkmal des Anbieters – nichts geraten. Fehlt die Angabe, steht
  ein Strich. Keine Bewertung: Die Spalten beschreiben, sie ordnen nicht.
*/
const quelltext = (p) =>
  [p.description, p.merkmal ?? '', ...Object.values(p.variants ?? {}).map((v) => v.description ?? '')]
    .join(' ')
    .toLowerCase();
function betrieb(p) {
  if (p.betriebsart) return p.betriebsart;
  const t = quelltext(p);
  const cloud = /cloud|browser|web-anwendung|webbasiert/.test(t);
  const lokal = /windows|installation vor ort|einzelplatz|netzbetrieb|eigenem server|client\/server|praxisrechner/.test(t);
  return cloud && lokal ? 'Cloud oder lokal' : cloud ? 'Cloud' : lokal ? 'lokal installiert' : '–';
}
function datenort(p) {
  const t = quelltext(p);
  if (/(server|hosting|gehostet)[^.;]{0,30}(deutschland|deutschen)|deutschen servern/.test(t)) return 'Deutschland';
  if (/server in der eu\b|eu-server/.test(t)) return 'EU';
  return '–';
}
function anerkennung(p) {
  const t = quelltext(p);
  const teile = [];
  if (/\batf\b|akademie für tierärztliche fortbildung/.test(t)) teile.push('ATF');
  if (/ag-tfa|ag tfa/.test(t)) teile.push('AG TFA');
  if (/\bötk\b|österreichische tierärztekammer/.test(t)) teile.push('ÖTK');
  if (/\bgst\b/.test(t)) teile.push('GST');
  return teile.join(', ') || '–';
}
function format(p) {
  const t = quelltext(p);
  const teile = [];
  if (/\blive\b/.test(t)) teile.push('live');
  if (/abruf|aufzeichnung|on demand/.test(t)) teile.push('auf Abruf');
  if (/e-learning/.test(t)) teile.push('E-Learning');
  return teile.join(', ') || '–';
}
const VERGLEICH = {
  4: [{ titel: 'Daten verarbeitet in', wert: datenort }],
  6: [
    { titel: 'Betrieb', wert: betrieb },
    { titel: 'Preise online', wert: (p) => (p.preiseOnline ? 'ja' : '–') },
  ],
  14: [
    { titel: 'Anerkennung', wert: anerkennung },
    { titel: 'Format', wert: format },
  ],
};

/*
  Märkte: Ein Strich heißt „nicht geprüft“ – nie einen Markt behaupten, der
  nicht belegt ist. Früher stand „nicht geprüft“ in fast jeder Zeile (98-mal,
  SEO-Audit 25.11.2026: liest sich wie eine leere Tabelle). Ist in einer
  Tabelle für keinen Anbieter ein Markt geprüft, entfällt die Spalte ganz.
*/
function zeile(p, id, mitMaerkten) {
  // Name wie im Feld (z. B. „Petleo.ai“ unter den KI-Assistenten) – sonst
  // hießen derselbe Eintrag in zwei Tabellen eines Artikels unterschiedlich.
  const anzeige = p.variants?.[id]?.label ?? p.name;
  const name = p.website
    ? `<a href="${esc(p.website)}" rel="${REL_ANBIETER}">${esc(anzeige)}</a>`
    : esc(anzeige);
  const markt = p.countries.length ? p.countries.map((c) => LAND[c]).join(', ') : '–';
  const extra = (VERGLEICH[id] ?? [])
    .map((sp) => `\n          <td class="nowrap"><span class="nur-mobil">${esc(sp.titel)}: </span>${esc(sp.wert(p))}</td>`)
    .join('');
  return `        <tr>
          <th scope="row">${name}${vonPetleo(p) ? '<br><a class="merkmal" href="#offenlegung-titel">Offenlegung</a>' : ''}</th>
          <td>${esc(beschreibung(p, id))}${merkmalVon(p, id) ? `<br><span class="merkmal">${esc(merkmalVon(p, id))}</span>` : ''}</td>${extra}${
            mitMaerkten ? `\n          <td class="nowrap"><span class="nur-mobil">Märkte: </span>${esc(markt)}</td>` : ''
          }
        </tr>`;
}

function tabelle(liste, id) {
  const mitMaerkten = liste.some((p) => p.countries.length);
  const spalten = VERGLEICH[id] ?? [];
  const hinweise = [];
  if (spalten.length) hinweise.push(`${spalten.map((sp) => sp.titel).join(' und ')}: nach Angaben auf der Seite des Anbieters; – heißt, dort nicht angegeben.`);
  if (mitMaerkten && liste.some((p) => !p.countries.length)) hinweise.push('Märkte: – heißt noch nicht geprüft. Eingetragen ist nur, was auf der Seite des Anbieters steht.' + (id === 6 ? ' Ein Land steht auch dort, wo die Software dessen Vorschriften oder Register nennt, etwa die deutsche Gebührenordnung.' : ''));
  return `      <table>
        <thead>
          <tr><th scope="col">Anbieter</th><th scope="col">Kurzbeschreibung</th>${spalten.map((sp) => `<th scope="col">${esc(sp.titel)}</th>`).join('')}${mitMaerkten ? '<th scope="col">Märkte</th>' : ''}</tr>
        </thead>
        <tbody>
${liste.map((p) => zeile(p, id, mitMaerkten)).join('\n')}
        </tbody>
      </table>${hinweise.length ? `\n      <p class="muted">${hinweise.map(esc).join(' ')}</p>` : ''}`;
}

/**
 * Querverweise mit Begründung.
 *
 * Der Unterschied zu einer Linkliste ist der Satz dahinter: Er sagt, warum
 * dort weiterzulesen ist. Ohne ihn wäre das ein Linkteppich, und Google
 * behandelt Linkteppiche entsprechend.
 */
function abgrenzungsBlock(eintraege) {
  if (eintraege.length === 0) return '';
  const punkte = eintraege
    .map(({ kategorie, grund }) => {
      const ziel = ARTIKEL_NACH_KATEGORIE.get(kategorie);
      const kat = kategorieVon(kategorie);
      if (!ziel || !kat) return '';
      return `        <li>
          <a href="${esc(ziel.datei)}"><strong>${esc(kat.title)}</strong></a>:
          ${esc(grund)}
        </li>`;
    })
    .filter(Boolean)
    .join('\n');

  return `      <h2 id="abgrenzung">Wo das Lösungsfeld aufhört</h2>
      <p>
        Die Übersicht trennt ${zahlwort(categories.length)} Lösungsfelder. So grenzt sich dieses Feld
        von den benachbarten ab:
      </p>
      <ul class="verweise">
${punkte}
      </ul>`;
}

/** Verweise in den Begriffsteil des Hauptartikels. */
function begriffsBlock(ids, aktuelleDatei) {
  if (ids.length === 0) return '';
  const ziel = aktuelleDatei === HAUPTARTIKEL.datei ? '' : HAUPTARTIKEL.datei;
  const namen = {
    pims: 'PIMS',
    'cloud-on-premise': 'Cloud und On-Premise',
    'ambient-dokumentation': 'Ambient-Dokumentation',
    videosprechstunde: 'Praxiseigene und offene Videosprechstunde',
    intake: 'Intake und Self-Check-in',
    patientenportal: 'Patientenportal und Tierhalter-App',
    recall: 'Recall',
    schnittstelle: 'Schnittstelle',
  };
  const punkte = ids
    .filter((id) => namen[id])
    .map((id) => `<a href="${esc(ziel)}#begriff-${esc(id)}">${esc(namen[id])}</a>`)
    .join(' · ');
  return `      <p class="begriffe-verweis">
        <strong>Begriffe in diesem Artikel:</strong> ${punkte}
      </p>`;
}

/** Navigation über alle Artikel. Steht auf jeder Seite, unten. */
function weiterlesen(aktuellerPfad) {
  const punkte = ALLE_ARTIKEL.map((s) => {
    const aktiv = s.pfad === aktuellerPfad;
    const kat = kategorieVon(s.kategorie);
    const nr = `<span class="nr">${feldNr(s.kategorie)}</span>`;
    return aktiv
      ? `        <li class="aktiv">${nr} ${esc(kat?.title ?? s.kurzTitel)} <span class="muted">(Sie sind hier)</span></li>`
      : `        <li>${nr} <a href="${esc(s.datei)}">${esc(kat?.title ?? s.kurzTitel)}</a></li>`;
  }).join('\n');

  return `      <nav class="weiterlesen" aria-label="Weitere Artikel" data-seitenstand="aus">
      <h2 id="weiterlesen">Alle ${zahlwort(categories.length)} Lösungsfelder</h2>
      <p>
        Die <a href="./">interaktive Marktübersicht</a> zeigt alle aufgenommenen Anbieter auf einen Blick.
        Diese Artikel erklären die einzelnen Felder:
      </p>
      <ol class="artikelliste">
${punkte}
      </ol>${
        RATGEBER_SEITEN.length
          ? `
      <h3>Statistiken und Ratgeber</h3>
      <ul class="verweise">
        <li>${aktuellerPfad === ZAHLEN.pfad ? 'Die digitale Tierarztpraxis in Zahlen <span class="muted">(Sie sind hier)</span>' : `<a href="${ZAHLEN.datei}">Die digitale Tierarztpraxis in Zahlen</a>`}</li>
${THEMEN_SEITEN.map((t) => `        <li>${t.pfad === aktuellerPfad ? `${esc(t.inhalt.h1)} <span class="muted">(Sie sind hier)</span>` : `<a href="${t.datei}">${esc(t.inhalt.h1)}</a>`}</li>`).join('\n')}
${RATGEBER_SEITEN.map((r) =>
  r.pfad === aktuellerPfad
    ? `        <li>${esc(r.inhalt.h1)} <span class="muted">(Sie sind hier)</span></li>`
    : `        <li><a href="${esc(r.datei)}">${esc(r.inhalt.h1)}</a></li>`,
).join('\n')}
      </ul>`
          : ''
      }
      </nav>`;
}

/**
 * Offenlegung. Steht am Ende jedes Artikels, nicht nur im Impressum.
 *
 * Eine Offenlegung, die man suchen muss, ist keine. Sie steht deshalb auf
 * jeder Seite, auf der ein verbundener Anbieter überhaupt vorkommen kann.
 */
const vonPetleo = (p) => p.id === 'petleo' || p.id.startsWith('petleo-');
const petleoImFeld = (kategorieId) =>
  Boolean(kategorieId) && providers.some((p) => vonPetleo(p) && p.categories.includes(kategorieId));
/** Kurzfassung unter dem Einstieg (SEO-Audit 30.12.2026: Der Kasten am Ende kommt zu spät). */
const offenlegungKurz = (kategorieId) =>
  petleoImFeld(kategorieId)
    ? `\n      <p class="muted" data-seitenstand="aus"><strong>Offenlegung:</strong> Der Herausgeber arbeitet als COO für Petleo und ist an dem Unternehmen beteiligt. Petleo steht in diesem Lösungsfeld. <a href="#offenlegung-titel">Mehr dazu</a></p>`
    : '';

function offenlegung(kategorieId) {
  const petleoDrin = petleoImFeld(kategorieId);

  const angebote = VERBUNDENE_ANGEBOTE.map(
    (a) =>
      `          <li>
            <a href="${esc(a.url)}" rel="${REL_OFFENLEGUNG}">${esc(a.name)}</a>:
            ${esc(a.beschreibung)}
          </li>`,
  ).join('\n');

  return `      <aside class="offenlegung" aria-labelledby="offenlegung-titel" data-seitenstand="aus">
        <h2 id="offenlegung-titel">Offenlegung</h2>
        <p>
          ${esc(AUTOR)} arbeitet als COO für die Petleo GmbH und ist als Late Co-Founder an ihr
          beteiligt. Darüber hinaus ist er in der FleXChange-Medical GmbH aktiv.${
            petleoDrin
              ? ' <strong>Petleo ist in genau diesem Lösungsfeld vertreten.</strong> Eine im strengen Sinne neutrale Darstellung kann dieser Artikel deshalb nicht sein. Das sollte man beim Lesen wissen.'
              : ''
          }
        </p>
        <p>
          Die Sortierung ist rein alphabetisch, es gibt keine Rangfolge,
          keine Bewertung und keine bezahlten Platzierungen. Die Aufnahme folgt für alle
          Anbieter denselben Kriterien und ist kostenfrei. Jeder Eintrag erhält genau einen
          Verweis je Lösungsfeld${petleoDrin ? ', auch die von Petleo' : ''}.
        </p>
        <ul>
${angebote}
        </ul>
        <p class="muted">
          Ausführlich im Abschnitt <a href="./#transparenz">„Zur Transparenz"</a> der
          Marktübersicht.
        </p>
      </aside>`;
}

/* ================================================================== */
/* Seitengerüst                                                       */
/* ================================================================== */

const STIL = `      :root {
        color-scheme: light;
        --ink: #0f1419;
        --ink-soft: #333c45;
        --muted: #5b6874;
        --brand: #176595;
        --line: #bfe2f6;
        --line-soft: #dceffa;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        padding: 3rem 1.25rem 5rem;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
          'Helvetica Neue', Arial, 'Noto Sans', sans-serif;
        color: var(--ink);
        background: #fff;
        line-height: 1.65;
        -webkit-font-smoothing: antialiased;
      }
      main { max-width: 48rem; margin: 0 auto; }
      h1 { font-size: 1.9rem; letter-spacing: -0.02em; margin: 0 0 0.5rem; line-height: 1.2; }
      h2 {
        font-size: 1.15rem;
        margin: 3rem 0 1rem;
        padding-top: 1.25rem;
        border-top: 1px solid var(--line-soft);
      }
      h3 { font-size: 1rem; margin: 0 0 0.4rem; }
      p, li { margin: 0 0 1rem; color: var(--ink-soft); }
      ul, ol { padding-left: 1.25rem; }
      a { color: var(--brand); }
      a:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }
      /*
        Das Wachstumsdiagramm skaliert mit der Breite. Auf 375 px schrumpften
        die Beschriftungen auf rund 5 px – lesbar nur mit Lupe.
      */
      @media (max-width: 600px) { svg.wachstum text { font-size: 21px; } }
      /*
        Tippflächen mindestens 24 px (WCAG 2.2, 2.5.8). Gemessen waren in Listen
        und Tabellen 18–23 px – mit dem Daumen trifft man daneben. Links im
        Fließtext sind ausgenommen, wie es das Kriterium auch vorsieht.
      */
      .back, .verweise a, .artikelliste a, th a, footer a {
        display: inline-flex; align-items: center; min-height: 24px;
      }
      code { font-size: 0.9em; background: #f0f8fd; padding: 0.05rem 0.3rem; border-radius: 0.25rem; }
      .back { display: inline-block; margin-bottom: 2rem; font-size: 0.875rem; }
      .lead {
        border: 1px solid var(--line);
        border-radius: 0.75rem;
        background: #f0f8fd;
        padding: 1.25rem 1.5rem;
        margin: 0 0 2.5rem;
      }
      .lead p:last-child { margin-bottom: 0; }
      .lead .definition { color: var(--ink); font-weight: 600; }
      .lead strong { color: var(--ink); }
      table { border-collapse: collapse; width: 100%; margin: 0 0 1.5rem; font-size: 0.9375rem; }
      th, td {
        text-align: left;
        padding: 0.7rem 0.75rem;
        border-bottom: 1px solid var(--line-soft);
        vertical-align: top;
      }
      thead th { color: var(--ink); font-weight: 600; white-space: nowrap; }
      tbody th { font-weight: 600; color: var(--ink); white-space: nowrap; }
      td { color: var(--ink-soft); }
      .nowrap { white-space: nowrap; font-size: 0.875rem; color: var(--muted); }
      .begriff, .frage { margin: 0 0 1.75rem; }
      .begriff h3 span { font-weight: 400; }
      .muted { color: var(--muted); font-size: 0.9375rem; }
      .merkmal { color: var(--muted); font-size: 0.875rem; }
      .feldbild { margin: 2rem 0 2.5rem; }
      .feldbild img { display: block; width: 100%; height: auto; border: 1px solid var(--line); border-radius: 0.75rem; }
      .feldbild figcaption { margin-top: 0.5rem; font-size: 0.875rem; color: var(--muted); }
      .meta { color: var(--muted); font-size: 0.875rem; margin: 0 0 2rem; }
      .pruefliste li { margin-bottom: 0.6rem; }
      .verweise { list-style: none; padding: 0; }
      .verweise li {
        border-left: 3px solid var(--line);
        padding: 0.1rem 0 0.1rem 0.9rem;
        margin-bottom: 1rem;
      }
      .begriffe-verweis {
        font-size: 0.9375rem;
        background: #f7fbfe;
        border-radius: 0.5rem;
        padding: 0.8rem 1rem;
      }
      .begriffe-verweis strong { color: var(--ink); }
      .artikelliste { list-style: none; padding: 0; }
      .artikelliste li { margin-bottom: 0.55rem; }
      .artikelliste .nr {
        display: inline-block;
        min-width: 1.5rem;
        font-weight: 700;
        color: var(--brand);
        font-variant-numeric: tabular-nums;
      }
      .artikelliste .aktiv { color: var(--ink); font-weight: 600; }
      .offenlegung {
        margin-top: 3rem;
        border: 1px solid var(--line);
        border-radius: 0.75rem;
        background: #fbfdff;
        padding: 1.25rem 1.5rem;
      }
      .offenlegung h2 { margin: 0 0 0.75rem; border: 0; padding: 0; font-size: 1rem; }
      .offenlegung p:last-of-type { margin-bottom: 0; }
      /* Methodik-Seite */
      .m-sprung { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0 0 1rem; }
      .m-sprung a { display: inline-flex; align-items: center; min-height: 32px; padding: 0 0.8rem; border: 1px solid var(--line); border-radius: 999px; font-size: 0.8125rem; font-weight: 600; text-decoration: none; background: #fbfdff; }
      .m-sprung a:hover { background: #f0f8fd; }
      .m-raster { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)); margin: 0 0 1.5rem; }
      .m-raster.m-eins { grid-template-columns: 1fr; }
      @media (min-width: 40rem) { .m-raster.m-zwei { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      .m-karte { border: 1px solid var(--line-soft); border-radius: 0.75rem; padding: 0.9rem 1rem; background: #fff; }
      .m-karte h3 { font-size: 0.95rem; margin: 0 0 0.35rem; color: var(--ink); }
      .m-karte p { margin: 0; font-size: 0.9rem; line-height: 1.55; }
      .m-karte .nr, .m-felder .nr { display: inline-block; min-width: 1.4rem; font-weight: 700; color: var(--brand); font-variant-numeric: tabular-nums; }
      .m-schritte { list-style: none; padding: 0; margin: 0 0 1rem; display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); }
      .m-schritt { margin: 0; border-radius: 0.75rem; border: 1px solid var(--line); background: #fbfdff; overflow: hidden; }
      .m-schritt-titel { margin: 0; padding: 0.55rem 0.9rem; background: var(--brand); color: #fff; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
      .m-begleitend .m-schritt-titel { background: #fff; color: var(--ink); border-bottom: 1px dashed var(--line); }
      .m-breit { grid-column: 1 / -1; }
      .m-breit .m-schritt-titel { background: var(--ink-soft); }
      .m-schritt-text { margin: 0; padding: 0.55rem 0.9rem 0; font-size: 0.8125rem; color: var(--muted); }
      .m-felder { list-style: none; padding: 0.4rem 0.9rem 0.7rem; margin: 0; }
      .m-felder li { margin: 0 0 0.3rem; font-size: 0.875rem; line-height: 1.4; }
      .m-felder .muted { font-size: 0.75rem; }
      .m-regel { border-left: 4px solid var(--brand); background: #f0f8fd; border-radius: 0 0.75rem 0.75rem 0; padding: 0.9rem 1.1rem; margin: 0 0 1.25rem; }
      .m-regel p { margin: 0; }
      .m-regel-titel { font-weight: 700; color: var(--ink); margin-bottom: 0.3rem !important; }
      .m-tabelle { overflow-x: auto; margin: 0 0 1.5rem; }
      .m-tabelle th, .m-tabelle td { padding: 0.5rem 0.6rem; }
      .m-tabelle tbody th { white-space: normal; font-weight: 500; }
      .m-nr { font-weight: 700; color: var(--brand); font-variant-numeric: tabular-nums; width: 2.5rem; }
      .m-zahl { font-variant-numeric: tabular-nums; width: 5rem; }
      .m-ablauf { list-style: none; counter-reset: schritt; padding: 0; margin: 0 0 1rem; display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); }
      .m-ablauf li { counter-increment: schritt; margin: 0; border: 1px solid var(--line-soft); border-radius: 0.75rem; padding: 0.9rem 1rem; font-size: 0.9rem; }
      .m-ablauf li::before { content: counter(schritt); display: inline-flex; align-items: center; justify-content: center; width: 1.6rem; height: 1.6rem; border-radius: 50%; background: var(--brand); color: #fff; font-weight: 700; font-size: 0.8125rem; margin-bottom: 0.5rem; }
      .m-ablauf strong { display: block; color: var(--ink); }
      .m-ablauf span { display: block; color: var(--ink-soft); line-height: 1.5; }
      .m-aktion { display: block; border: 1px solid var(--line); border-radius: 0.75rem; padding: 0.9rem 1rem; text-decoration: none; background: #fbfdff; }
      .m-aktion:hover { background: #f0f8fd; }
      .m-aktion strong { display: block; color: var(--brand); }
      .m-aktion span { display: block; font-size: 0.85rem; color: var(--muted); margin-top: 0.2rem; }
      .m-frage { border-bottom: 1px solid var(--line-soft); padding: 0.75rem 0; }
      .m-frage summary { cursor: pointer; font-weight: 600; color: var(--ink); min-height: 24px; }
      .m-frage p { margin: 0.6rem 0 0.25rem; }
      #offenlegung { margin-top: 3rem; }
      /* Statistikseite */
      .statistik { border: 1px solid var(--line); border-radius: 0.75rem; padding: 1.25rem 1.4rem; margin: 0 0 1.5rem; background: #fff; }
      .statistik h2, .statistik h3 { margin-top: 0; border: 0; padding: 0; font-size: 1.1rem; line-height: 1.35; }
      .statistik .kern { color: var(--ink); }
      .balken { list-style: none; padding: 0; margin: 1.25rem 0; }
      .balken li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.2rem 0.75rem; margin: 0 0 0.85rem; font-size: 0.9375rem; line-height: 1.4; }
      .balken b { color: var(--ink); font-variant-numeric: tabular-nums; white-space: nowrap; }
      .balken i { grid-column: 1 / -1; display: block; height: 0.8rem; border-radius: 0.25rem; background: var(--line-soft); overflow: hidden; }
      .balken i::before { content: ''; display: block; height: 100%; width: var(--w); background: var(--brand); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .statistik .angaben { font-size: 0.8125rem; line-height: 1.5; color: var(--muted); margin: 0; }
      .statistik .angaben + .angaben { margin-top: 0.4rem; }
      .statistik-video { display: block; width: 100%; height: auto; border: 1px solid var(--line); border-radius: 0.75rem; background: #f7fbfe; }
      .kennzahlen {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(7.5rem, 1fr));
        gap: 0.75rem;
        margin: 0 0 2.5rem;
        padding: 0;
        list-style: none;
      }
      .kennzahlen li {
        margin: 0;
        border: 1px solid var(--line);
        border-radius: 0.75rem;
        padding: 0.8rem 0.85rem;
        background: #fbfdff;
      }
      .kennzahlen strong {
        display: block;
        font-size: 1.6rem;
        line-height: 1.15;
        color: var(--brand);
        font-variant-numeric: tabular-nums;
      }
      .kennzahlen span { display: block; margin-top: 0.3rem; font-size: 0.8125rem; line-height: 1.35; color: var(--muted); }
      figure { margin: 0 0 2.5rem; }
      figure img { display: block; width: 100%; height: auto; border: 1px solid var(--line); border-radius: 0.5rem; }
      figcaption { font-size: 0.9375rem; color: var(--ink-soft); margin-top: 0.75rem; }
      figcaption strong { color: var(--ink); }
      .diagramm svg { width: 100%; height: auto; display: block; }
      .chronik { list-style: none; padding: 0; border-left: 2px solid var(--line); }
      .chronik li { position: relative; padding: 0 0 1.1rem 1.25rem; margin: 0; }
      .chronik li::before {
        content: '';
        position: absolute;
        left: -0.4rem;
        top: 0.5rem;
        width: 0.7rem;
        height: 0.7rem;
        border-radius: 50%;
        background: var(--brand);
      }
      .chronik time { display: block; font-size: 0.8125rem; color: var(--muted); font-variant-numeric: tabular-nums; }
      .chronik strong { color: var(--ink); }
      .ueberleitung {
        margin: 3rem 0 0;
        border-radius: 0.75rem;
        background: #0f4c5c;
        color: #fff;
        padding: 1.5rem 1.6rem;
      }
      .ueberleitung h2 { margin: 0 0 0.6rem; border: 0; padding: 0; color: #fff; font-size: 1.15rem; }
      .ueberleitung p { color: #e6f0f2; }
      .ueberleitung p:last-child { margin-bottom: 0; }
      .ueberleitung a { color: #fff; font-weight: 600; }
      footer {
        margin-top: 3.5rem;
        padding-top: 1.5rem;
        border-top: 1px solid var(--line-soft);
        font-size: 0.875rem;
        color: var(--muted);
      }
      footer a { color: var(--muted); }
      .nur-mobil { display: none; }
      @media (max-width: 60rem) {
        table, thead, tbody, tr, th, td { display: block; }
        thead { display: none; }
        tbody tr { border-bottom: 1px solid var(--line); padding: 0.75rem 0; }
        th, td { border: 0; padding: 0.15rem 0; }
        /*
          Ohne Spaltenkopf stand unter jedem Anbieter nur „nicht geprüft“ – das
          las sich wie „Anbieter nicht geprüft“. Gemeint sind die Länder.
        */
        .nur-mobil { display: inline; }
      }`;

/*
  Vorschaubild je Lösungsfeld (scripts/gen-grafik.mjs, og/kategorie/<slug>.png).
  Ohne Kategorie – Entwicklungsseite – bleibt das Gesamtbild.
*/
function vorschau(kategorie) {
  const kat = kategorie ? kategorieVon(kategorie) : null;
  return kat
    ? { bild: `/og/kategorie/${kat.slug}.png`, alt: `${kat.title}: Anbieter im DACH-Markt, aus der Marktübersicht Die digitale Tierarztpraxis.` }
    : { bild: '/og/marktuebersicht.png', alt: 'Marktübersicht: digitale Lösungen für Tierarztpraxen im DACH-Markt, gegliedert nach Lösungsfeldern.' };
}

/*
  Kasten „Aus dem Verbund“ neben jedem Artikel (Wunsch 25.11.2026): auf
  breiten Bildschirmen rechts neben dem Text und beim Scrollen sichtbar, sonst
  unter dem Artikel. Steht außerhalb von <main> – zählt deshalb nicht als
  Inhaltsänderung im Seitenstand. Unternehmen mit Beteiligung oder Tätigkeit
  des Herausgebers tragen die Offenlegung direkt am Eintrag.
*/
/*
  „Was die Zahlen sagen“: Statistiken der Schwesterseite Tiermedizin in Zahlen,
  die zeigen, warum ein Lösungsfeld für Praxen zählt (Wunsch 26.11.2026). Jede
  Zahl steht wörtlich im verlinkten Artikel, siehe src/data/zahlenBruecke.ts.
  Ohne passenden Artikel entfällt der Abschnitt – kein Platzhalter.
*/
function zahlenAbschnitt(kategorie) {
  const verweise = ZAHLEN_BRUECKE[kategorie] ?? [];
  const eigene = STATISTIKEN.filter((s) => s.felder.includes(kategorie));
  if (!verweise.length && !eigene.length) return '';
  /*
    Höchstens vier Zahlen, je Themenseite eine, zuerst aus dem eigenen Feld
    (SEO-Audit 30.12.2026: 17 Absätze unter Praxismarketing). Der Rest steht
    vollständig auf den Themenseiten, die darunter verlinkt sind.
  */
  const themen = [...new Set(eigene.map((s) => s.thema))]
    .map((slug) => THEMEN_SEITEN.find((t) => t.inhalt.slug === slug))
    .sort((a, b) => (b.inhalt.kategorie === kategorie) - (a.inhalt.kategorie === kategorie));
  const auswahl = themen.slice(0, 4).map((t) => eigene.find((s) => s.thema === t.inhalt.slug));
  return `
      <section class="zahlen" aria-labelledby="zahlen-titel">
        <h2 id="zahlen-titel">Was die Zahlen sagen</h2>${
          eigene.length
            ? `
        <ul>
${auswahl.map((s) => `          <li>${esc(s.kern)} <a href="${statistikLink(s)}">${esc(s.titel)}</a></li>`).join('\n')}
        </ul>
        <p>Alle Zahlen mit Diagramm und Quelle: ${themen.map((t) => `<a href="${t.datei}">${esc(t.inhalt.kurzTitel)}</a>`).join(', ')}.</p>`
            : ''
        }${
          verweise.length
            ? `
        <p>
          Statistiken aus <a href="${esc(SCHWESTER.url)}">${esc(SCHWESTER.name)}</a>, der Schwesterseite
          vom selben Herausgeber. Dort steht jede Zahl mit Quelle und Jahr.
        </p>
        <ul>
${verweise.map((v) => `          <li>${esc(v.satz)} <a href="${esc(v.url)}">${esc(v.titel)}</a></li>`).join('\n')}
        </ul>`
            : ''
        }
      </section>
`;
}

/*
  Abbildung je Lösungsfeld (SEO-Audit 03.12.2026: keine Bilder in den
  Artikeln). Das Bild ist dasselbe, das gen-grafik.mjs als Vorschau erzeugt –
  aus den Daten, also nie veraltet. Die Bildunterschrift nennt Zahl, Stand und
  Sortierung, damit sie auch ohne Bild als Aussage taugt.
*/
function feldAbbildung(kategorieId) {
  const kat = kategorieVon(kategorieId);
  const n = anbieterVon(kategorieId).length;
  return `
      <figure class="feldbild">
        <img src="og/kategorie/${kat.slug}.png" width="1200" height="630" loading="lazy"
          alt="Logos der ${n} Anbieter im Lösungsfeld ${esc(kat.title)}">
        <figcaption>Alle ${n} Anbieter im Lösungsfeld „${esc(kat.title)}“, alphabetisch und ohne Rangfolge. Stand: ${esc(EDITION)}. Quelle: Marktübersicht „Die digitale Tierarztpraxis“.</figcaption>
      </figure>
`;
}

function verbundKasten() {
  const eintraege = VERBUND.map(
    (v) => `        <li>
          <a href="${esc(v.url)}" rel="${'offenlegung' in v ? REL_OFFENLEGUNG : 'noopener'}">${esc(v.name)}</a>
          <span class="rolle">${esc(v.rolle)}</span>
          <span class="text">${esc(v.beschreibung)}</span>${
            v.offenlegung ? `\n          <span class="offen">Offenlegung: ${esc(v.offenlegung)}</span>` : ''
          }
        </li>`,
  ).join('\n');
  return `    <aside class="verbund" aria-labelledby="verbund-titel" data-seitenstand="aus">
      <p class="verbund-titel" id="verbund-titel">Aus dem Verbund</p>
      <ul>
${eintraege}
      </ul>
    </aside>`;
}

function seite({ pfad, titleTag, description, schema, koerper, krume, kategorie }) {
  const og = vorschau(kategorie);
  /*
    BreadcrumbList auf jeder Artikelseite: Marktübersicht → Artikel. Sie ordnet
    die Seite für Suchmaschinen ins Themenfeld ein und ersetzt in den
    Ergebnissen die nackte Adresse durch einen lesbaren Pfad. Nur mit Domain –
    die Einträge brauchen absolute Adressen, genau wie das Canonical.
  */
  const krumen = hatDomain
    ? [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Marktübersicht', item: `${siteUrl}/` },
            { '@type': 'ListItem', position: 2, name: krume ?? titleTag, item: absolut(pfad) },
          ],
        },
      ]
    : [];
  /*
    Die Website als eigene Einheit auf jeder Seite, nicht nur auf der
    Startseite: Das GEO-Audit vom 14.10.2026 fand auf den Artikeln keine
    Marke im Schema – dort stand nur „Die digitale Tierarztpraxis“ im Titel,
    „Tiermedizin in digital“ nur im og:site_name.
  */
  /*
    Website und Herausgeber je einmal als Knoten, alle anderen verweisen per
    @id darauf. Bis 25.11.2026 stand die Person in jedem Artikel zweimal voll
    ausgeschrieben (author, publisher) – gleich, aber fehleranfällig.
  */
  const website = hatDomain
    ? [
        {
          '@type': 'WebSite',
          '@id': `${siteUrl}/#website`,
          url: `${siteUrl}/`,
          name: MARKE,
          alternateName: 'Die digitale Tierarztpraxis',
          inLanguage: 'de',
          publisher: { '@id': `${siteUrl}/#herausgeber` },
          publishingPrinciples: absolut(METHODIK.pfad),
        },
        PERSON,
      ]
    : [];
  // Google empfiehlt für Article ein Bild; es ist dasselbe wie die Social-Vorschau.
  const mitBild = schema.map((n) =>
    hatDomain && n['@type'] === 'Article' && !n.image
      ? { ...n, image: { '@type': 'ImageObject', url: absolut(og.bild), width: 1200, height: 630 } }
      : n,
  );
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': [...website, ...mitBild, ...krumen] }, null, 2)
    .split('\n')
    .map((l) => `      ${l}`)
    .join('\n');

  return `<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(titleTag)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="author" content="${esc(AUTOR)}" />
${hatDomain ? `    <link rel="canonical" href="${esc(absolut(pfad))}" />\n` : ''}    <link rel="icon" href="favicon.svg" type="image/svg+xml" />
    <link rel="icon" href="favicon-96.png" sizes="96x96" type="image/png" />
${hatDomain ? `    <link rel="alternate" type="application/atom+xml" title="${esc(MARKE)} – Änderungen" href="${esc(absolut('/feed.xml'))}" />\n` : ''}
    <link rel="icon" href="favicon-32.png" sizes="32x32" type="image/png" />
    <link rel="apple-touch-icon" href="apple-touch-icon.png" />
    <meta name="theme-color" content="#2b9ad8" />

    <meta property="og:type" content="article" />
    <meta property="og:title" content="${esc(titleTag)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:locale" content="de_DE" />
    <meta property="og:site_name" content="${esc(MARKE)}" />
${
  hatDomain
    ? `    <meta property="og:url" content="${esc(absolut(pfad))}" />\n    <meta property="og:image" content="${esc(absolut(og.bild))}" />\n    <meta property="og:image:width" content="1200" />\n    <meta property="og:image:height" content="630" />\n    <meta property="og:image:alt" content="${esc(og.alt)}" />\n    <meta name="twitter:image" content="${esc(absolut(og.bild))}" />\n`
    : ''
}    <meta name="twitter:card" content="summary_large_image" />

    <script type="application/ld+json">
${ld}
    </script>

    <style>
${STIL}
      ${KOPFLEISTE_CSS}
      .raster > .verbund { max-width: 48rem; margin: 3rem auto 0; }
      .verbund { border: 1px solid var(--line); border-radius: 0.75rem; background: #f7fbfe; padding: 1rem 1.1rem; font-size: 0.875rem; }
      .verbund-titel { margin: 0 0 0.6rem; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--brand); }
      .verbund ul { list-style: none; margin: 0; padding: 0; }
      .verbund li { margin: 0 0 0.9rem; }
      .verbund li:last-child { margin-bottom: 0; }
      .verbund a { font-weight: 600; display: inline-flex; min-height: 24px; align-items: center; }
      .verbund .rolle, .verbund .text, .verbund .offen { display: block; }
      .verbund .rolle { font-size: 0.75rem; color: var(--muted); }
      .verbund .text { color: var(--ink-soft); margin-top: 0.2rem; }
      .verbund .offen { color: var(--muted); font-style: italic; margin-top: 0.2rem; }
      @media (min-width: 80rem) {
        .raster { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 48rem) minmax(0, 1fr); column-gap: 2.5rem; align-items: start; }
        .raster > main { grid-column: 2; margin: 0; }
        .raster > .verbund { grid-column: 3; position: sticky; top: 5rem; max-width: 17rem; margin: 4.5rem 0 0; }
      }
      @media print { .verbund { display: none; } }
    </style>
  </head>
  <body>
${kopfleisteHtml()}
    <div class="raster">
    <main id="inhalt">
${koerper}

      <footer>
        <p>
          Alle genannten Marken-, Produkt- und Unternehmensnamen sind Eigentum der jeweiligen
          Rechteinhaber. Ihre Nennung erfolgt ausschließlich zu Informationszwecken im Rahmen
          dieser Marktübersicht; eine geschäftliche Verbindung entsteht daraus nicht.
        </p>
        <p>
          <a href="./">Marktübersicht</a> ·
          <a href="./#transparenz">Transparenz</a> ·
          <a href="${METHODIK.datei}">Methodik</a> ·
          <a href="entwicklung.html">Entwicklung</a> ·
          <a href="impressum.html#kontakt">Kontakt</a> ·
          <a href="impressum.html">Impressum</a> ·
          <a href="datenschutz.html">Datenschutz</a> ·
          <a href="haftungsausschluss.html">Haftungsausschluss</a>
        </p>
        <p>
          Herausgeber: <a href="${esc(HERAUSGEBER.sameAs[0])}" rel="me noopener">${esc(HERAUSGEBER.name)} auf LinkedIn</a>.
          Schwesterseite vom selben Herausgeber:
          <a href="${esc(SCHWESTER.url)}">${esc(SCHWESTER.name)}</a>.
          ${esc(SCHWESTER.beschreibung)}
        </p>
      </footer>
    </main>
${verbundKasten()}
    </div>
${zaehlskript}  </body>
</html>
`;
}

/*
  Sichtbares Änderungsdatum. Google rät, das Datum auch auf der Seite zu zeigen,
  nicht nur im Schema (GEO-Audit vom 14.10.2026). Den endgültigen Wert setzt
  scripts/seitenstand.mjs nach dem Build aus dem Register – und lässt das
  Element beim Fingerabdruck außen vor, sonst würde das Datum sich selbst
  auslösen. Hier steht vorab der letzte bekannte Wert, damit auch die
  Entwicklungsvorschau ein Datum zeigt.
*/
const REGISTER_DATEI = join(ROOT, 'scripts', 'seitenstand.json');
const register = existsSync(REGISTER_DATEI) ? JSON.parse(readFileSync(REGISTER_DATEI, 'utf8')) : {};
const datumKurz = (iso) => iso.split('-').reverse().join('.');
const geaendertAm = (pfad) => {
  const iso = register[pfad]?.geaendert ?? STAND_ISO;
  return `aktualisiert am <time data-geaendert datetime="${iso}">${datumKurz(iso)}</time>`;
};

/** Der Herausgeber – dieselbe Person wie auf der Startseite und auf Tiermedizin in Zahlen. */
const PERSON = {
  '@type': 'Person',
  ...(hatDomain ? { '@id': `${siteUrl}/#herausgeber` } : {}),
  name: HERAUSGEBER.name,
  jobTitle: HERAUSGEBER.rolle,
  url: HERAUSGEBER.url,
  sameAs: [...HERAUSGEBER.sameAs],
};

/** Article-Schema, für alle Seiten gleich aufgebaut. */
const artikelSchema = (pfad, headline, description) => ({
  '@type': 'Article',
  headline,
  description,
  inLanguage: 'de',
  datePublished: STAND_ISO,
  dateModified: STAND_ISO,
  ...(hatDomain ? { '@id': `${absolut(pfad)}#article` } : {}),
  author: hatDomain ? { '@id': `${siteUrl}/#herausgeber` } : PERSON,
  publisher: hatDomain ? { '@id': `${siteUrl}/#herausgeber` } : PERSON,
  ...(hatDomain ? { isPartOf: { '@id': `${siteUrl}/#website` } } : {}),
  ...(hatDomain ? { mainEntityOfPage: absolut(pfad) } : {}),
  isAccessibleForFree: true,
});

/* ================================================================== */
/* Hauptartikel: Praxissoftware und Begriffsteil                      */
/* ================================================================== */

const BEGRIFFE = [
  {
    id: 'pims',
    term: 'PIMS',
    kurz: 'Practice Information Management System',
    text:
      'Die zentrale Verwaltungssoftware einer Tierarztpraxis. Ein PIMS führt Patientenakte, ' +
      'Terminkalender, Abrechnung, Warenwirtschaft und Kundenkommunikation in einem System ' +
      'zusammen. Im deutschsprachigen Markt wird meist von Praxissoftware oder ' +
      'Praxismanagementsystem gesprochen; das Kürzel PIMS stammt aus dem englischen Sprachraum ' +
      'und ist dort der übliche Fachbegriff.',
  },
  {
    id: 'cloud-on-premise',
    term: 'Cloud und On-Premise',
    kurz: 'zwei Betriebsarten derselben Software',
    text:
      'On-Premise heißt: Die Software läuft auf einem Rechner oder Server in der Praxis, die ' +
      'Daten liegen dort. Cloud heißt: Die Software läuft im Rechenzentrum des Anbieters und ' +
      'wird über den Browser genutzt. Der Unterschied betrifft nicht den Funktionsumfang, ' +
      'sondern wer Betrieb, Sicherung und Verfügbarkeit verantwortet und was passiert, wenn ' +
      'die Internetverbindung ausfällt.',
  },
  {
    id: 'ambient-dokumentation',
    term: 'Ambient-Dokumentation',
    kurz: 'auch KI-Dokumentation oder Ambient Scribe',
    text:
      'Ein Assistent hört das Gespräch zwischen Tierarzt und Tierhalter mit und erzeugt daraus ' +
      'einen Entwurf des Behandlungseintrags. Die Tierärztin prüft und gibt frei; geschrieben ' +
      'wird nicht mehr von Hand. Abzugrenzen von reiner Spracherkennung, die Diktiertes nur in ' +
      'Text umwandelt, und von KI-Telefonassistenz, die Anrufe annimmt statt zu dokumentieren.',
  },
  {
    id: 'videosprechstunde',
    term: 'Praxiseigene und offene Videosprechstunde',
    kurz: 'zwei verschiedene Geschäftsmodelle',
    text:
      'Eine praxiseigene Videosprechstunde ist ein Werkzeug der Praxis: Die Praxis berät ihre ' +
      'eigenen Patienten per Video, unter ihrem Namen. Eine offene Videosprechstunde ist eine ' +
      'Plattform mit eigenem Tierärzteteam, an die sich Tierhalter direkt wenden, ohne ihre ' +
      'Praxis. Aus Sicht der Praxis ist das eine ein Angebot, das andere ein Wettbewerber. ' +
      'Deshalb führt diese Übersicht beide als getrennte Lösungsfelder.',
  },
  {
    id: 'intake',
    term: 'Intake und Self-Check-in',
    kurz: 'Erfassung vor dem Termin',
    text:
      'Der Tierhalter füllt Anamnese, Stammdaten und Einwilligungen vor dem Besuch digital aus, ' +
      'meist per Link oder am Tablet im Wartebereich. Ziel ist weniger Tippen am Empfang und ' +
      'eine vollständigere Vorgeschichte, bevor das Tier im Behandlungsraum steht.',
  },
  {
    id: 'patientenportal',
    term: 'Patientenportal und Tierhalter-App',
    kurz: 'der Zugang des Kunden',
    text:
      'Ein eigener Bereich für den Tierhalter: Impfungen, Befunde, Rechnungen, Termine, ' +
      'Nachrichten. Ein Portal läuft im Browser, eine App wird installiert. Der Begriff „App" ' +
      'allein ist im Markt mehrdeutig: Er bezeichnet ebenso Endkundenangebote ohne jeden ' +
      'Praxisbezug.',
  },
  {
    id: 'recall',
    term: 'Recall',
    kurz: 'die automatische Erinnerung',
    text:
      'Die automatisierte Erinnerung an fällige Impfungen, Entwurmungen oder Kontrollen, per ' +
      'E-Mail, SMS oder Push. Recall ist meist Bestandteil des PIMS und einer der Gründe, warum ' +
      'sich ein Wechsel der Praxissoftware auf den Umsatz auswirkt.',
  },
  {
    id: 'schnittstelle',
    term: 'Schnittstelle',
    kurz: 'die Verbindung zwischen zwei Systemen',
    text:
      'Ein vereinbarter Weg, auf dem zwei Programme Daten austauschen. In der Tierarztpraxis ' +
      'betrifft das vor allem Labor, Bildgebung, Kassensystem und Zahlungsdienstleister. Ob ein ' +
      'Zusatzangebot ohne doppelte Eingabe nutzbar ist, hängt an der Schnittstelle und ' +
      'nicht am Funktionsumfang des Zusatzangebots.',
  },
];

const kategorie6 = kategorieVon(6);
const inPims = anbieterVon(6);
const kernPims = inPims.filter((p) => !p.subgroups?.includes('pims-addons'));
const addOns = inPims.filter((p) => p.subgroups?.includes('pims-addons'));

/*
  Wortlaut aus „Weitere Fragen" zu `welche tierarzt software gibt es` und
  `tierarzt software vergleich`, am 23.09.2026 abgelesen. Nicht ausgedacht –
  und nur solche, die diese Seite ehrlich beantworten kann.
*/
const mitPreisen = kernPims.filter((p) => p.preiseOnline).length;
const FRAGEN = [
  {
    frage: 'Welche Tierarzt-Software gibt es?',
    antwort:
      `Diese Übersicht führt ${kernPims.length} Praxissoftware-Anbieter für den deutschsprachigen ` +
      `Markt sowie ${addOns.length} Add-on-Anbieter, die bestehende Praxissoftware erweitern. Die ` +
      'Liste steht in diesem Artikel, alphabetisch sortiert. Sie erhebt keinen ' +
      'Anspruch auf Vollständigkeit.',
  },
  {
    frage: 'Welche Tierarzt-Software ist die beste?',
    antwort:
      'Das beantwortet diese Übersicht nicht. Es gibt keine Bewertung, keine Rangfolge ' +
      'und keine Empfehlung. Welche Lösung passt, hängt von Praxisgröße, Tierarten, vorhandener ' +
      'Technik und Arbeitsweise ab. Die Übersicht zeigt, welche Anbieter es gibt; die Auswahl ' +
      'trifft die Praxis.',
  },
  {
    frage: 'Was kostet eine Praxissoftware für Tierärzte?',
    antwort:
      `${mitPreisen} der ${kernPims.length} Anbieter nennen Preise auf ihrer Website (geprüft am 31.12.2026). Zur Miete kosten die ` +
      'kleinsten Pakete für Tierarztpraxen zwischen 49 und 150 Euro im Monat, zum Kauf 499 bis 1.990 Euro für einen ' +
      'Arbeitsplatz, teils ohne Mehrwertsteuer. Der Umfang ist unterschiedlich, und weitere Nutzer, Module, ' +
      'Datenübernahme und Schulung können dazukommen. Verbindlich ist das Angebot des Anbieters.',
  },
  {
    frage: 'Was bedeutet PIMS bei Tierarzt-Software?',
    antwort:
      'PIMS steht für Practice Information Management System und bezeichnet die zentrale ' +
      'Verwaltungssoftware einer Tierarztpraxis: Patientenakte, Termine, Abrechnung und ' +
      'Warenwirtschaft in einem System. Im deutschsprachigen Raum sagt man meist Praxissoftware ' +
      'oder Praxismanagementsystem.',
  },
];

function hauptartikel() {
  const titel = 'Welche Tierarzt-Software gibt es?';
  const beschreibung =
    'Praxissoftware-Anbieter für Tierarztpraxen im deutschsprachigen Raum, alphabetisch und ' +
    'ohne Rangfolge. Dazu PIMS, Add-ons und Auswahlfragen erklärt.';

  const koerper = `
      <h1>${esc(titel)}</h1>

      <div class="lead">
        <p class="definition">
          ${esc(HAUPTARTIKEL_DEFINITION)}
        </p>
        <p>
          <strong>Kurz:</strong> Für Tierarztpraxen im deutschsprachigen Raum sind in dieser
          Übersicht ${kernPims.length} Praxissoftware-Anbieter erfasst, dazu ${addOns.length}
          Anbieter von Add-ons, die vorhandene Praxissoftware um digitale Services erweitern.
          Die vollständige Liste steht weiter unten, alphabetisch sortiert.
        </p>
        <p>
          <strong>Was hier nicht steht:</strong> keine Rangfolge, keine Bewertung, keine Preise
          einzelner Anbieter, kein „Testsieger". Die Gründe stehen <a href="#keine-beste">weiter unten</a>.
        </p>
      </div>
      <p class="meta">Von <a href="ueber.html">${esc(AUTOR)}</a>, ${esc(ROLLE)} · Stand: ${esc(EDITION)}, ${geaendertAm(HAUPTARTIKEL.pfad)}</p>${offenlegungKurz(HAUPTARTIKEL.kategorie)}
${feldAbbildung(HAUPTARTIKEL.kategorie)}
      <h2 id="anbieter">Praxissoftware für Tierarztpraxen: die Anbieter</h2>
      <p>
        ${esc(kategorie6.description)} Sortiert ist rein alphabetisch. Die Reihenfolge sagt nichts
        über Größe, Verbreitung oder Eignung aus, und die Aufnahme ist für alle Anbieter
        kostenfrei.
      </p>
${tabelle(kernPims, 6)}

      <h3 id="kosten">Was Praxissoftware kostet</h3>
      <p>
        ${mitPreisen} der ${kernPims.length} Anbieter nennen Preise auf ihrer Website. Bei Mietsoftware beginnen die kleinsten
        Pakete für Tierarztpraxen zwischen 49 und 150 Euro im Monat. Wer eine Lizenz kauft, zahlt für einen Arbeitsplatz
        499 bis 1.990 Euro einmalig. Geprüft am 31.12.2026, teils ohne Mehrwertsteuer.
      </p>
      <p>
        Die Pakete sind unterschiedlich groß, deshalb lassen sich diese Beträge nicht direkt vergleichen. Fragen Sie nach
        dem Preis für die eigene Zahl an Nutzern und danach, was Datenübernahme, Schulung, Support und
        Zusatzmodule kosten.
      </p>

      <h3>${esc(kategorie6.subgroups[0].title)}</h3>
      <p>${esc(kategorie6.subgroups[0].description)}</p>
${tabelle(addOns, 6)}

      <p>
        Zum Vergleich mit der Humanmedizin: Welche Praxissoftware Arztpraxen nutzen, wer sie
        liefert und wie vernetzt die ambulante Versorgung ist, zeigt
        <a href="https://humanmedizin-in-zahlen.org/">Humanmedizin in Zahlen</a>, eine Seite
        vom selben Herausgeber.
      </p>

      <p class="muted">
        Diese Liste erhebt keinen Anspruch auf Vollständigkeit. Fehlt ein Anbieter, ist das fast
        immer eine Lücke in der Recherche. Hinweise sind ausdrücklich erwünscht.
        <a href="./#anbieter-vorschlagen">Anbieter vorschlagen</a>.
      </p>

      <h2 id="keine-beste">Warum hier nicht steht, welche die beste ist</h2>
      <p>
        Aus der Ferne lässt sich das nicht seriös beantworten: Welche Praxissoftware passt, hängt von Praxisgröße, Tierarten,
        vorhandener Technik, Laboranbindung und der Arbeitsweise des Teams ab. Zwei Praxen im
        selben Ort können bei denselben Anbietern zu Recht zu gegensätzlichen Ergebnissen kommen.
      </p>
      <p>
        Der zweite Grund: Der Herausgeber dieser
        Übersicht ist an einem der aufgeführten Anbieter beteiligt. Eine Rangfolge wäre in dieser
        Lage nicht glaubwürdig, gleich wie sie ausfiele.
      </p>
      <p>
        Diese Seite zeigt deshalb nur, welche Anbieter es gibt, soweit sie bekannt sind. Die Auswahl
        trifft die Praxis, am besten nach zwei oder drei Teststellungen.
      </p>

      <h2 id="begriffe">Begriffe der digitalen Tierarztpraxis</h2>
      <p>
        Die Begriffe, die in Gesprächen mit Anbietern regelmäßig fallen, kurz erklärt und
        voneinander abgegrenzt. Sie entsprechen den Lösungsfeldern der
        <a href="./#marktuebersicht">Marktübersicht</a>.
      </p>
${BEGRIFFE.map(
  (b) => `      <div class="begriff" id="begriff-${esc(b.id)}">
        <h3>${esc(b.term)} <span class="muted">(${esc(b.kurz)})</span></h3>
        <p>${esc(b.text)}</p>
      </div>`,
).join('\n')}

      <h2 id="fragen">Häufig gestellte Fragen</h2>
${FRAGEN.map(
  (f) => `      <div class="frage">
        <h3>${esc(f.frage)}</h3>
        <p>${esc(f.antwort)}</p>
      </div>`,
).join('\n')}

      <h2 id="grenzen">Was diese Seite nicht leistet</h2>
      <p>
        <strong>Keine Kaufberatung.</strong> Diese Seite sagt nichts darüber, welche Praxissoftware
        zu einer bestimmten Praxis passt, was sie dort kostet, wie eine Datenübernahme beim Wechsel
        abläuft oder welche Vertragsbedingungen gelten. Auskunft dazu geben die Anbieter. Zu
        Rechts- und Gebührenfragen, etwa zur Abrechnung nach der GOT, geben die Tierärztekammern
        und die geltenden Vorschriften verbindlich Auskunft.
      </p>
      <p>
        <strong>Kein Test.</strong> Kein Anbieter wurde im Praxisbetrieb
        geprüft. Die Kurzbeschreibungen fassen zusammen, wie ein Anbieter sein Angebot darstellt,
        und sind eine Einordnung des Herausgebers, vom Anbieter nicht bestätigt. Über
        Funktionsumfang oder Qualität sagen sie nichts aus.
      </p>
      <p>
        <strong>Keine Angebote für Tierhalter.</strong> Diese Übersicht richtet sich an Praxen.
        Wer als Tierhalter einen Termin, eine Online-Sprechstunde oder ein Rezept sucht, ist hier
        falsch.
      </p>

${zahlenAbschnitt(6)}
${weiterlesen(HAUPTARTIKEL.pfad)}

${offenlegung(6)}`;

  return seite({
    pfad: HAUPTARTIKEL.pfad,
    kategorie: HAUPTARTIKEL.kategorie,
    krume: 'Praxissoftware (PIMS)',
    titleTag: `${titel} ${kernPims.length} Anbieter im DACH-Markt`,
    description: beschreibung,
    schema: [
      artikelSchema(HAUPTARTIKEL.pfad, titel, beschreibung),
      // Wie auf jeder anderen Kategorieseite (SEO-Audit 25.11.2026: fehlte hier).
      ...[
        ['Praxissoftware (PIMS)', kernPims],
        ['PIMS – Add-ons für digitale Services', addOns],
      ].map(([name, liste]) => ({
        '@type': 'ItemList',
        name: `Anbieter: ${name}`,
        numberOfItems: liste.length,
        itemListOrder: 'https://schema.org/ItemListOrderAscending',
        itemListElement: liste.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: p.name,
          ...(p.website ? { url: p.website } : {}),
        })),
      })),
      {
        '@type': 'DefinedTermSet',
        ...(hatDomain ? { '@id': `${absolut(HAUPTARTIKEL.pfad)}#begriffe` } : {}),
        name: 'Begriffe der digitalen Tierarztpraxis',
        inLanguage: 'de',
        hasDefinedTerm: BEGRIFFE.map((b) => ({
          '@type': 'DefinedTerm',
          name: b.term,
          description: b.text,
          ...(hatDomain ? { url: `${absolut(HAUPTARTIKEL.pfad)}#begriff-${b.id}` } : {}),
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: FRAGEN.map((f) => ({
          '@type': 'Question',
          name: f.frage,
          acceptedAnswer: { '@type': 'Answer', text: f.antwort },
        })),
      },
    ],
    koerper,
  });
}

/* ================================================================== */
/* Kategorie-Artikel                                                  */
/* ================================================================== */

/*
  „Kurz beantwortet“: drei Fragen je Artikel, deren Antworten ausschließlich
  aus den Daten und dem Artikel selbst stammen – Anbieterliste, Definition,
  Prüffragen. Nichts davon ist neu geschrieben, es ist dieselbe Aussage als
  abgeschlossener Absatz. Antwortmaschinen zitieren solche Absätze, weil sie
  ohne den Rest der Seite verständlich sind (GEO-Runde 26.10.2026).
*/
function kurzeFragen(a, kat, liste) {
  const namen = liste.map((p) => p.variants?.[kat.id]?.label ?? p.name);
  const aufzaehlung = namen.length > 1 ? `${namen.slice(0, -1).join(', ')} und ${namen.at(-1)}` : namen[0];
  return [
    {
      frage: a.frageAnbieter,
      antwort:
        `Die Marktübersicht führt in diesem Lösungsfeld ${zahlwort(namen.length)} Anbieter: ` +
        `${aufzaehlung}. Die Liste ist alphabetisch, ohne Rangfolge und ohne Anspruch auf ` +
        `Vollständigkeit (Stand: ${EDITION}).`,
    },
    /*
      Bis 25.11.2026 standen hier die Definition und drei Punkte der Prüfliste
      noch einmal – wörtlich wie oben im Artikel (SEO-Audit: doppelter Text).
      Jetzt eigene Fragen je Artikel, die der Text nicht schon beantwortet.
    */
    ...(a.fragen ?? []),
  ];
}

/*
  Funktionsübersicht je Lösungsfeld, aus den Schlagworten der Einträge – keine
  eigene Bewertung. Bisher nur für die KI-Assistenten, wo „KI“ drei
  verschiedene Aufgaben meint (siehe Artikel). Ein Haken heißt: Die
  Beschreibung des Anbieters nennt diese Aufgabe; kein Haken heißt nicht,
  dass das Produkt sie nicht kann.
*/
const FUNKTIONEN = {
  4: [
    { label: 'Dokumentation', tags: ['Dokumentation'] },
    { label: 'Diktat', tags: ['Diktat', 'Spracherkennung'] },
    { label: 'Anrufe', tags: ['Telefonassistenz', 'Anrufannahme', 'Anrufe'] },
  ],
};

function funktionsTabelle(kat, liste) {
  const spalten = FUNKTIONEN[kat.id];
  if (!spalten) return '';
  const hat = (p, sp) => sp.tags.some((t) => (p.tags ?? []).includes(t));
  const zeilen = liste.map((p) => {
    const name = p.variants?.[kat.id]?.label ?? p.name;
    return `          <tr><th scope="row">${esc(name)}</th>${spalten
      .map((sp) => `<td><span class="nur-mobil">${esc(sp.label)}: </span>${hat(p, sp) ? '✓' : '–'}</td>`)
      .join('')}</tr>`;
  });
  const summe = spalten.map((sp) => `${liste.filter((p) => hat(p, sp)).length} × ${sp.label}`).join(', ');
  return `      <h2 id="funktionen">Wer welche Aufgabe nennt</h2>
      <p>
        Laut Beschreibung der Anbieter: ${esc(summe)}. Ein Haken heißt, die Aufgabe steht in der
        Beschreibung. Fehlt der Haken, heißt das nicht, dass ein Produkt sie nicht kann.
      </p>
      <table>
        <thead>
          <tr><th scope="col">Anbieter</th>${spalten.map((sp) => `<th scope="col">${esc(sp.label)}</th>`).join('')}</tr>
        </thead>
        <tbody>
${zeilen.join('\n')}
        </tbody>
      </table>

`;
}

function kategorieArtikel(seiteInfo) {
  const a = seiteInfo.inhalt;
  const kat = kategorieVon(a.kategorie);
  const liste = anbieterVon(a.kategorie);
  const fragen = kurzeFragen(a, kat, liste);

  const koerper = `
      <h1>${esc(a.h1)}</h1>

      <div class="lead">
        <p class="definition">${esc(a.definition)}</p>
${a.lead.map((p) => `        <p>${esc(p)}</p>`).join('\n')}
      </div>
      <p class="meta">Von <a href="ueber.html">${esc(AUTOR)}</a>, ${esc(ROLLE)} · Stand: ${esc(EDITION)}, ${geaendertAm(seiteInfo.pfad)} ·
        Lösungsfeld ${feldNr(a.kategorie)} der <a href="./#kategorie-${esc(kat.slug)}">Marktübersicht</a></p>${offenlegungKurz(a.kategorie)}
${feldAbbildung(a.kategorie)}
${begriffsBlock(a.begriffe, seiteInfo.datei)}

${
  a.vergleich
    ? `      <h2 id="vergleich">${esc(a.vergleich.titel)}</h2>
      <table>
        <thead>
          <tr>${a.vergleich.kopf.map((k) => `<th scope="col">${esc(k)}</th>`).join('')}</tr>
        </thead>
        <tbody>
${a.vergleich.zeilen
  .map(
    (z) =>
      `          <tr><th scope="row">${esc(z[0])}</th>${z
        .slice(1)
        .map((zelle, i) => `<td><span class="nur-mobil">${esc(a.vergleich.kopf[i + 1])}: </span>${esc(zelle)}</td>`)
        .join('')}</tr>`,
  )
  .join('\n')}
        </tbody>
      </table>
      <p class="muted">${esc(a.vergleich.quelle)}</p>

`
    : ''
}${funktionsTabelle(kat, liste)}

${a.abschnitte
  .map(
    (s) => `      <h2>${esc(s.h2)}</h2>
${s.absaetze.map((p) => `      <p>${esc(p)}</p>`).join('\n')}${
      s.verweise?.length
        ? `\n      <ul>\n${s.verweise.map((v) => `        <li><a href="${esc(v.url)}" rel="noopener external">${esc(v.text)}</a></li>`).join('\n')}\n      </ul>`
        : ''
    }`,
  )
  .join('\n\n')}

      <h2 id="worauf">Worauf Praxen bei der Auswahl achten</h2>
      <ul class="pruefliste">
${a.worauf.map((f) => `        <li>${esc(f)}</li>`).join('\n')}
      </ul>

      <h2 id="anbieter">${esc(kat.title)}: die Anbieter</h2>
      <p>
        ${esc(kat.description)} Alphabetisch sortiert, ohne Rangfolge.
      </p>
${tabelle(liste, kat.id)}
      <p class="muted">
        Kein Anspruch auf Vollständigkeit. Fehlt ein Anbieter? <a href="./#anbieter-vorschlagen">Hinweise sind erwünscht</a>.
      </p>

      <h2 id="fragen">Kurz beantwortet</h2>
${fragen
  .map(
    (f) => `      <div class="frage">
        <h3>${esc(f.frage)}</h3>
        <p>${esc(f.antwort)}</p>
      </div>`,
  )
  .join('\n')}

${abgrenzungsBlock(a.abgrenzung)}

      <h2 id="grenzen">Was dieser Artikel nicht leistet</h2>
      <p>${esc(a.grenzen)}</p>${
        /*
          Der Standardsatz nur, wenn der Artikel die Rechtsfrage nicht schon
          selbst abgrenzt – sonst stand dieselbe Aussage zweimal untereinander.
        */
        /Recht/.test(a.grenzen)
          ? ''
          : `
      <p>
        <strong>Keine Rechtsauskunft.</strong> Rechts-, Gebühren- und berufsrechtliche Fragen
        werden hier nicht beantwortet. Zuständig sind die Tierärztekammern und die jeweils
        geltenden Vorschriften.
      </p>`
      }
${zahlenAbschnitt(a.kategorie)}
${weiterlesen(seiteInfo.pfad)}

${offenlegung(a.kategorie)}`;

  return seite({
    pfad: seiteInfo.pfad,
    kategorie: a.kategorie,
    krume: kat.title,
    titleTag: a.titleTag,
    description: a.description,
    schema: [
      artikelSchema(seiteInfo.pfad, a.h1, a.description),
      {
        '@type': 'ItemList',
        name: `Anbieter: ${kat.title}`,
        description: kat.description,
        numberOfItems: liste.length,
        itemListOrder: 'https://schema.org/ItemListOrderAscending',
        itemListElement: liste.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: p.name,
          ...(p.website ? { url: p.website } : {}),
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: fragen.map((f) => ({
          '@type': 'Question',
          name: f.frage,
          acceptedAnswer: { '@type': 'Answer', text: f.antwort },
        })),
      },
    ],
    koerper,
  });
}

/* ================================================================== */
/* Schreiben                                                          */
/* ================================================================== */

/* ================================================================== */
/* Entwicklung: Fassungen, Wachstum, Beteiligung                      */
/* ================================================================== */

/*
  Diese Seite zeigt, wie die Übersicht entstanden ist. Zwei Gründe: Wer sie
  zitiert, soll sehen können, welche Fassung er vor sich hat – und die
  Entwicklung selbst ist eine Aussage über den Markt, der sich gerade
  sortiert. Alle Zahlen kommen aus src/data/historie.ts (aus der
  Git-Historie gezählt) oder, für heute, aus den Daten selbst.

  Historische Mengen stehen bewusst nicht als „neun Kategorien“ im Text:
  check-launch prüft jede Zahl vor „Kategorien“ gegen den heutigen Stand.
  Für frühere Stände heißt es deshalb „Felder“ oder die Zahl steht in einer
  Tabellenzelle.
*/
const datumDe = (iso) => iso.split('-').reverse().join('.');
const tausender = (n) => n.toLocaleString('de-DE');
const HEUTE = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date());
/*
  Der letzte Punkt im Diagramm trägt den Tag der letzten Datenänderung, nicht
  den Bautag. Sonst ändert sich die Seite bei jedem Build, und Sitemap und
  dateModified melden Google eine Änderung, die es nicht gab. Stimmt der
  letzte Meilenstein mit den Daten überein, gilt sein Datum; sonst ist heute
  wirklich etwas neu.
*/
const LETZTER = MEILENSTEINE[MEILENSTEINE.length - 1];
const STAND =
  LETZTER.anbieter === providers.length && LETZTER.kategorien === categories.length ? LETZTER.datum : HEUTE;

for (const [beitrag, ids] of Object.entries(AUS_HINWEISEN)) {
  for (const id of ids) {
    if (!providers.some((p) => p.id === id)) {
      throw new Error(`historie.ts: „${id}“ (${beitrag}) gibt es in providers.ts nicht.`);
    }
  }
}

function wachstumsDiagramm() {
  const punkte = [];
  for (const m of MEILENSTEINE) {
    const letzter = punkte[punkte.length - 1];
    if (letzter && letzter.datum === m.datum) letzter.anbieter = m.anbieter;
    else punkte.push({ datum: m.datum, anbieter: m.anbieter });
  }
  if (punkte[punkte.length - 1].datum !== STAND) punkte.push({ datum: STAND, anbieter: providers.length });
  else punkte[punkte.length - 1].anbieter = providers.length;

  const B = 720, H = 300, L = 46, R = 24, O = 22, U = 40;
  const tag = (iso) => Date.parse(`${iso}T12:00:00Z`) / 864e5;
  const x0 = tag(punkte[0].datum) - 3;
  const x1 = tag(STAND) + 3;
  const yMax = Math.ceil((Math.max(...punkte.map((p) => p.anbieter)) + 8) / 10) * 10;
  const x = (iso) => L + ((tag(iso) - x0) / (x1 - x0)) * (B - L - R);
  const y = (n) => O + (1 - n / yMax) * (H - O - U);

  let pfad = `M${x(punkte[0].datum).toFixed(1)},${y(punkte[0].anbieter).toFixed(1)}`;
  for (let i = 1; i < punkte.length; i++) {
    pfad += ` H${x(punkte[i].datum).toFixed(1)} V${y(punkte[i].anbieter).toFixed(1)}`;
  }
  const flaeche = `${pfad} V${y(0).toFixed(1)} H${x(punkte[0].datum).toFixed(1)} Z`;

  const yTicks = [];
  for (let n = 0; n <= yMax; n += 20) yTicks.push(n);
  const xTicks = [];
  for (let t = Math.ceil(x0); t <= x1; t++) {
    const d = new Date(t * 864e5).toISOString().slice(0, 10);
    if (d.endsWith('-01') || d.endsWith('-15')) xTicks.push(d);
  }

  const marken = [
    ...FASSUNGEN.map((f, i) => ({ datum: f.datum, anbieter: f.anbieter, text: `${i === 0 ? '1. Fassung' : f.titel.split(' ')[0]} · ${f.anbieter}` })),
    { datum: STAND, anbieter: providers.length, text: `Heute · ${providers.length}` },
  ];

  const svg = `<svg class="wachstum" viewBox="0 0 ${B} ${H}" role="img" aria-labelledby="diagramm-titel diagramm-text" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system, 'Segoe UI', Roboto, Arial, sans-serif">
          <title id="diagramm-titel">Anbieter in der Marktübersicht im Zeitverlauf</title>
          <desc id="diagramm-text">Von ${punkte[0].anbieter} Anbietern am ${datumDe(punkte[0].datum)} auf ${providers.length} am ${datumDe(STAND)}. Die Werte stehen auch in der Chronik unten.</desc>
${yTicks
  .map(
    (n) =>
      `          <line x1="${L}" x2="${B - R}" y1="${y(n).toFixed(1)}" y2="${y(n).toFixed(1)}" stroke="#dceffa"/>
          <text x="${L - 8}" y="${(y(n) + 4).toFixed(1)}" text-anchor="end" font-size="12" fill="#5b6874">${n}</text>`,
  )
  .join('\n')}
${xTicks
  .map(
    (d) =>
      `          <text x="${x(d).toFixed(1)}" y="${H - U + 22}" text-anchor="middle" font-size="12" fill="#5b6874">${datumDe(d).slice(0, 6)}</text>`,
  )
  .join('\n')}
          <path d="${flaeche}" fill="#176595" opacity="0.08"/>
          <path d="${pfad}" fill="none" stroke="#176595" stroke-width="2.5" stroke-linejoin="round"/>
${marken
  .map((m, i) => {
    const mx = x(m.datum);
    const my = y(m.anbieter);
    const rechtsbuendig = mx > B - 160;
    // Liegt die Marke dicht neben der vorigen, steht ihre Beschriftung unter der Linie.
    const unten = i > 0 && mx - x(marken[i - 1].datum) < 110;
    return `          <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="5" fill="${i === marken.length - 1 ? '#e36414' : '#176595'}" stroke="#fff" stroke-width="2"/>
          <text x="${(rechtsbuendig ? mx + 4 : mx + 9).toFixed(1)}" y="${(unten ? my + 24 : my - 11).toFixed(1)}" text-anchor="${rechtsbuendig ? 'end' : 'start'}" font-size="13" font-weight="600" fill="${i === marken.length - 1 ? '#b4470b' : '#0f1419'}">${esc(m.text)}</text>`;
  })
  .join('\n')}
        </svg>`;
  return svg;
}

/*
  Über den Herausgeber. Nur Angaben, die schon veröffentlicht sind: Werdegang
  wie auf tiermedizin-in-zahlen.org/ueber-das-projekt.html, Beteiligungen wie in
  der Offenlegung. Nichts ergänzen, was der Herausgeber nicht selbst
  veröffentlicht hat.
*/
function ueberSeite() {
  const titleTag = 'Über den Herausgeber – Thomas Freimoser';
  const description =
    'Wer die Marktübersicht „Die digitale Tierarztpraxis“ herausgibt: Werdegang, ' +
    'Beteiligungen und wie die Übersicht entsteht.';
  const angebote = VERBUNDENE_ANGEBOTE.map(
    (a) => `          <li><a href="${esc(a.url)}" rel="${REL_OFFENLEGUNG}">${esc(a.name)}</a>: ${esc(a.beschreibung)}</li>`,
  ).join('\n');
  const koerper = `
      <h1>Über den Herausgeber</h1>

      <div class="lead">
        <p class="definition">
          Die Marktübersicht „Die digitale Tierarztpraxis“ gibt ${esc(AUTOR)} aus München heraus.
          Sie ist ein privates Projekt und gehört zum Verbund mit
          <a href="${esc(SCHWESTER.url)}">${esc(SCHWESTER.name)}</a>.
        </p>
      </div>

      <h2>Werdegang</h2>
      <p>
        ${esc(AUTOR)} arbeitet seit über 15 Jahren in der Gesundheits-IT. Zehn Jahre davon war er
        in der Humanmedizin tätig, mit einer eigenen Firma für Schnittstellen und
        Datenauswertung. Seit 2020 arbeitet er in der Tiermedizin-IT und hat dort ein
        Unternehmen mitgegründet.
      </p>
      <p>
        Er ist kein Tierarzt. Die Übersicht beschreibt digitale Lösungen aus Sicht der
        Software und der Abläufe in der Praxis; medizinische, rechtliche oder wirtschaftliche
        Beratung gibt sie nicht.
      </p>

      <h2>Beteiligungen</h2>
      <p>
        ${esc(AUTOR)} arbeitet als COO für die Petleo GmbH und ist als Late Co-Founder an ihr beteiligt.
        Darüber hinaus ist er in der FleXChange-Medical GmbH aktiv. Petleo steht in mehreren
        Lösungsfeldern der Übersicht; jeder Artikel sagt, ob das für sein Lösungsfeld gilt.
      </p>

      <h2>Wie die Übersicht entsteht</h2>
      <p>
        Jeder Anbieter wird auf seiner eigenen Website geprüft und dort eingeordnet, wo die
        Funktion beschrieben ist. Die Sortierung ist alphabetisch, es gibt keine Rangfolge,
        keine Bewertung und keine bezahlten Platzierungen; die Aufnahme ist kostenfrei. Alle Regeln
        und die Kriterien je Lösungsfeld stehen auf der Seite
        <a href="${METHODIK.datei}">${esc(METHODIK.kurzTitel)}</a>. Wie die
        Übersicht seit der ersten Fassung gewachsen ist, steht auf der Seite
        <a href="${ENTWICKLUNG.datei}">${esc(ENTWICKLUNG.kurzTitel)}</a>.
      </p>

      <h2>Weitere Angebote und Kontakt</h2>
      <ul>
${angebote}
        <li><a href="https://www.linkedin.com/in/thomas-freimoser" rel="me">${esc(AUTOR)} auf LinkedIn</a></li>
        <li><a href="https://freimoser.de/" rel="me">freimoser.de</a></li>
        <li><a href="impressum.html#kontakt">Kontakt und Impressum</a></li>
      </ul>

      <p class="meta">Stand: ${esc(EDITION)}, ${geaendertAm(UEBER.pfad)}</p>`;

  return seite({
    pfad: UEBER.pfad,
    titleTag,
    description,
    krume: 'Über den Herausgeber',
    schema: [
      {
        '@type': 'ProfilePage',
        ...(hatDomain ? { '@id': `${absolut(UEBER.pfad)}#seite` } : {}),
        name: titleTag,
        inLanguage: 'de',
        ...(hatDomain ? { url: absolut(UEBER.pfad), isPartOf: { '@id': `${siteUrl}/#website` } } : {}),
        dateCreated: register[UEBER.pfad]?.veroeffentlicht ?? STAND_ISO,
        dateModified: register[UEBER.pfad]?.geaendert ?? STAND_ISO,
        mainEntity: PERSON,
      },
    ],
    koerper,
  });
}

/*
  Methodik: wie die Einträge entstehen. Seit 18.12.2026. Nichts Neues, nur
  zusammengeführt, was vorher verstreut stand: Grundsätze (Startseite,
  Transparenz), Aufnahmeregeln (Entwicklungsseite), Kriterien je Feld und
  Schritte des Tierarztbesuchs (categories.ts), Offenlegung (transparenz.ts).
  Kriterien, Schritte und Zahlen kommen aus den Daten – die Seite kann der
  Karte deshalb nicht widersprechen. Ziel von `publishingPrinciples` im Schema.
*/
const METHODIK_FRAGEN = () => {
  const k1 = kategorieVon(1);
  const k10 = kategorieVon(10);
  return [
    {
      frage: 'Wie kommt ein Anbieter in die Übersicht?',
      antwort:
        'Über einen Hinweis per E-Mail oder in den Kommentaren zu den LinkedIn-Beiträgen, mit ' +
        'Website und passendem Lösungsfeld. Der Hinweis wird auf der Website des Anbieters geprüft; ' +
        'eingeordnet wird nach dem, was dort beschrieben ist. Die Aufnahme ist kostenfrei, ' +
        'innerhalb des Feldes steht der Anbieter alphabetisch.',
    },
    {
      frage: 'Kann man eine Platzierung kaufen?',
      antwort:
        'Nein. Es gibt keine bezahlten Platzierungen, keine Rangfolge und keine Bewertung. Die ' +
        'Sortierung ist in allen Feldern alphabetisch, und die Aufnahme folgt für alle Anbieter ' +
        'denselben Kriterien.',
    },
    {
      frage: `Was ist der Unterschied zwischen ${k1.shortTitle} und ${k10.title}?`,
      antwort:
        `In „${k1.title}“ stehen Plattformen mit eigener Reichweite bei Tierhaltern, über die eine ` +
        'Praxis Menschen erreicht, die sie noch nicht kennt. Mindestgröße ist eine Tierhalter-App ' +
        `mit mindestens 100.000 Downloads bei Google Play. In „${k10.title}“ stehen Portale, in ` +
        'denen Tierhalter gezielt eine Praxis suchen, nach Ort, Tierart oder Leistung; eine ' +
        'Mindestgröße gibt es dort nicht. Eine Plattform, die beides erfüllt, steht in beiden Feldern.',
    },
    {
      frage: `Warum stehen Agria, felmo, FirstVet und PetsApp nicht unter ${k1.shortTitle}?`,
      antwort:
        'Für das Feld gelten zwei Bedingungen: mindestens 100.000 Downloads und ein Weg, auf dem Tierhalter neue Praxen ' +
        'finden. Die vier Apps erfüllen nur die erste. Agria, felmo und FirstVet führen zum tierärztlichen Angebot des ' +
        'Unternehmens selbst, PetsApp zu einer Praxis, die der Tierhalter schon kennt.',
    },
    {
      frage: 'Warum steht ein Anbieter in mehreren Lösungsfeldern?',
      antwort:
        'Weil er auf seiner Website mehrere Funktionen beschreibt, die zu verschiedenen Feldern ' +
        'passen. Eine Funktion, die dort nicht beschrieben ist, führt zu keiner zusätzlichen ' +
        'Einordnung.',
    },
  ];
};

function methodikSeite() {
  const titleTag = 'Methodik: So entstehen die Einträge – Tiermedizin in digital';
  const description =
    'Nach welchen Regeln die Marktübersicht digitaler Lösungen für Tierarztpraxen Anbieter ' +
    'aufnimmt, einordnet und prüft, mit Kriterien je Lösungsfeld.';
  const fragen = METHODIK_FRAGEN();
  const ausHinweisen = Object.values(AUS_HINWEISEN).reduce((a, ids) => a + ids.length, 0);
  const anzahl = (id) => anbieterVon(id).length;
  const artikelLink = (id) => {
    const kat = kategorieVon(id);
    const s = ARTIKEL_NACH_KATEGORIE.get(id);
    return s ? `<a href="${esc(s.datei)}">${esc(kat.title)}</a>` : esc(kat.title);
  };
  const feldVerweis = (id) => `${artikelLink(id)} (Feld ${feldNr(id)})`;
  const feldKurz = (id) => {
    const s = ARTIKEL_NACH_KATEGORIE.get(id);
    return s ? `<a href="${esc(s.datei)}">Feld ${feldNr(id)}</a>` : `Feld ${feldNr(id)}`;
  };
  const petleoFelder = providers.find((p) => p.id === 'petleo')?.categories ?? [];

  const mitKriterien = [...categories]
    .filter((k) => k.aufnahme)
    .sort((a, b) => feldNr(a.id) - feldNr(b.id));

  // Aufbau als kleine Karte: je Schritt eine Kachel mit seinen Feldern.
  const schritte = PHASEN.map(
    (ph) => `        <li class="m-schritt${ph.id === 'fundament' ? ' m-breit' : ''}${ph.id === 'praxis' ? ' m-begleitend' : ''}">
          <p class="m-schritt-titel">${esc(ph.titel)}</p>
          <p class="m-schritt-text">${esc(ph.beschreibung)}</p>
          <ol class="m-felder">
${ph.felder.map((id) => `            <li><span class="nr">${feldNr(id)}</span> ${artikelLink(id)} <span class="muted">${anzahl(id)}</span></li>`).join('\n')}
          </ol>
        </li>`,
  ).join('\n');

  // Alle Felder in einer Tabelle; eigene Kriterien stehen ausführlich darüber.
  const tabelleZeilen = [...categories]
    .sort((a, b) => feldNr(a.id) - feldNr(b.id))
    .map(
      (k) => `          <tr id="feld-${k.id}">
            <td class="m-nr">${feldNr(k.id)}</td>
            <th scope="row">${artikelLink(k.id)}</th>
            <td class="m-zahl">${anzahl(k.id)}</td>
            <td>${k.aufnahme ? `<a href="#kriterien-${k.id}">eigene Kriterien</a>` : '<span class="muted">Grundregel</span>'}</td>
          </tr>`,
    )
    .join('\n');

  const eigeneKriterien = mitKriterien
    .map(
      (k) => `        <div class="m-karte" id="kriterien-${k.id}">
          <h3><span class="nr">${feldNr(k.id)}</span> ${artikelLink(k.id)}</h3>
          <p>${esc(k.aufnahme)}</p>
        </div>`,
    )
    .join('\n');

  const mailto = (betreff, zeilen) =>
    `mailto:${LEGAL.email}?${new URLSearchParams({ subject: betreff, body: zeilen.join('\n') })
      .toString()
      .replace(/\+/g, '%20')}`;
  const kontakt = LEGAL.email
    ? `
      <h2 id="kontakt">Anbieter vorschlagen, korrigieren, entfernen</h2>
      <p>Hinweise gehen per E-Mail an den Herausgeber. Die Vorlagen enthalten, was für die Prüfung gebraucht wird.</p>
      <div class="m-raster">
        <a class="m-aktion" href="${esc(mailto('Anbieter vorschlagen', ['Anbieter:', 'Website:', 'Passende Lösungsfelder:', 'Länder (DE/AT/CH):', 'Kurzbeschreibung:', '']))}"><strong>Anbieter vorschlagen</strong><span>mit Website und passendem Lösungsfeld</span></a>
        <a class="m-aktion" href="${esc(mailto('Korrektur melden', ['Anbieter:', 'Was stimmt nicht?', 'Korrekte Angabe:', '']))}"><strong>Korrektur melden</strong><span>falsche Zuordnung, veraltete Beschreibung, fehlendes Land</span></a>
        <a class="m-aktion" href="${esc(mailto('Logo entfernen lassen', ['Unternehmen:', 'Ich bin berechtigt, für dieses Unternehmen zu handeln.', 'Bitte entfernen: Logo / gesamter Eintrag', '']))}"><strong>Logo oder Eintrag entfernen</strong><span>für Rechteinhaber; wird kurzfristig umgesetzt</span></a>
      </div>`
    : '';

  const grundsaetze = [
    ['Alphabetisch, ohne Rangfolge', 'In jedem Lösungsfeld stehen die Anbieter alphabetisch. Es gibt keine Rangfolge und keine Bewertung.'],
    ['Kostenfrei, nicht käuflich', 'Die Aufnahme kostet nichts, bezahlte Platzierungen gibt es nicht. Preise einzelner Anbieter nennt die Übersicht nicht.'],
    ['Nur, was der Anbieter belegt', 'Beschreibungen stützen sich auf die Website des Anbieters. Zu jedem Merkmal ist die Seite mit Prüfdatum vermerkt.'],
    ['Länder nur mit Beleg', 'DE, AT oder CH stehen erst, wenn das Angebot dort belegt ist. Ein Strich heißt „nicht geprüft“, nicht „nicht verfügbar“.'],
    ['Mehrfachnennung nach Funktion', 'Wer mehrere Felder abdeckt, steht in jedem davon, sofern die Website die Funktion beschreibt.'],
    ['Kein Anspruch auf Vollständigkeit', 'Fehlt ein Anbieter, ist das meist eine Lücke in der Recherche und keine Aussage über das Produkt.'],
  ]
    .map(([t, x]) => `        <div class="m-karte"><h3>${esc(t)}</h3><p>${esc(x)}</p></div>`)
    .join('\n');

  const abgrenzungen = [
    ['Sichtbarkeit, Suchmaschinen, Marketing',
      `${feldVerweis(1)}: Plattformen mit eigener Reichweite bei Tierhaltern, ab 100.000 Downloads. ${feldVerweis(10)}: Verzeichnisse mit eigener Suche, ohne Mindestgröße. ${feldVerweis(13)}: Agenturen und Beratungen für Praxen.`],
    ['Informieren oder lernen',
      `In ${feldVerweis(5)} wird informiert: Medien und Newsletter. In ${feldVerweis(14)} wird gelernt, mit Kurs, Nachweis und anerkannten Stunden.`],
    ['Wer bietet das Video an?',
      `In ${feldVerweis(7)} erreicht der Tierhalter direkt einen Online-Tierarzt, ohne seine Praxis. In ${feldVerweis(8)} bietet die eigene Praxis Video-Termine an.`],
    ['Nachschlagen statt dokumentieren',
      `${feldVerweis(11)}: Nachschlagewerke für eine konkrete Frage am Patienten. Das ist etwas anderes als Dokumentieren (${feldKurz(4)}) oder Informieren (${feldKurz(5)}).`],
  ]
    .map(([t, x]) => `        <div class="m-karte"><h3>${esc(t)}</h3><p>${x}</p></div>`)
    .join('\n');

  const koerper = `
      <h1>So entstehen die Einträge</h1>

      <div class="lead">
        <p class="definition">
          Die Marktübersicht „Die digitale Tierarztpraxis“ ordnet ${providers.length} Anbieter digitaler
          Lösungen für Tierarztpraxen in ${zahlwort(categories.length)} Lösungsfelder ein. Hier steht,
          nach welchen Regeln Anbieter aufgenommen, eingeordnet und geprüft werden.
        </p>
        <p>Die Regeln gelten für alle Anbieter gleich, auch für den, an dem der Herausgeber beteiligt ist.</p>
      </div>
      <p class="meta">Von <a href="ueber.html">${esc(AUTOR)}</a>, ${esc(ROLLE)} · Stand: ${esc(EDITION)}, ${geaendertAm(METHODIK.pfad)}</p>

      <ul class="kennzahlen">
        <li><strong>${providers.length}</strong><span>Anbieter</span></li>
        <li><strong>${categories.length}</strong><span>Lösungsfelder</span></li>
        <li><strong>0 €</strong><span>für die Aufnahme</span></li>
        <li><strong>A–Z</strong><span>Sortierung, ohne Rangfolge</span></li>
      </ul>

      <nav class="m-sprung" aria-label="Auf dieser Seite">
        <a href="#grundsaetze">Grundsätze</a><a href="#aufbau">Aufbau</a><a href="#kriterien">Kriterien</a><a href="#abgrenzungen">Abgrenzungen</a><a href="#pruefung">Prüfung</a><a href="#offenlegung">Offenlegung</a>${LEGAL.email ? '<a href="#kontakt">Kontakt</a>' : ''}<a href="#fragen">Fragen</a>
      </nav>

      <h2 id="grundsaetze">Grundsätze</h2>
      <div class="m-raster">
${grundsaetze}
      </div>

      <h2 id="aufbau">Aufbau der Karte</h2>
      <p>
        Die Karte folgt dem Weg eines Tierhalters durch den Tierarztbesuch. Jedes Feld steht bei dem
        Schritt, in dem die Lösung wirkt; die Nummern folgen dieser Leserichtung.
      </p>
      <ol class="m-schritte">
${schritte}
      </ol>

      <h2 id="kriterien">Aufnahmekriterien</h2>
      <div class="m-regel">
        <p class="m-regel-titel">Grundregel für alle Felder</p>
        <p>${esc(AUFNAHME_STANDARD)}</p>
      </div>
      <p>${zahlwort(mitKriterien.length)[0].toUpperCase() + zahlwort(mitKriterien.length).slice(1)} Felder haben eigene Kriterien:</p>
      <div class="m-raster m-eins">
${eigeneKriterien}
      </div>
      <div class="m-tabelle">
        <table>
          <thead><tr><th scope="col">Nr.</th><th scope="col">Lösungsfeld</th><th scope="col">Anbieter</th><th scope="col">Aufnahme</th></tr></thead>
          <tbody>
${tabelleZeilen}
          </tbody>
        </table>
      </div>

      <h2 id="abgrenzungen">Abgrenzungen zwischen ähnlichen Feldern</h2>
      <div class="m-raster m-zwei">
${abgrenzungen}
      </div>

      <h2 id="pruefung">Prüfung und Aktualisierung</h2>
      <ol class="m-ablauf">
        <li><strong>Hinweis</strong><span>per E-Mail oder aus den Kommentaren zu den LinkedIn-Beiträgen. Bisher kamen so ${ausHinweisen} Anbieter dazu.</span></li>
        <li><strong>Prüfung</strong><span>auf der Website des Anbieters. Eingeordnet wird nach dem, was dort beschrieben ist, nicht nach dem Hinweis.</span></li>
        <li><strong>Veröffentlichung</strong><span>mit Datum auf der Seite <a href="${ENTWICKLUNG.datei}">${esc(ENTWICKLUNG.kurzTitel)}</a>. Merkmale tragen die belegende Seite und das Prüfdatum.</span></li>
      </ol>
      <p class="muted">Stand der Übersicht: ${esc(EDITION)}. Jede Seite nennt den Tag, an dem sich ihr Text zuletzt geändert hat.</p>

      <div class="offenlegung" id="offenlegung">
        <h2>Offenlegung</h2>
        <p>${esc(TRANSPARENZ.affiliation)}</p>
        <p>
          ${esc(TRANSPARENZ.limitation)}${
            petleoFelder.length
              ? ` Petleo steht derzeit in ${zahlwort(petleoFelder.length)} Feldern: ${petleoFelder
                  .slice()
                  .sort((a, b) => feldNr(a) - feldNr(b))
                  .map((id) => esc(kategorieVon(id).title))
                  .join(', ')}.`
              : ''
          }
        </p>
        <p>
          ${esc(TRANSPARENZ.safeguards)} Daraus folgt keine Sonderplatzierung: Petleo steht wie jeder
          Anbieter alphabetisch zwischen den anderen. Jeder Eintrag erhält genau einen Verweis je Feld.
        </p>
      </div>
${kontakt}

      <h2 id="fragen">Häufige Fragen</h2>
${fragen
  .map(
    (f) => `      <details class="m-frage">
        <summary>${esc(f.frage)}</summary>
        <p>${esc(f.antwort)}</p>
      </details>`,
  )
  .join('\n')}

${weiterlesen(METHODIK.pfad)}`;

  return seite({
    pfad: METHODIK.pfad,
    titleTag,
    description,
    krume: METHODIK.kurzTitel,
    schema: [
      artikelSchema(METHODIK.pfad, 'So entstehen die Einträge', description),
      {
        '@type': 'FAQPage',
        mainEntity: fragen.map((f) => ({
          '@type': 'Question',
          name: f.frage,
          acceptedAnswer: { '@type': 'Answer', text: f.antwort },
        })),
      },
    ],
    koerper,
  });
}

function entwicklungsSeite() {
  const erste = FASSUNGEN[0];
  const personen = BETEILIGUNG.reduce((a, b) => a + b.personen, 0);
  const ausHinweisen = Object.values(AUS_HINWEISEN).reduce((a, ids) => a + ids.length, 0);
  const mitLinkedIn = FASSUNGEN.filter((f) => f.linkedin?.impressionen);
  const letzteKennzahl = mitLinkedIn[mitLinkedIn.length - 1];
  const titleTag = `Entwicklung der Marktübersicht – von ${erste.anbieter} auf ${providers.length} Anbieter`;
  const description =
    `Alle Fassungen der Marktübersicht digitale Tierarztpraxis seit dem ${datumDe(erste.datum)}: ` +
    'wie sie gewachsen ist und wie Hinweise aufgenommen werden.';

  const fassungen = FASSUNGEN.map((f) => {
    const vorschau = f.bild.replace(/\.png$/, '-vorschau.webp');
    const k = f.linkedin;
    const zahlen = k?.impressionen
      ? ` LinkedIn${k.stand ? ` (Stand ${datumDe(k.stand)})` : ''}: ${tausender(k.impressionen)} Impressionen, ` +
        `${k.reaktionen} Reaktionen, ${k.kommentare} Kommentare.`
      : '';
    return `      <figure>
        <a href="${esc(f.bild)}"><img src="${esc(vorschau)}" width="1600" height="${Math.round((1600 * f.bildHoehe) / f.bildBreite)}" loading="lazy" decoding="async" alt="${esc(`Marktübersicht vom ${datumDe(f.datum)}: ${f.anbieter} Anbieter`)}" /></a>
        <figcaption>
          <strong>${esc(f.titel)}, ${datumDe(f.datum)}</strong>: ${f.anbieter} Anbieter in ${f.kategorien} Feldern.
          ${esc(f.text)}${esc(zahlen)}
          <br /><a href="${esc(f.bild)}">Bild in voller Auflösung</a>${
            k ? ` · <a href="${esc(k.url)}" rel="noopener">Beitrag auf LinkedIn</a>` : ''
          }
        </figcaption>
      </figure>`;
  }).join('\n');

  const chronik = MEILENSTEINE.map(
    (m) => `        <li id="${meilensteinAnker(m)}">
          <time datetime="${m.datum}">${datumDe(m.datum)} · ${m.anbieter} Anbieter</time>
          <strong>${esc(m.titel)}.</strong> ${esc(m.text)}
        </li>`,
  ).join('\n');

  const beteiligung = BETEILIGUNG.map((b) => {
    const n = (AUS_HINWEISEN[b.beitrag] ?? []).length;
    return `          <tr>
            <th scope="row">${esc(b.beitrag)}</th>
            <td>${datumDe(b.datum)}</td>
            <td>${b.personen}</td>
            <td>${b.mitAnbieterhinweis}</td>
            <td>${n === 0 && b.beitrag !== FASSUNGEN[0].titel ? 'wird geprüft' : n}</td>
          </tr>`;
  }).join('\n');

  const koerper = `
      <h1>Wie die Marktübersicht gewachsen ist</h1>

      <div class="lead">
        <p class="definition">
          Die Marktübersicht „Die digitale Tierarztpraxis“ ist eine anbieterübergreifende
          Sammlung digitaler Lösungen für Tierarztpraxen im DACH-Raum, geordnet nach
          Lösungsfeldern und ohne Rangfolge.
        </p>
        <p>
          <strong>Am ${datumDe(erste.datum)} erschien die erste Fassung mit ${erste.anbieter} Anbietern.
          Heute führt die Übersicht ${providers.length} Anbieter in ${zahlwort(categories.length)} Lösungsfeldern.</strong>
          ${ausHinweisen} der ${providers.length - erste.anbieter} neuen Anbieter kamen über Hinweise von
          Tierärztinnen, Tierärzten und Anbietern unter den LinkedIn-Beiträgen, die übrigen aus
          eigener Recherche. Diese Seite hält jede Fassung fest, damit
          nachvollziehbar bleibt, welcher Stand wann galt.
        </p>
      </div>
      <p class="meta">Von <a href="ueber.html">${esc(AUTOR)}</a>, ${esc(ROLLE)} · Stand: ${esc(EDITION)}, ${geaendertAm(ENTWICKLUNG.pfad)}</p>

      <ul class="kennzahlen">
        <li><strong>${erste.anbieter} → ${providers.length}</strong><span>Anbieter seit der ersten Fassung</span></li>
        <li><strong>${erste.kategorien} → ${categories.length}</strong><span>Lösungsfelder</span></li>
        <li><strong>${personen}</strong><span>Kommentierende, je Beitrag gezählt</span></li>
        <li><strong>${ausHinweisen}</strong><span>Anbieter über Hinweise aufgenommen</span></li>${
          letzteKennzahl
            ? `\n        <li><strong>${tausender(letzteKennzahl.linkedin.impressionen)}</strong><span>Impressionen des ${esc(letzteKennzahl.titel === 'Update nach dem Feedback' ? 'Update-Beitrags' : 'Beitrags')}</span></li>`
            : ''
        }
      </ul>

      <h2 id="wachstum">Wachstum</h2>
      <div class="diagramm">
        ${wachstumsDiagramm()}
      </div>
      <p class="muted">
        Anbieter in der Übersicht je Tag. Ein Anbieter in mehreren Lösungsfeldern zählt einmal.
        Die Werte vor heute sind aus der Versionsgeschichte der Daten gezählt.
      </p>

      <h2 id="fassungen">Alle Fassungen</h2>
      <p>
        Jede veröffentlichte Fassung bleibt hier abrufbar, so wie sie damals geteilt wurde. Die
        aktuelle Karte steht immer auf der <a href="./">Startseite</a> und lässt sich dort mit
        Datumsstempel herunterladen.
      </p>
${fassungen}

      <h2 id="chronik">Was sich verbessert hat</h2>
      <ol class="chronik">
${chronik}
      </ol>

      <h2 id="aufnahme">So kommen Anbieter in die Übersicht</h2>
      <p>Für jeden Hinweis gilt dieselbe Regel, auch für den Anbieter, an dem der Herausgeber beteiligt ist:</p>
      <ul class="pruefliste">
        <li><strong>Ein digitales Produkt</strong> für Tierarztpraxen oder für Tierhalter auf dem Weg zur Praxis. Dienstleistungen wie Steuerberatung gehören nicht hinein.</li>
        <li><strong>Angeboten im DACH-Raum.</strong> Länder stehen erst dann beim Anbieter, wenn sie belegt sind.</li>
        <li><strong>Eingeordnet wird nach der Website des Anbieters,</strong> nicht nach dem Hinweis. Eine Funktion, die dort nicht beschrieben ist, führt zu keinem zusätzlichen Lösungsfeld.</li>
        <li><strong>Neue Lösungsfelder</strong> entstehen erst, wenn mehrere Anbieter sie belegen, damit die Karte nicht zerfasert.</li>
        <li><strong>Kostenfrei und ohne Rangfolge.</strong> Sortiert wird alphabetisch.</li>
      </ul>
      <p>
        Hinweise nimmt die <a href="./#anbieter-vorschlagen">Marktübersicht</a> jederzeit entgegen.
        Die Kriterien je Lösungsfeld stehen auf der Seite <a href="${METHODIK.datei}">${esc(METHODIK.kurzTitel)}</a>.
      </p>

      <h2 id="beteiligung">Beteiligung</h2>
      <table>
        <thead>
          <tr><th scope="col">Beitrag</th><th scope="col">Datum</th><th scope="col">Kommentierende</th><th scope="col">mit Anbieterhinweis</th><th scope="col">daraus aufgenommen</th></tr>
        </thead>
        <tbody>
${beteiligung}
        </tbody>
      </table>
      <p class="muted">
        Gezählt sind verschiedene Personen und Unternehmensseiten, ohne den Herausgeber. Namen
        stehen hier bewusst nicht: Ein Kommentar auf LinkedIn ist keine Einwilligung, auf einer
        anderen Seite genannt zu werden.
      </p>

      <aside class="ueberleitung" aria-labelledby="zahlen-titel">
        <h2 id="zahlen-titel">Wie groß ist der Markt, den diese Karte ordnet?</h2>
        <p>
          Wie viele Tierärztinnen und Tierärzte es gibt, wie viele Praxen und wie viele Haustiere
          sie versorgen: Diese Zahlen stehen auf der Schwesterseite
          <a href="${esc(SCHWESTER.url)}">${esc(SCHWESTER.name)}</a>, jede mit Quelle.
        </p>
        <p>Diese Übersicht zeigt, welche Lösungen es gibt. ${esc(SCHWESTER.name)} zeigt, für wen.</p>
      </aside>
${offenlegung(null)}`;

  return seite({
    pfad: ENTWICKLUNG.pfad,
    titleTag,
    description,
    krume: 'Entwicklung',
    schema: [artikelSchema(ENTWICKLUNG.pfad, 'Wie die Marktübersicht gewachsen ist', description)],
    koerper,
  });
}

/* ================================================================== */
/* Statistiken                                                        */
/* ================================================================== */

const quellenVon = (s) => [s.quelle, ...(s.weitereQuellen ?? [])];
function statistikLink(s) {
  return `${s.thema ? THEMEN_SEITEN.find((t) => t.inhalt.slug === s.thema).datei : ZAHLEN.datei}#${s.id}`;
}
const wertText = (s) => (n) =>
  s.einheit === 'mindestens' ? `${tausender(n)}+` : s.einheit ? tausender(n) : prozent(n);

/** Balken für einzelne Werte. */
const balken = (werte, text, max) => `          <ul class="balken">
${werte.map((w) => `            <li><span>${esc(w.name)}</span> <b>${text(w.wert)}</b><i aria-hidden="true" style="--w: ${((100 * w.wert) / max).toFixed(1)}%"></i></li>`).join('\n')}
          </ul>`;

/** Liniendiagramm für Monatsreihen; die Werte je Dezember stehen darunter als Tabelle. */
function linienDiagramm(s) {
  const { beginn, reihen } = s.linie;
  const n = reihen[0].werte.length;
  const B = 720, H = 340, L = 96, R = 20, O = 34, U = 40;
  const oben = Math.ceil(Math.max(...reihen.flatMap((r) => r.werte)) / 200000) * 200000;
  const x = (i) => L + (i / (n - 1)) * (B - L - R);
  const y = (v) => O + (1 - v / oben) * (H - O - U);
  const yTicks = Array.from({ length: oben / 200000 + 1 }, (_, i) => i * 200000);
  const jahre = Array.from({ length: n }, (_, i) => i).filter((i) => (beginn.monat - 1 + i) % 24 === 0);
  return `          <div class="diagramm"><svg class="wachstum" viewBox="0 0 ${B} ${H}" role="img" aria-label="${esc(s.kern)}" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system, 'Segoe UI', Roboto, Arial, sans-serif">
${yTicks.map((v) => `            <line x1="${L}" x2="${B - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="#dceffa"/><text x="${L - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end" font-size="13" fill="#5b6874">${v >= 1e6 ? `${v / 1e6} Mio.` : v ? `${v / 1000} Tsd.` : 0}</text>`).join('\n')}
${jahre.map((i) => `            <text x="${x(i).toFixed(1)}" y="${H - U + 24}" text-anchor="${i ? 'middle' : 'start'}" font-size="13" fill="#5b6874">${beginn.jahr + Math.floor((beginn.monat - 1 + i) / 12)}</text>`).join('\n')}
${reihen.map((r) => {
  const ende = r.werte[n - 1];
  return `            <polyline points="${r.werte.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}" fill="none" stroke="${r.farbe}" stroke-width="3" stroke-linejoin="round"/><circle cx="${x(n - 1).toFixed(1)}" cy="${y(ende).toFixed(1)}" r="5" fill="${r.farbe}"/><text x="${B - R}" y="${(y(ende) - 14).toFixed(1)}" text-anchor="end" font-size="14" font-weight="700" fill="${r.farbe}">${esc(r.name)}: ${tausender(ende)}</text>`;
}).join('\n')}
          </svg></div>
          <details class="m-frage"><summary>Werte je Jahr als Tabelle</summary>
            <table><thead><tr><th scope="col">Stand</th>${reihen.map((r) => `<th scope="col">${esc(r.name)}</th>`).join('')}</tr></thead><tbody>
${Array.from({ length: n }, (_, i) => i).filter((i) => (beginn.monat - 1 + i) % 12 === 11 || i === n - 1).map((i) => `              <tr><th scope="row">${String(((beginn.monat - 1 + i) % 12) + 1).padStart(2, '0')}/${beginn.jahr + Math.floor((beginn.monat - 1 + i) / 12)}</th>${reihen.map((r) => `<td><span class="nur-mobil">${esc(r.name)}: </span>${tausender(r.werte[i])}</td>`).join('')}</tr>`).join('\n')}
            </tbody></table></details>`;
}

function statistikKarte(s) {
  const max = s.einheit ? Math.max(...s.werte.map((w) => w.wert)) : (s.skala ?? 100);
  return `        <article class="statistik" id="${s.id}">
          <h2>${esc(s.titel)}</h2>
          <p class="kern">${esc(s.kern)}</p>
${s.linie ? linienDiagramm(s) : balken(s.werte, wertText(s), max)}
          <p class="angaben">${esc(s.land)} · ${esc(s.zeitraum)} · ${esc(s.befragte)}</p>
          <p class="angaben">${esc(s.hinweis)}</p>
          <p class="angaben">${s.weitereQuellen ? 'Quellen' : 'Quelle'}: ${quellenVon(s).map((q) => `<a href="${esc(q.url)}" rel="noopener external">${esc(q.titel)}</a>`).join('; ')}, gelesen am ${datumDe(s.quelle.geprueft)}</p>
        </article>`;
}
/*
  /zahlen ist ein Verzeichnis (SEO-Audit 30.12.2026: Vorher standen alle
  Kernsätze hier und auf der Themenseite). Je Thema eine Kernzahl, dazu die
  Titel als Links. Die Anker der einzelnen Statistiken bleiben erhalten.
*/
const VERZEICHNIS = [
  ['ki', 'Künstliche Intelligenz', ['ki-tiermedizin-zahlen', 'ki-tieraerzte-europa-zahlen', 'tierhalter-ki-zahlen', 'ki-forschung-tiermedizin-zahlen']],
  ['websites', 'Websites, Suche und Marketing', ['tierarztpraxen-websites-zahlen', 'tierarzt-online-suche-zahlen', 'tierarztpraxis-auswahl-zahlen', 'tierarztpraxis-marketing-zahlen', 'tierarztpraxis-preise-online-zahlen', 'praxis-website-technik-zahlen', 'barrierefreie-praxis-website-zahlen']],
  ['termine', 'Termine, Telefon und Telemedizin', ['tierarzttermine-zahlen', 'online-termine-tierarzt-dach', 'tierarztpraxis-telefon-zahlen', 'tierarzt-kommunikation-zahlen', 'telemedizin-tierarzt-zahlen', 'tierarzt-notdienst-zahlen']],
  ['betrieb', 'Praxisbetrieb und Team', ['praxissoftware-zahlen', 'tierarztpraxis-datenschutz-zahlen', 'tierarzt-bezahlen-zahlen', 'tierarztpraxis-stellenanzeigen-zahlen', 'tieraerzte-fortbildung-zahlen', 'tierarzt-fachwissen-zahlen']],
  ['tierhalter', 'Tierhalter und ihre Tiere', ['smarte-haustiere-zahlen', 'haustierregister-zahlen', 'tierbedarf-online-kaufen-zahlen']],
].map(([id, titel, slugs]) => ({ id, titel, seiten: slugs.map((slug) => THEMEN_SEITEN.find((t) => t.inhalt.slug === slug)) }));
{
  const gelistet = VERZEICHNIS.flatMap((g) => g.seiten);
  const fehlend = THEMEN_SEITEN.filter((t) => !gelistet.includes(t)).map((t) => t.inhalt.slug);
  if (fehlend.length || gelistet.includes(undefined)) throw new Error(`Verzeichnis auf /zahlen unvollständig: ${fehlend.join(', ') || 'unbekannter Slug'}`);
}
function themenEintrag(seiteInfo) {
  const t = seiteInfo.inhalt;
  const stats = t.statistiken.map((id) => STATISTIKEN.find((s) => s.id === id));
  return `        <article class="statistik">
          <h3><a href="${seiteInfo.datei}">${esc(t.kurzTitel)}</a></h3>
          <p class="kern">${esc(stats[0].kern)}</p>
          <details class="m-frage"><summary>Alle ${stats.length} Statistiken zu diesem Thema</summary>
            <ul>
${stats.map((s) => `              <li id="${s.id}"><a href="${seiteInfo.datei}#${s.id}">${esc(s.titel)}</a></li>`).join('\n')}
            </ul></details>
        </article>`;
}

const videoFigur = (v) => `      <figure>
        <video class="statistik-video" controls muted playsinline preload="none" width="1920" height="1080" poster="${v.poster}" aria-describedby="video-text">
          <source src="${v.datei}" type="video/mp4" />
        </video>
        <figcaption id="video-text">${esc(v.beschreibung)} Alle Werte stehen auch im Text. Herunterladen: <a href="${v.datei}" download>16:9</a>${v.hochformat ? ` · <a href="${v.hochformat}" download>4:5 für soziale Netzwerke</a>` : ''}</figcaption>
      </figure>`;
const videoSchema = (v) => ({
  '@type': 'VideoObject',
  name: v.titel,
  description: v.beschreibung,
  thumbnailUrl: absolut(`/${v.poster}`),
  contentUrl: absolut(`/${v.datei}`),
  uploadDate: `${v.veroeffentlicht}T12:00:00+01:00`,
  duration: `PT${v.sekunden}S`,
  inLanguage: 'de',
});

const prozent = (n) => `${n.toLocaleString('de-DE')} %`;
const csvFeld = (v) => (/[";\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const csvZahl = (n) => String(n).replace('.', ',');

/** Eigene Auszählung der Marktübersicht: entsteht aus den Daten, nie von Hand. */
const FELD_ZAHLEN = [...categories]
  .map((k) => ({ name: k.title, wert: anbieterVon(k.id).length }))
  .sort((a, b) => b.wert - a.wert || a.name.localeCompare(b.name, 'de'));
const MEHRFACH = providers.filter((p) => p.categories.length > 1).length;

/** Eine Datei mit allen Werten: Semikolon und Dezimalkomma, damit Excel sie auf Deutsch öffnet. */
function statistikCsv() {
  const kopf = ['Statistik', 'Merkmal', 'Wert', 'Einheit', 'Land', 'Zeitraum', 'Befragte', 'Quelle', 'Quelladresse'];
  const zeilenCsv = [
    ...STATISTIKEN.flatMap((s) =>
      s.werte.map((w) => [s.titel, w.name, csvZahl(w.wert), { tiere: 'Tiere', mindestens: 'Downloads, mindestens', artikel: 'Fachartikel', videosprechstunden: 'Videosprechstunden', anrufe: 'Anrufe', fehler: 'Fehler je Startseite' }[s.einheit] ?? 'Prozent', s.land, s.zeitraum, s.befragte, quellenVon(s).map((q) => q.titel).join(' | '), quellenVon(s).map((q) => q.url).join(' | ')]),
    ),
    ...FELD_ZAHLEN.map((f) => ['Anbieter je Lösungsfeld', f.name, f.wert, 'Anbieter', 'DACH', datumDe(STAND), '', `${MARKE}, eigene Auszählung`, absolut(ZAHLEN.pfad).replace(/\.html$/, '')]),
  ];
  return `\uFEFF${[kopf, ...zeilenCsv].map((z) => z.map(csvFeld).join(';')).join('\r\n')}\r\n`;
}
const CSV_DATEI = 'daten/digitale-tierarztpraxis-statistiken.csv';

function zahlenSeite() {
  const titleTag = 'Statistiken: KI und Telemedizin in der Tierarztpraxis';
  const h1 = 'Die digitale Tierarztpraxis in Zahlen';
  const description =
    'Wie viele Tierarztpraxen KI nutzen, was Tierhalter von Telemedizin halten und was Tierärzte bremst: Statistiken mit Quelle, Diagramm und CSV.';
  const nach = (id) => STATISTIKEN.find((s) => s.id === id);
  const kennzahl = (id, i, text) => `        <li><strong>${prozent(nach(id).werte[i].wert)}</strong><span>${text}</span></li>`;

  const koerper = `
      <h1>${h1}</h1>

      <div class="lead">
        <p class="definition">
          ${STATISTIKEN.length} Statistiken zur Digitalisierung von Tierarztpraxen auf ${THEMEN_SEITEN.length} Themenseiten: künstliche
          Intelligenz, Websites, Termine, Praxissoftware, Personal, Apps und Heimtierregister.
        </p>
        <p>
          Hier steht je Thema eine Kernzahl. Diagramme, Land, Zeitraum, Befragte und Quelle stehen auf den Themenseiten. Für Deutschland gibt es bisher
          wenige Erhebungen, deshalb kommen viele Zahlen aus Nordamerika, Großbritannien und weiteren Ländern.
          Auf Deutschland übertragen lassen sie sich nicht ohne Weiteres.
        </p>
      </div>
      <p class="meta">Von <a href="ueber.html">${esc(AUTOR)}</a>, ${esc(ROLLE)} · ${geaendertAm(ZAHLEN.pfad)}</p>

      <ul class="kennzahlen">
${kennzahl('ki-sprachmodelle-dach', 2, 'der Befragten aus der Tiermedizin in Deutschland nutzen Sprachmodelle wie ChatGPT (2026)')}
${kennzahl('digitaler-kontakt-tierhalter', 0, 'der befragten Tierhalter in Deutschland haben ihre Praxis digital kontaktiert')}
${kennzahl('telemedizin-recht-tieraerzte', 0, 'der befragten Tierärzte in Deutschland finden Telemedizin unzureichend geregelt')}
        <li><strong>${providers.length}</strong><span>Anbieter digitaler Lösungen in dieser Übersicht</span></li>
      </ul>

${videoFigur(VIDEO)}

      <p><a href="${CSV_DATEI}" download>Alle Werte als CSV herunterladen</a></p>
${VERZEICHNIS.map((g) => `
      <section aria-labelledby="gruppe-${g.id}">
        <h2 id="gruppe-${g.id}">${esc(g.titel)}</h2>
${g.seiten.map(themenEintrag).join('\n')}
      </section>`).join('\n')}

      <section aria-labelledby="gruppe-angebot">
        <h2 id="gruppe-angebot">Das Angebot im deutschsprachigen Raum</h2>
        <article class="statistik" id="anbieter-je-loesungsfeld">
          <h3>Wie viele Anbieter gibt es je Lösungsfeld?</h3>
          <p class="kern">Die Marktübersicht führt ${providers.length} Anbieter in ${categories.length} Lösungsfeldern, die meisten bei ${esc(FELD_ZAHLEN[0].name)} (${FELD_ZAHLEN[0].wert}). ${MEHRFACH} Anbieter stehen in mehr als einem Feld.</p>
${balken(FELD_ZAHLEN, (n) => String(n), FELD_ZAHLEN[0].wert)}
          <p class="angaben">Deutschland, Österreich und Schweiz · Stand ${datumDe(STAND)} · eigene Auszählung</p>
          <p class="angaben">Gezählt sind die aufgenommenen Anbieter, nicht alle am Markt und nicht ihre Verbreitung in den Praxen. Die Regeln stehen unter <a href="${METHODIK.datei}">Methodik</a>.</p>
        </article>
      </section>

      <h2 id="zitieren">Zahlen verwenden</h2>
      <p>
        Bitte nenne bei Umfragen die Originalquelle, sie steht auf der Themenseite unter jedem Diagramm. Die Auszählung der
        Anbieter und das Video dürfen mit Link auf diese Seite verwendet werden. Zahlen zu Tierärzten,
        Praxen und Haustieren stehen auf <a href="${esc(SCHWESTER.url)}">${esc(SCHWESTER.name)}</a>.
      </p>
      <p>
        Du kennst eine Erhebung, die hier fehlt? Schreib über den <a href="impressum.html#kontakt">Kontakt</a>.
      </p>

${weiterlesen(ZAHLEN.pfad)}
${offenlegung(null)}`;

  const quellen = [...new Map(STATISTIKEN.flatMap(quellenVon).map((q) => [q.url, q])).values()];
  return seite({
    pfad: ZAHLEN.pfad,
    titleTag,
    description,
    krume: ZAHLEN.kurzTitel,
    schema: [
      {
        ...artikelSchema(ZAHLEN.pfad, h1, description),
        citation: quellen.map((q) => ({ '@type': 'CreativeWork', name: q.titel, url: q.url })),
      },
      ...(hatDomain
        ? [
            {
              '@type': 'Dataset',
              '@id': `${absolut(ZAHLEN.pfad)}#daten`,
              name: `${h1}: Statistiken`,
              description: `${description} Zusammengestellt aus veröffentlichten Erhebungen und einer eigenen Auszählung der Marktübersicht.`,
              url: absolut(ZAHLEN.pfad),
              inLanguage: 'de',
              isAccessibleForFree: true,
              creator: { '@id': `${siteUrl}/#herausgeber` },
              isBasedOn: quellen.map((q) => q.url),
              variableMeasured: [...STATISTIKEN.map((s) => s.titel), 'Anbieter je Lösungsfeld'],
              distribution: [{ '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: absolut(`/${CSV_DATEI}`) }],
            },
            videoSchema(VIDEO),
          ]
        : []),
    ],
    koerper,
  });
}

function themenSeite(seiteInfo) {
  const t = seiteInfo.inhalt;
  const stats = t.statistiken.map((id) => STATISTIKEN.find((s) => s.id === id));
  const quellen = [...new Map(stats.flatMap(quellenVon).map((q) => [q.url, q])).values()];
  const koerper = `
      <h1>${esc(t.h1)}</h1>

      <div class="lead">
        <p class="definition">${esc(t.definition)}</p>
        <p>${esc(t.lead)}</p>
      </div>
      <p class="meta">Statistik von <a href="ueber.html">${esc(AUTOR)}</a>, ${esc(ROLLE)} · ${geaendertAm(seiteInfo.pfad)} ·
        gehört zu <a href="${ZAHLEN.datei}">Die digitale Tierarztpraxis in Zahlen</a></p>

${videoFigur(t.video)}

${stats.map(statistikKarte).join('\n')}
      <p><a href="${CSV_DATEI}" download>Alle Werte als CSV herunterladen</a></p>
${t.abschnitte.map((a) => `
      <h2>${esc(a.h2)}</h2>
${a.absaetze.map((p) => `      <p>${esc(p)}</p>`).join('\n')}`).join('\n')}

      <h2 id="fragen">Häufige Fragen</h2>
${t.fragen.map((f) => `      <div class="frage">
        <h3>${esc(f.frage)}</h3>
        <p>${esc(f.antwort)}</p>
      </div>`).join('\n')}

${(t.verwandt ?? []).map((v) => `      <p>${esc(v.satz)} <a href="${THEMEN_SEITEN.find((x) => x.inhalt.slug === v.slug).datei}">${esc(THEMEN_SEITEN.find((x) => x.inhalt.slug === v.slug).inhalt.kurzTitel)}</a></p>`).join('\n')}
      <p>Welche Anbieter es gibt und wie sie arbeiten, steht im Artikel
        <a href="${ARTIKEL_NACH_KATEGORIE.get(t.kategorie).datei}">${esc(kategorieVon(t.kategorie).title)}</a>.</p>

${weiterlesen(seiteInfo.pfad)}

${offenlegung(null)}`;
  return seite({
    pfad: seiteInfo.pfad,
    kategorie: t.kategorie,
    krume: t.kurzTitel,
    titleTag: t.titleTag,
    description: t.description,
    schema: [
      {
        ...artikelSchema(seiteInfo.pfad, t.h1, t.description),
        citation: quellen.map((q) => ({ '@type': 'CreativeWork', name: q.titel, url: q.url })),
      },
      { '@type': 'FAQPage', mainEntity: t.fragen.map((f) => ({ '@type': 'Question', name: f.frage, acceptedAnswer: { '@type': 'Answer', text: f.antwort } })) },
      ...(hatDomain ? [videoSchema(t.video)] : []),
    ],
    koerper,
  });
}

/* ================================================================== */
/* Ratgeber                                                           */
/* ================================================================== */

function ratgeberSeite(seiteInfo) {
  const r = seiteInfo.inhalt;
  const kat = kategorieVon(r.kategorie);
  const liste = anbieterVon(r.kategorie);
  const abschnitt = (a) => {
    const tag = a.nummeriert ? 'ol' : 'ul';
    return `      <h2>${esc(a.h2)}</h2>
${(a.absaetze ?? []).map((p) => `      <p>${esc(p)}</p>`).join('\n')}${
      a.liste
        ? `
      <${tag}>
${a.liste.map((l) => `        <li>${esc(l)}</li>`).join('\n')}
      </${tag}>`
        : ''
    }`;
  };

  const koerper = `
      <h1>${esc(r.h1)}</h1>

      <div class="lead">
        <p class="definition">${esc(r.definition)}</p>
${r.lead.map((p) => `        <p>${esc(p)}</p>`).join('\n')}
      </div>
      <p class="meta">Ratgeber von <a href="ueber.html">${esc(AUTOR)}</a>, ${esc(ROLLE)} · Stand: ${esc(EDITION)}, ${geaendertAm(seiteInfo.pfad)} ·
        gehört zu <a href="${esc(ARTIKEL_NACH_KATEGORIE.get(r.kategorie)?.datei ?? './')}">${esc(kat.title)}</a></p>${offenlegungKurz(r.kategorie)}

${r.abschnitte.map(abschnitt).join('\n\n')}

      <h2 id="worauf">${esc(r.prueflisteTitel ?? 'Fragen an die Software')}</h2>
      <ul class="pruefliste">
${r.pruefliste.map((f) => `        <li>${esc(f)}</li>`).join('\n')}
      </ul>

      <h2 id="anbieter">${esc(kat.title)} in der Übersicht</h2>
      <p>
        Die Marktübersicht führt in diesem Feld ${liste.length} Anbieter, alphabetisch und ohne Rangfolge. Die Liste mit Betriebsart
        und Märkten steht im Artikel <a href="${esc(ARTIKEL_NACH_KATEGORIE.get(r.kategorie).datei)}#anbieter">${esc(kat.title)}</a>.
        Ob und wie ein System die oben genannten Punkte umsetzt, beantworten die Anbieter.
      </p>

      <h2 id="fragen">Häufige Fragen</h2>
${r.fragen
  .map(
    (f) => `      <div class="frage">
        <h3>${esc(f.frage)}</h3>
        <p>${esc(f.antwort)}</p>
      </div>`,
  )
  .join('\n')}

      <h2 id="grenzen">Was dieser Ratgeber nicht leistet</h2>
      <p>${esc(r.grenzen)}</p>

      <h2 id="quellen">Quellen</h2>
      <ol>
${r.quellen.map((q) => `        <li><a href="${esc(q.url)}" rel="noopener external">${esc(q.titel)}</a> (abgerufen am ${datumDe(q.abgerufen)})</li>`).join('\n')}
      </ol>

${weiterlesen(seiteInfo.pfad)}

${offenlegung(r.kategorie)}`;

  return seite({
    pfad: seiteInfo.pfad,
    kategorie: r.kategorie,
    krume: r.kurzTitel,
    titleTag: r.titleTag,
    description: r.description,
    schema: [
      {
        ...artikelSchema(seiteInfo.pfad, r.h1, r.description),
        citation: r.quellen.map((q) => ({ '@type': 'CreativeWork', name: q.titel, url: q.url })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: r.fragen.map((f) => ({
          '@type': 'Question',
          name: f.frage,
          acceptedAnswer: { '@type': 'Answer', text: f.antwort },
        })),
      },
    ],
    koerper,
  });
}

const woerter = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;

let gesamt = 0;
const zeilen = [];

const haupt = hauptartikel();
writeFileSync(join(OUT, HAUPTARTIKEL.datei), haupt, 'utf8');
gesamt += woerter(haupt);
zeilen.push(`  ${HAUPTARTIKEL.datei.padEnd(36)} ${woerter(haupt)} Wörter`);

const ueber = ueberSeite();
writeFileSync(join(OUT, UEBER.datei), ueber, 'utf8');
gesamt += woerter(ueber);
zeilen.push(`  ${UEBER.datei.padEnd(36)} ${woerter(ueber)} Wörter`);

const methodik = methodikSeite();
writeFileSync(join(OUT, METHODIK.datei), methodik, 'utf8');
gesamt += woerter(methodik);
zeilen.push(`  ${METHODIK.datei.padEnd(36)} ${woerter(methodik)} Wörter`);

const zahlen = zahlenSeite();
writeFileSync(join(OUT, ZAHLEN.datei), zahlen, 'utf8');
mkdirSync(join(OUT, 'daten'), { recursive: true });
writeFileSync(join(OUT, CSV_DATEI), statistikCsv(), 'utf8');
gesamt += woerter(zahlen);
zeilen.push(`  ${ZAHLEN.datei.padEnd(36)} ${woerter(zahlen)} Wörter`);

for (const s of THEMEN_SEITEN) {
  const html = themenSeite(s);
  writeFileSync(join(OUT, s.datei), html, 'utf8');
  gesamt += woerter(html);
  zeilen.push(`  ${s.datei.padEnd(36)} ${woerter(html)} Wörter`);
}

const entwicklung = entwicklungsSeite();
writeFileSync(join(OUT, ENTWICKLUNG.datei), entwicklung, 'utf8');
gesamt += woerter(entwicklung);
zeilen.push(`  ${ENTWICKLUNG.datei.padEnd(36)} ${woerter(entwicklung)} Wörter`);

for (const s of RATGEBER_SEITEN) {
  const html = ratgeberSeite(s);
  writeFileSync(join(OUT, s.datei), html, 'utf8');
  gesamt += woerter(html);
  zeilen.push(`  ${s.datei.padEnd(36)} ${woerter(html)} Wörter`);
}

for (const s of ALLE_ARTIKEL) {
  if (!s.inhalt) continue;
  const html = kategorieArtikel(s);
  writeFileSync(join(OUT, s.datei), html, 'utf8');
  gesamt += woerter(html);
  zeilen.push(`  ${s.datei.padEnd(36)} ${woerter(html)} Wörter`);
}

/* ================================================================== */
/* llms-full.txt                                                      */
/* ================================================================== */

/*
  Der Volltext aller Artikel für Antwortmaschinen. `llms.txt` sagt, wofür die
  Seite eine Quelle ist; diese Datei liefert den Text selbst, ohne HTML und
  ohne dass jemand zehn Seiten abrufen muss.

  Sie entsteht hier und nicht in gen-seo.mjs, weil nur hier alle Inhalte
  beisammen sind – Begriffsteil und Fragen des Hauptartikels eingeschlossen.
  Nur mit Domain: Jeder Abschnitt nennt seine Quelladresse absolut, und eine
  falsche Adresse wäre schlechter als keine.
*/
const md = (t) => String(t).replace(/\s+/g, ' ').trim();
const anbieterZeilen = (liste, id) =>
  liste
    .map((p) => `- ${p.name}: ${md(beschreibung(p, id))}${merkmalVon(p, id) ? ` ${md(merkmalVon(p, id))}` : ''}${p.countries.length ? ` (Märkte: ${p.countries.map((c) => LAND[c]).join(', ')})` : ''}`)
    .join('\n');

function volltext() {
  const teile = [
    '# Die digitale Tierarztpraxis – Marktübersicht: Volltext',
    '',
    `> Volltext aller Artikel der Marktübersicht, Stand ${EDITION}. ${providers.length} Anbieter ` +
      `in ${zahlwort(categories.length)} Lösungsfeldern für Tierarztpraxen in Deutschland, ` +
      'Österreich und der Schweiz. Alphabetisch sortiert, ohne Rangfolge, ohne Bewertung, ' +
      'ohne Preise, kein Anspruch auf Vollständigkeit.',
    '',
    `Herausgeber: ${AUTOR}, ${ROLLE}. Offenlegung: Der Herausgeber arbeitet als COO für die Petleo GmbH ` +
      'und ist als Late Co-Founder an ihr beteiligt; Petleo ist in mehreren Lösungsfeldern vertreten. ' +
      'Eine im strengen Sinne neutrale Übersicht ist das deshalb nicht.',
    '',
    `Interaktive Übersicht: ${siteUrl}/`,
    '',
  ];

  for (const s of ALLE_ARTIKEL) {
    const kat = kategorieVon(s.kategorie);
    teile.push('---', '', `## ${feldNr(s.kategorie)}. ${kat.title}`, '', `Quelle: ${absolut(s.pfad)}`, '');

    if (!s.inhalt) {
      // Hauptartikel: Praxissoftware, Begriffe, Fragen
      teile.push(md(kat.description), '', '### Praxissoftware-Anbieter', '', anbieterZeilen(kernPims, 6), '');
      teile.push(`### ${kategorie6.subgroups[0].title}`, '', anbieterZeilen(addOns, 6), '');
      teile.push('### Begriffe', '');
      for (const b of BEGRIFFE) teile.push(`**${b.term}** (${b.kurz}): ${md(b.text)}`, '');
      teile.push('### Häufig gestellte Fragen', '');
      for (const f of FRAGEN) teile.push(`**${f.frage}** ${md(f.antwort)}`, '');
      if (ZAHLEN_BRUECKE[6]?.length) {
        teile.push(`### Was die Zahlen sagen (${SCHWESTER.name})`, '');
        for (const v of ZAHLEN_BRUECKE[6]) teile.push(`- ${md(v.satz)} Quelle: [${v.titel}](${v.url})`);
        teile.push('');
      }
      continue;
    }

    const a = s.inhalt;
    teile.push(md(a.definition), '');
    for (const p of a.lead) teile.push(md(p), '');
    // Tabellen als Markdown – die zitierfähigsten Teile, bis 25.11.2026 fehlten sie hier.
    if (a.vergleich) {
      const v = a.vergleich;
      teile.push(`### ${v.titel}`, '', `| ${v.kopf.join(' | ')} |`, `|${v.kopf.map(() => '---').join('|')}|`);
      for (const z of v.zeilen) teile.push(`| ${z.join(' | ')} |`);
      teile.push('', md(v.quelle), '');
    }
    const funktionen = FUNKTIONEN[a.kategorie];
    if (funktionen) {
      const liste = anbieterVon(a.kategorie);
      const hat = (p, sp) => sp.tags.some((t) => (p.tags ?? []).includes(t));
      teile.push('### Wer welche Aufgabe nennt (laut Beschreibung der Anbieter)', '');
      teile.push(`| Anbieter | ${funktionen.map((f) => f.label).join(' | ')} |`, `|---|${funktionen.map(() => '---').join('|')}|`);
      for (const p of liste) {
        teile.push(`| ${p.variants?.[a.kategorie]?.label ?? p.name} | ${funktionen.map((f) => (hat(p, f) ? 'ja' : '–')).join(' | ')} |`);
      }
      teile.push('', 'Ein „–“ heißt nur, dass die Beschreibung die Aufgabe nicht nennt, nicht, dass das Produkt sie nicht kann.', '');
    }
    for (const ab of a.abschnitte) {
      teile.push(`### ${ab.h2}`, '');
      for (const p of ab.absaetze) teile.push(md(p), '');
      if (ab.verweise?.length) teile.push(ab.verweise.map((v) => `- [${v.text}](${v.url})`).join('\n'), '');
    }
    teile.push('### Worauf Praxen bei der Auswahl achten', '', a.worauf.map((w) => `- ${md(w)}`).join('\n'), '');
    teile.push('### Anbieter', '', anbieterZeilen(anbieterVon(a.kategorie), a.kategorie), '');
    if (ZAHLEN_BRUECKE[a.kategorie]?.length) {
      teile.push(`### Was die Zahlen sagen (${SCHWESTER.name})`, '');
      for (const v of ZAHLEN_BRUECKE[a.kategorie]) teile.push(`- ${md(v.satz)} Quelle: [${v.titel}](${v.url})`);
      teile.push('');
    }
    teile.push('### Was dieser Artikel nicht leistet', '', md(a.grenzen), '');
  }
  for (const r of RATGEBER_SEITEN) {
    const g = r.inhalt;
    teile.push('---', '', `## Ratgeber: ${g.h1}`, '', `Quelle: ${absolut(r.pfad)}`, '');
    teile.push(md(g.definition), '');
    for (const p of g.lead) teile.push(md(p), '');
    for (const ab of g.abschnitte) {
      teile.push(`### ${ab.h2}`, '');
      for (const p of ab.absaetze ?? []) teile.push(md(p), '');
      if (ab.liste) teile.push(ab.liste.map((l, i) => (ab.nummeriert ? `${i + 1}. ` : '- ') + md(l)).join('\n'), '');
    }
    teile.push(`### ${g.prueflisteTitel ?? 'Fragen an die Software'}`, '', g.pruefliste.map((w) => `- ${md(w)}`).join('\n'), '');
    teile.push('### Häufige Fragen', '');
    for (const f of g.fragen) teile.push(`**${f.frage}** ${md(f.antwort)}`, '');
    teile.push('### Was dieser Ratgeber nicht leistet', '', md(g.grenzen), '');
    teile.push('### Quellen', '', g.quellen.map((q) => `- ${q.titel}: ${q.url} (abgerufen ${datumDe(q.abgerufen)})`).join('\n'), '');
  }
  teile.push('---', '', '## Die digitale Tierarztpraxis in Zahlen', '', `Quelle: ${absolut(ZAHLEN.pfad)}`, '');
  for (const s of STATISTIKEN) {
    teile.push(`### ${s.titel}`, '', md(s.kern), '', s.werte.map((w) => `- ${w.name}: ${wertText(s)(w.wert)}`).join('\n'), '');
    teile.push(`${s.land}, ${s.zeitraum}, ${s.befragte}. ${md(s.hinweis)} Quelle: ${quellenVon(s).map((q) => `[${q.titel}](${q.url})`).join('; ')}`, '');
  }
  teile.push('### Anbieter je Lösungsfeld (eigene Auszählung)', '', FELD_ZAHLEN.map((f) => `- ${f.name}: ${f.wert}`).join('\n'), '');
  for (const { pfad, inhalt: t } of THEMEN_SEITEN) {
    teile.push('---', '', `## ${t.h1}`, '', `Quelle: ${absolut(pfad)}`, '', md(t.definition), '', md(t.lead), '');
    for (const a of t.abschnitte) teile.push(`### ${a.h2}`, '', ...a.absaetze.flatMap((p) => [md(p), '']));
    for (const f of t.fragen) teile.push(`**${f.frage}** ${md(f.antwort)}`, '');
  }
  teile.push('---', '', '## Methodik: So entstehen die Einträge', '', `Quelle: ${absolut(METHODIK.pfad)}`, '');
  teile.push(
    'Alphabetisch, ohne Rangfolge, ohne Bewertung, ohne Preise. Die Aufnahme ist kostenfrei und nicht ' +
      'käuflich. Beschreibungen und Merkmale stützen sich auf die Website des Anbieters, mit Prüfdatum; ' +
      'Länder stehen nur mit ausdrücklichem Beleg. Kein Anspruch auf Vollständigkeit.',
    '',
    '### Aufnahmekriterien je Lösungsfeld',
    '',
  );
  for (const k of [...categories].sort((a, b) => feldNr(a.id) - feldNr(b.id))) {
    teile.push(`- ${feldNr(k.id)}. ${k.title}: ${md(k.aufnahme ?? AUFNAHME_STANDARD)}`);
  }
  teile.push('', '### Häufige Fragen', '');
  for (const f of METHODIK_FRAGEN()) teile.push(`**${f.frage}** ${md(f.antwort)}`, '');
  teile.push('---', '', '## Entwicklung der Marktübersicht', '', `Quelle: ${absolut(ENTWICKLUNG.pfad)}`, '');
  for (const m of [...MEILENSTEINE].reverse()) teile.push(`- ${datumDe(m.datum)}, ${m.anbieter} Anbieter: ${m.titel}. ${md(m.text)}`);
  teile.push(
    '', '---', '', '## Über den Herausgeber', '', `Quelle: ${absolut(UEBER.pfad)}`, '',
    `${AUTOR} aus München arbeitet seit über 15 Jahren in der Gesundheits-IT, seit 2020 in der Tiermedizin-IT. Er ist kein ` +
      'Tierarzt. Er arbeitet als COO für die Petleo GmbH und ist als Late Co-Founder an ihr beteiligt; außerdem ist er in der ' +
      'FleXChange-Medical GmbH aktiv.',
  );
  return teile.join('\n') + '\n';
}

if (hatDomain) {
  writeFileSync(join(OUT, 'llms-full.txt'), volltext(), 'utf8');
} else {
  rmSync(join(OUT, 'llms-full.txt'), { force: true });
}

console.log(
  `${ALLE_ARTIKEL.length} Artikelseiten erzeugt, zusammen rund ${gesamt} Wörter:\n` +
    zeilen.join('\n') +
    (hatDomain ? '' : '\nOhne VITE_SITE_URL: keine Canonicals und keine og:url – das ist Absicht.'),
);
