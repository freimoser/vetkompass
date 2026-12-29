/**
 * Statistiken zur Digitalisierung der Tierarztpraxis – Grundlage der Seite
 * /zahlen.html, der CSV-Dateien unter /daten/ und der Zahlenblöcke in den
 * Artikeln (`felder`).
 *
 * Abgrenzung: Mengen im Markt (Tierärzte, Praxen, Haustiere) stehen auf
 * tiermedizin-in-zahlen.org. Hier steht nur, was die Digitalisierung misst.
 *
 * Regeln:
 *  - Jeder Wert wurde in der verlinkten Quelle gelesen (`geprueft`), nicht in
 *    einem Artikel über die Quelle. Ausnahmen stehen in `hinweis`.
 *  - Land, Befragte und Zeitraum stehen bei jeder Statistik. Zahlen aus anderen
 *    Ländern werden nie als deutsche Zahlen ausgegeben.
 *  - Selbst gerechnete Werte sind als solche benannt.
 */
export interface StatistikWert {
  name: string;
  wert: number;
}

export interface Statistik {
  id: string;
  gruppe: 'ki' | 'telemedizin' | 'tierhalter';
  /** Überschrift als Aussage oder Frage. */
  titel: string;
  /** Die Kernaussage in einem Satz, zitierfähig mit Land und Jahr. */
  kern: string;
  land: string;
  befragte: string;
  zeitraum: string;
  werte: StatistikWert[];
  /** Was die Zahl nicht zeigt. */
  hinweis: string;
  quelle: { titel: string; url: string; geprueft: string };
  /** Lösungsfelder, in deren Artikel der Kernsatz erscheint. */
  felder: number[];
}

export const GRUPPEN: { id: Statistik['gruppe']; titel: string }[] = [
  { id: 'ki', titel: 'Künstliche Intelligenz in Tierarztpraxen' },
  { id: 'telemedizin', titel: 'Telemedizin aus Sicht der Tierärzte' },
  { id: 'tierhalter', titel: 'Tierhalter und digitale Kontaktwege' },
];

const DIGITAIL = {
  titel: 'Digitail und AAHA: The State of AI in Veterinary Medicine 2026',
  url: 'https://digitail.com/blog/the-state-of-ai-in-veterinary-medicine-2026-digitail-and-aaha-study/',
  geprueft: '2026-12-29',
};
const BVA = {
  titel: 'Vet Times: Fifth of vets already using AI daily, BVA survey (29.05.2025)',
  url: 'https://www.vettimes.com/news/vets/wellbeing-at-work/fifth-of-vets-already-using-ai-daily-bva-survey',
  geprueft: '2026-12-29',
};
const BECKER = {
  titel: 'Becker, Tipold, Ehlers, Kleinsorgen: Veterinarians’ perspective on telemedicine in Germany. Frontiers in Veterinary Science 2023',
  url: 'https://doi.org/10.3389/fvets.2023.1062046',
  geprueft: '2026-12-29',
};
const KARSCH = {
  titel: 'Karsch, Tipold, Kleinsorgen: SWOT analysis on veterinary telemedicine from pet owner and expert perspectives. Frontiers in Veterinary Science 2026',
  url: 'https://doi.org/10.3389/fvets.2026.1731577',
  geprueft: '2026-12-29',
};

const TIERHALTER = '404 Tierhalter, davon 206 auf Papier in vier Kleintierpraxen und 198 online';
const TIERHALTER_ZEIT = 'April 2023 bis April 2024';

export const STATISTIKEN: Statistik[] = [
  {
    id: 'ki-nutzung-nordamerika',
    gruppe: 'ki',
    titel: 'Wie viele Tierarztpraxen nutzen KI?',
    kern:
      'In den USA und Kanada nutzten 2026 laut Digitail und AAHA 83,7 Prozent der befragten ' +
      'Praxisbeschäftigten KI, 2024 waren es 39,2 Prozent.',
    land: 'USA und Kanada',
    befragte: '1.730 Beschäftigte aus Tierarztpraxen (2026)',
    zeitraum: '2024 und 2026',
    werte: [
      { name: 'KI-Nutzung 2024', wert: 39.2 },
      { name: 'KI-Nutzung 2026', wert: 83.7 },
    ],
    hinweis:
      'Digitail verkauft selbst Praxissoftware mit KI und steht in dieser Marktübersicht. In beiden ' +
      'Jahren wurden verschiedene Personen befragt. Für Deutschland haben wir keine vergleichbare Umfrage gefunden.',
    quelle: DIGITAIL,
    felder: [4],
  },
  {
    id: 'ki-sorgen-nordamerika',
    gruppe: 'ki',
    titel: 'Welche Bedenken haben Praxisteams bei KI?',
    kern:
      '67,4 Prozent der 2026 in den USA und Kanada Befragten sorgen sich um die Zuverlässigkeit von KI, ' +
      '20 Prozent um Arbeitsplätze (2024: 37,2 Prozent).',
    land: 'USA und Kanada',
    befragte: '1.730 Beschäftigte aus Tierarztpraxen',
    zeitraum: '2026',
    werte: [
      { name: 'Zuverlässigkeit und Genauigkeit', wert: 67.4 },
      { name: 'Datensicherheit und Datenschutz', wert: 59 },
      { name: 'Fehlende Schulung', wert: 47.1 },
      { name: 'Verlust von Arbeitsplätzen', wert: 20 },
    ],
    hinweis: 'Mehrfachnennungen. Auftraggeber ist mit Digitail ein Softwareanbieter.',
    quelle: DIGITAIL,
    felder: [],
  },
  {
    id: 'ki-einsatz-grossbritannien',
    gruppe: 'ki',
    titel: 'Wofür setzen britische Tierärzte KI ein?',
    kern:
      'In Großbritannien nutzten 2025 laut Tierärzteverband BVA 21 Prozent der befragten Tierärzte KI im ' +
      'Beruf, am häufigsten für Röntgenbilder (44 Prozent).',
    land: 'Großbritannien',
    befragte: 'Tierärzte im Panel „Voice of the Veterinary Profession“ der BVA, Zahl im Bericht nicht genannt',
    zeitraum: 'veröffentlicht Mai 2025',
    werte: [
      { name: 'Röntgen: Diagnose und Befund', wert: 44 },
      { name: 'Labor: Diagnose und Befund', wert: 27 },
      { name: 'Kommunikation mit Tierhaltern', wert: 11 },
      { name: 'Verwaltung', wert: 7 },
    ],
    hinweis:
      'Gelesen im Bericht der Vet Times, nicht in der BVA-Auswertung. Der Bericht sagt nicht eindeutig, ob sich die vier Werte ' +
      'auf alle Befragten oder nur auf die KI-Nutzer beziehen.',
    quelle: BVA,
    felder: [4],
  },
  {
    id: 'telemedizin-recht-tieraerzte',
    gruppe: 'telemedizin',
    titel: 'Wie sehen Tierärzte in Deutschland die Regeln zur Telemedizin?',
    kern:
      '93,5 Prozent von 169 befragten Tierärzten in Deutschland fanden Telemedizin im Berufsrecht nicht ' +
      'ausreichend geregelt (TiHo Hannover, 2023).',
    land: 'Deutschland',
    befragte: '169 Tierärzte mit vollständig ausgefülltem Fragebogen',
    zeitraum: 'veröffentlicht 2023',
    werte: [
      { name: 'Telemedizin im Berufsrecht unzureichend geregelt', wert: 93.5 },
      { name: 'Fühlen sich nicht ausreichend informiert', wert: 77.5 },
      { name: 'Kannten die Leitlinie der Bundestierärztekammer nicht', wert: 72.2 },
    ],
    hinweis:
      'Keine repräsentative Stichprobe. Die Leitlinie war zum Zeitpunkt der Befragung erst einen Monat alt.',
    quelle: BECKER,
    felder: [8],
  },
  {
    id: 'digitaler-kontakt-tierhalter',
    gruppe: 'tierhalter',
    titel: 'Wie viele Tierhalter kontaktieren ihre Praxis digital?',
    kern:
      '48,8 Prozent von 404 befragten Tierhaltern in Deutschland haben ihre Praxis schon digital ' +
      'kontaktiert, Terminbuchungen nicht mitgezählt (TiHo Hannover, 2023/24).',
    land: 'Deutschland',
    befragte: TIERHALTER,
    zeitraum: TIERHALTER_ZEIT,
    werte: [
      { name: 'Alle Befragten', wert: 48.8 },
      { name: 'Auf Papier in der Praxis befragt', wert: 66 },
      { name: 'Online befragt', wert: 30 },
    ],
    hinweis:
      'Keine repräsentative Stichprobe. Die Werte beider Gruppen liegen weit auseinander, das Ergebnis hängt also stark davon ab, ' +
      'wen man fragt.',
    quelle: KARSCH,
    felder: [9],
  },
  {
    id: 'zahlungsbereitschaft-telemedizin',
    gruppe: 'tierhalter',
    titel: 'Würden Tierhalter für Telemedizin bezahlen?',
    kern:
      '93,4 Prozent der befragten Tierhalter in Deutschland würden für eine Videosprechstunde bezahlen, ' +
      '67,1 Prozent für eine Beratung am Telefon (TiHo Hannover, 2023/24).',
    land: 'Deutschland',
    befragte: TIERHALTER,
    zeitraum: TIERHALTER_ZEIT,
    werte: [
      { name: 'Videosprechstunde', wert: 93.4 },
      { name: 'Beratung am Telefon', wert: 67.1 },
    ],
    hinweis:
      'Abgefragt wurde die Bereitschaft, nicht das tatsächliche Verhalten. Die Autorinnen und Autoren nennen die Abfrage selbst ' +
      'einen ersten Überblick und kein geprüftes ökonomisches Maß.',
    quelle: KARSCH,
    felder: [7, 8],
  },
  {
    id: 'vorteile-nachteile-telemedizin',
    gruppe: 'tierhalter',
    titel: 'Was spricht für Tierhalter für und gegen Telemedizin?',
    kern:
      '79 Prozent der befragten Tierhalter in Deutschland sehen weniger Stress für das Tier als Vorteil der ' +
      'Telemedizin, 89,9 Prozent die fehlende körperliche Untersuchung als Nachteil (TiHo Hannover, 2023/24).',
    land: 'Deutschland',
    befragte: TIERHALTER,
    zeitraum: TIERHALTER_ZEIT,
    werte: [
      { name: 'Nachteil: keine körperliche Untersuchung', wert: 89.9 },
      { name: 'Vorteil: weniger Stress für das Tier', wert: 79 },
      { name: 'Vorteil: bequem von zu Hause', wert: 56 },
      { name: 'Vorteil: kein Transport', wert: 51 },
    ],
    hinweis: 'Mehrfachnennungen, keine repräsentative Stichprobe.',
    quelle: KARSCH,
    felder: [7],
  },
];

/** Video zur Seite, erzeugt mit scripts/gen-video.mjs aus denselben Daten. */
export const VIDEO = {
  datei: 'videos/digitale-tierarztpraxis-in-zahlen.mp4',
  poster: 'videos/digitale-tierarztpraxis-in-zahlen.png',
  titel: 'Die digitale Tierarztpraxis in Zahlen',
  beschreibung:
    'Vier Statistiken zu KI und Telemedizin in Tierarztpraxen als animierte Diagramme, mit Quelle im Bild. Ohne Ton.',
  veroeffentlicht: '2026-12-29',
  sekunden: 26,
};
