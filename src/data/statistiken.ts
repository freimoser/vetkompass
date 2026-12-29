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
import { HUNDE_CH, KATZEN_CH, REIHE_BEGINN } from './identitasReihen.ts';

export interface StatistikWert {
  name: string;
  wert: number;
}

export interface Statistik {
  id: string;
  gruppe: 'ki' | 'telemedizin' | 'tierhalter' | 'apps' | 'register' | 'software' | 'termine';
  /** Überschrift als Aussage oder Frage. */
  titel: string;
  /** Die Kernaussage in einem Satz, zitierfähig mit Land und Jahr. */
  kern: string;
  land: string;
  befragte: string;
  zeitraum: string;
  werte: StatistikWert[];
  /** Ohne Angabe Prozent. `mindestens`: Stufen wie „100.000+“ im Play Store. */
  einheit?: 'tiere' | 'mindestens';
  /** Ende der Balkenskala bei Prozentwerten, sonst 100. */
  skala?: number;
  /** Zeitreihe als Liniendiagramm, ein Wert je Monat ab `beginn`. */
  linie?: { beginn: { jahr: number; monat: number }; reihen: { name: string; farbe: string; werte: number[] }[] };
  /** Themenseite, auf der die Statistik ausführlich steht; auf /zahlen steht dann nur der Kernsatz. */
  thema?: string;
  /** Was die Zahl nicht zeigt. */
  hinweis: string;
  quelle: { titel: string; url: string; geprueft: string };
  /** Lösungsfelder, in deren Artikel der Kernsatz erscheint. */
  felder: number[];
}

export const GRUPPEN: { id: Statistik['gruppe']; titel: string }[] = [
  { id: 'ki', titel: 'Künstliche Intelligenz in Tierarztpraxen' },
  { id: 'software', titel: 'Praxissoftware' },
  { id: 'telemedizin', titel: 'Telemedizin aus Sicht der Tierärzte' },
  { id: 'tierhalter', titel: 'Tierhalter und digitale Kontaktwege' },
  { id: 'termine', titel: 'Termine und Online-Buchung' },
  { id: 'apps', titel: 'Apps für Tierhalter' },
  { id: 'register', titel: 'Heimtierregister' },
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

const REGISTER = 'haustierregister-zahlen';
const SOFTWARE = 'praxissoftware-zahlen';
const ASIPS = {
  titel: 'Ayers und Wysocki: The PIMS Share Report (Teil VIII), VetSoftwareHub, 13.04.2026',
  url: 'https://www.vetsoftwarehub.com/papers/companion-animal-veterinary-software-ai-paper-part-8.pdf',
  geprueft: '2026-12-29',
};
const UELZENER = {
  titel: 'Uelzener Versicherungen: Haustier-Studie 2026, Pressemitteilung vom 06.10.2026',
  url: 'https://uelzener-versicherungen-presse.keysquare-pr.com/haustier-studie-2026-hunde-und-katzenhalter-vertrauen-der-tierarztpraxis-statt-dr-ki',
  geprueft: '2026-12-29',
};
const AVMA_DVM360 = {
  titel: 'dvm360 über den AVMA-Bericht 2025 zur wirtschaftlichen Lage des Berufsstands, 02.04.2025',
  url: 'https://www.dvm360.com/view/2025-economic-state-of-the-veterinary-profession-trends-and-opportunities-for-your-practice',
  geprueft: '2026-12-29',
};
const jeDezember = (reihe: number[]) =>
  reihe.flatMap((wert, i) => (i % 12 === 11 ? [{ name: `Dezember ${REIHE_BEGINN.jahr + Math.floor(i / 12)}`, wert }] : []));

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
  {
    id: 'erste-anlaufstelle-tierhalter',
    gruppe: 'tierhalter',
    titel: 'Wen fragen Tierhalter zuerst, wenn ihr Tier krank wirkt?',
    kern:
      'In Deutschland wenden sich 61 Prozent der Hunde- und Katzenhalter bei Krankheitssymptomen zuerst an eine Tierarztpraxis. ' +
      '22 Prozent suchen zuerst im Internet, 6 Prozent fragen zuerst ein KI-Werkzeug wie ChatGPT (2026).',
    land: 'Deutschland',
    befragte: 'mehr als 1.000 Hunde- und Katzenhalter',
    zeitraum: 'veröffentlicht im Oktober 2026',
    werte: [
      { name: 'Tierarztpraxis', wert: 61 },
      { name: 'Internetsuche', wert: 22 },
      { name: 'KI-Werkzeug wie ChatGPT', wert: 6 },
    ],
    hinweis:
      'Die übrigen Antworten nennt die Mitteilung nicht. Auftraggeber ist ein Tierversicherer. Wie die Befragten ausgewählt ' +
      'wurden, steht nicht dabei.',
    quelle: UELZENER,
    felder: [7],
  },
  {
    id: 'ki-vertrauen-tierhalter',
    gruppe: 'tierhalter',
    titel: 'Wie sehr vertrauen Tierhalter der KI bei der Gesundheit ihres Tieres?',
    kern:
      'In Deutschland vertrauen 66 Prozent der Hunde- und Katzenhalter Auskünften von KI-Werkzeugen zur Gesundheit ihres Tieres ' +
      'eher wenig oder gar nicht (2026).',
    land: 'Deutschland',
    befragte: 'mehr als 1.000 Hunde- und Katzenhalter',
    zeitraum: 'veröffentlicht im Oktober 2026',
    werte: [
      { name: 'sehr stark', wert: 5 },
      { name: 'eher stark', wert: 29 },
      { name: 'eher wenig', wert: 46 },
      { name: 'gar nicht', wert: 20 },
    ],
    hinweis: 'Gefragt waren Tierhalter und ihre eigene Nutzung. Über KI in der Praxis sagt die Frage nichts. Auftraggeber ist ein Tierversicherer.',
    quelle: UELZENER,
    felder: [4],
  },
  {
    id: 'tierarzttermin-und-beruf',
    gruppe: 'termine',
    titel: 'Wie oft scheitert der Tierarzttermin am Beruf?',
    kern:
      '40 Prozent der befragten Tierhalter in Deutschland haben aus beruflichen Gründen schon einmal auf einen Tierarzttermin ' +
      'verzichtet oder ihn verschoben (YouGov, 2026).',
    land: 'Deutschland',
    befragte: 'Tierhalter, Zahl in der Meldung nicht genannt',
    zeitraum: 'veröffentlicht im Juli 2026',
    werte: [
      { name: 'schon einmal verzichtet oder verschoben', wert: 40 },
      { name: 'beim letzten Besuch Überstunden oder Freizeitausgleich genutzt', wert: 22.6 },
      { name: 'beim letzten Besuch Urlaub genommen', wert: 9.4 },
      { name: 'beim letzten Besuch anders freigestellt', wert: 6.6 },
    ],
    hinweis: 'Auftraggeber ist die Tierarztkette Rex. Wir kennen nur die Meldung, nicht die Umfrage im Original.',
    quelle: {
      titel: 'Thieme Tiermedizin über die YouGov-Umfrage, 10.07.2026',
      url: 'https://tiermedizin.thieme.de/aktuelles/vet-news/detail/wenn-der-tierarztbesuch-zur-organisationsfrage-wird-2430',
      geprueft: '2026-12-29',
    },
    felder: [2],
  },
  {
    id: 'arzttermine-online',
    gruppe: 'termine',
    titel: 'Zum Vergleich: Wie viele Menschen buchen Arzttermine online?',
    kern:
      'In der Humanmedizin haben 64 Prozent der Menschen in Deutschland ab 16 Jahren schon einmal einen Arzttermin online ' +
      'vereinbart (2025). 2023 waren es 36 Prozent.',
    land: 'Deutschland, Humanmedizin',
    befragte: '1.145 Personen ab 16 Jahren, repräsentativ (2025)',
    zeitraum: '2023 bis 2025',
    werte: [
      { name: '2023', wert: 36 },
      { name: '2024', wert: 50 },
      { name: '2025', wert: 64 },
    ],
    hinweis:
      'Die Zahl gilt für Arztpraxen. Für Tierarztpraxen in Deutschland haben wir keine vergleichbare Erhebung gefunden.',
    quelle: {
      titel: 'Bitkom: Zwei Drittel vereinbaren Arzttermine online, 22.12.2025',
      url: 'https://www.bitkom.org/Presse/Presseinformation/Zwei-Drittel-vereinbaren-Arzttermine-online',
      geprueft: '2026-12-29',
    },
    felder: [2],
  },
  {
    id: 'telemedizin-usa-rueckgang',
    gruppe: 'telemedizin',
    titel: 'Wie viele Praxen in den USA bieten Telemedizin an?',
    kern: 'In den USA nutzten 2024 laut Tierärzteverband AVMA 29,2 Prozent der Praxen Telemedizin, 2023 waren es 38 Prozent.',
    land: 'USA',
    befragte: '524 Praxen (2024), davon 93,9 Prozent unabhängig',
    zeitraum: '2023 und 2024',
    werte: [
      { name: '2023', wert: 38 },
      { name: '2024', wert: 29.2 },
    ],
    hinweis: 'Praxen großer Ketten sind in der Stichprobe schwach vertreten.',
    quelle: AVMA_DVM360,
    felder: [8],
  },
  {
    id: 'marktanteile-praxissoftware',
    gruppe: 'software',
    thema: SOFTWARE,
    titel: 'Welche Praxissoftware nutzen Tierarztpraxen in Nordamerika?',
    kern:
      'In Nordamerika ist Avimark mit 25,4 Prozent der Praxen die am weitesten verbreitete Praxissoftware, vor Cornerstone ' +
      '(19,5 Prozent) und ezyVet (16,5 Prozent, 2026).',
    land: 'USA und Kanada ohne Québec',
    befragte: '1.273 Praxen, davon 1.155 Nennungen einer Software',
    zeitraum: '13.01. bis 04.03.2026',
    skala: 30,
    werte: [
      { name: 'Avimark (Covetrus)', wert: 25.4 },
      { name: 'Cornerstone (IDEXX)', wert: 19.5 },
      { name: 'ezyVet (IDEXX)', wert: 16.5 },
      { name: 'Pulse (Covetrus)', wert: 7.4 },
      { name: 'Impromed und Infinity (Covetrus)', wert: 5.8 },
      { name: 'Shepherd', wert: 4.2 },
      { name: 'DaySmart Vet', wert: 4 },
      { name: 'Neo (IDEXX)', wert: 4 },
      { name: 'Vetspire', wert: 3.2 },
      { name: 'Instinct', wert: 1.9 },
      { name: 'Digitail', wert: 0.8 },
      { name: 'Provet Cloud', wert: 0.6 },
      { name: 'alle übrigen', wert: 6.5 },
    ],
    hinweis:
      'Anteile nach Zahl der Praxen, gewichtet nach Land. Die Ketten Banfield und VCA fehlen, weil sie eigene Software nutzen. ' +
      'Auftraggeber und Hauptautor Jon Ayers leitete bis 2019 den Anbieter IDEXX. Die Balken enden bei 30 Prozent.',
    quelle: ASIPS,
    felder: [6],
  },
  {
    id: 'cloud-oder-server',
    gruppe: 'software',
    thema: SOFTWARE,
    titel: 'Cloud oder eigener Server: Wo läuft die Praxissoftware?',
    kern: 'In Nordamerika läuft die Praxissoftware bei 56,9 Prozent der Praxen auf einem eigenen Server und bei 43,1 Prozent in der Cloud (2026).',
    land: 'USA und Kanada ohne Québec',
    befragte: '1.147 Nennungen einer Software',
    zeitraum: '13.01. bis 04.03.2026',
    werte: [
      { name: 'Server in der Praxis', wert: 56.9 },
      { name: 'Cloud', wert: 43.1 },
    ],
    hinweis: 'Ungewichtete Auszählung derselben Umfrage, Tierheime ausgenommen.',
    quelle: ASIPS,
    felder: [6],
  },
  {
    id: 'praxissoftware-nutzung-usa',
    gruppe: 'software',
    thema: SOFTWARE,
    titel: 'Wie viele Praxen arbeiten ohne Praxissoftware?',
    kern: 'In den USA arbeiteten 2024 laut Tierärzteverband AVMA 23,5 Prozent der Praxen ohne Praxissoftware.',
    land: 'USA',
    befragte: '524 Praxen, davon 93,9 Prozent unabhängig',
    zeitraum: '2024',
    werte: [
      { name: 'mit Praxissoftware', wert: 76.5 },
      { name: 'ohne Praxissoftware', wert: 23.5 },
    ],
    hinweis:
      'Der Artikel nennt den Anteil ohne Praxissoftware, der Rest ist daraus berechnet. Praxen großer Ketten sind schwach vertreten.',
    quelle: AVMA_DVM360,
    felder: [],
  },
  {
    id: 'downloads-tierhalter-apps',
    gruppe: 'apps',
    titel: 'Welche Apps aus dieser Übersicht laden Tierhalter am häufigsten?',
    kern:
      'DogPack hat bei Google Play mindestens 1 Million Downloads, DOGORAMA mindestens 500.000. Agria, felmo, ' +
      'FirstVet, Petleo, PetsApp und petsXL liegen bei mindestens 100.000 (Dezember 2026).',
    land: 'weltweit',
    befragte: 'Downloadstufen im Google Play Store, 11 Apps von Anbietern dieser Übersicht ab 10.000 Downloads',
    zeitraum: '29.12.2026',
    einheit: 'mindestens',
    werte: [
      { name: 'DogPack', wert: 1000000 },
      { name: 'DOGORAMA', wert: 500000 },
      { name: 'Agria', wert: 100000 },
      { name: 'felmo', wert: 100000 },
      { name: 'FirstVet', wert: 100000 },
      { name: 'Petleo', wert: 100000 },
      { name: 'PetsApp', wert: 100000 },
      { name: 'petsXL', wert: 100000 },
      { name: 'AnimalChat', wert: 10000 },
      { name: 'MeinTASSO', wert: 10000 },
      { name: 'Pfotendoctor', wert: 10000 },
    ],
    hinweis:
      'Google nennt nur Stufen, der wahre Wert liegt zwischen der genannten und der nächsten Stufe. Gleiche Stufen stehen ' +
      'alphabetisch. Downloads aus Apples App Store fehlen, und die Zahl sagt nichts über aktive Nutzer. Der Herausgeber ist an Petleo beteiligt.',
    quelle: { titel: 'Google Play, Seiten der einzelnen Apps', url: 'https://play.google.com/store/apps', geprueft: '2026-12-29' },
    felder: [1, 9],
  },
  {
    id: 'register-schweiz',
    gruppe: 'register',
    thema: REGISTER,
    titel: 'Wie viele Hunde und Katzen sind in der Schweiz registriert?',
    kern:
      'In der Schweiz waren Ende September 2026 laut Identitas 817.712 Katzen und 548.304 Hunde registriert. ' +
      'Im Januar 2016 waren es 274.360 Katzen und 485.482 Hunde.',
    land: 'Schweiz',
    befragte: 'alle registrierten lebenden Tiere mit Halteradresse in der Schweiz',
    zeitraum: 'Januar 2016 bis September 2026, monatlich',
    einheit: 'tiere',
    linie: {
      beginn: REIHE_BEGINN,
      reihen: [
        { name: 'Katzen', farbe: '#b4470b', werte: KATZEN_CH },
        { name: 'Hunde', farbe: '#176595', werte: HUNDE_CH },
      ],
    },
    werte: [
      ...jeDezember(KATZEN_CH).map((w) => ({ ...w, name: `Katzen, ${w.name}` })),
      { name: 'Katzen, September 2026', wert: KATZEN_CH[KATZEN_CH.length - 1] },
      ...jeDezember(HUNDE_CH).map((w) => ({ ...w, name: `Hunde, ${w.name}` })),
      { name: 'Hunde, September 2026', wert: HUNDE_CH[HUNDE_CH.length - 1] },
    ],
    hinweis:
      'Hunde müssen in der Schweiz registriert werden, Katzen freiwillig. Die Kurve der Katzen zeigt deshalb vor allem, ' +
      'dass mehr Halter ihr Tier eintragen, und nicht, wie viele Katzen es gibt.',
    quelle: { titel: 'Identitas AG: Tierstatistik, Auswertung vom 19.10.2026', url: 'https://www.identitas.ch/tierstatistik', geprueft: '2026-12-29' },
    felder: [12],
  },
  {
    id: 'register-oesterreich',
    gruppe: 'register',
    thema: REGISTER,
    titel: 'Wie viele Hunde sind in Österreich registriert?',
    kern:
      'In der österreichischen Heimtierdatenbank standen 2024 laut Tierschutzbericht 730.861 Hunde, 2020 waren es 547.652.',
    land: 'Österreich',
    befragte: 'alle Hunde in der amtlichen Heimtierdatenbank',
    zeitraum: '2020 bis 2024',
    einheit: 'tiere',
    werte: [
      { name: '2020', wert: 547652 },
      { name: '2021', wert: 597052 },
      { name: '2022', wert: 643082 },
      { name: '2023', wert: 686677 },
      { name: '2024', wert: 730861 },
    ],
    hinweis:
      'Der Zuwachs besteht laut Ministerium wahrscheinlich nicht nur aus neuen Hunden. Dazu kommen Nachmeldungen und verstorbene ' +
      'Hunde, die nicht abgemeldet wurden. Zugleich fehlt nach Schätzungen eine sechsstellige Zahl nicht registrierter Hunde.',
    quelle: { titel: 'Bundesministerium für Arbeit, Soziales, Gesundheit, Pflege und Konsumentenschutz: Tierschutzbericht 2025, Tabelle 1', url: 'https://www.parlament.gv.at/dokument/XXVIII/III/215/imfname_1707348.pdf', geprueft: '2026-12-29' },
    felder: [12],
  },
  {
    id: 'register-tasso',
    gruppe: 'register',
    thema: REGISTER,
    titel: 'Wie viele Tiere sind bei TASSO registriert?',
    kern: 'Bei TASSO sind nach eigenen Angaben rund 11,5 Millionen Tiere registriert (2025), 2021 waren es 10 Millionen.',
    land: 'vor allem Deutschland',
    befragte: 'Eigenangabe des Vereins',
    zeitraum: '2021 und 2025',
    einheit: 'tiere',
    werte: [
      { name: '2021', wert: 10000000 },
      { name: '2025', wert: 11500000 },
    ],
    hinweis:
      'Gerundete Angaben aus einer Broschüre. TASSO nimmt auch Tiere aus Österreich und der Schweiz auf. In Deutschland gibt es ' +
      'keine bundesweite Registrierungspflicht und mehrere Register, eine Gesamtzahl fehlt deshalb.',
    quelle: { titel: 'TASSO e.V.: Broschüre „TASSO in Zahlen“, Oktober 2025', url: 'https://www.tasso.net/getattachment/0832285f-2c9b-48bd-a045-8138d5eeb541/attachment.aspx', geprueft: '2026-12-29' },
    felder: [12],
  },
];

/** Themenseiten: ein Thema aus den Statistiken, ausführlich und mit eigenem Video. */
export interface Themenseite {
  slug: string;
  kategorie: number;
  kurzTitel: string;
  h1: string;
  titleTag: string;
  description: string;
  definition: string;
  lead: string;
  statistiken: string[];
  abschnitte: { h2: string; absaetze: string[] }[];
  fragen: { frage: string; antwort: string }[];
  video: Video;
}

export interface Video {
  datei: string;
  poster: string;
  titel: string;
  beschreibung: string;
  veroeffentlicht: string;
  sekunden: number;
  /** Fassung 4:5 für soziale Netzwerke. */
  hochformat?: string;
}

export const THEMEN: Themenseite[] = [
  {
    slug: SOFTWARE,
    kategorie: 6,
    kurzTitel: 'Praxissoftware in Zahlen',
    h1: 'Welche Praxissoftware nutzen Tierarztpraxen?',
    titleTag: 'Marktanteile: Praxissoftware für Tierärzte in Zahlen',
    description:
      'Marktanteile von Avimark, Cornerstone, ezyVet und anderen in Nordamerika, Cloud gegen Server und was für Deutschland, Österreich und die Schweiz fehlt.',
    definition:
      'In Nordamerika nutzen 25,4 Prozent der Tierarztpraxen Avimark, 19,5 Prozent Cornerstone und 16,5 Prozent ezyVet (2026). ' +
      'Für Deutschland, Österreich und die Schweiz haben wir keine vergleichbare Umfrage gefunden.',
    lead:
      'Die Zahlen stammen aus einer Befragung von 1.273 Praxen in den USA und Kanada. Auf den deutschsprachigen Markt ' +
      'lassen sie sich nicht übertragen: Die meisten dieser Programme kommen in unserer Marktübersicht nicht vor.',
    statistiken: ['marktanteile-praxissoftware', 'cloud-oder-server', 'praxissoftware-nutzung-usa'],
    abschnitte: [
      {
        h2: 'Zwei Konzerne, sechs Programme',
        absaetze: [
          'Avimark, Pulse und Impromed gehören zu Covetrus, Cornerstone, ezyVet und Neo zu IDEXX. Zusammengezählt kommt IDEXX auf ' +
            '40,0 Prozent der Praxen und Covetrus auf 38,6 Prozent.',
          'ezyVet steht häufiger in großen Praxen: Dort arbeiten im Schnitt 6,0 Tierärzte in Vollzeit, bei Avimark 3,9. ' +
            'Nach Tierärzten gerechnet liegt ezyVet deshalb bei 21,8 Prozent und Avimark bei 23,0 Prozent.',
        ],
      },
      {
        h2: 'Was davon im deutschsprachigen Raum vorkommt',
        absaetze: [
          'Von den Programmen im Diagramm stehen Digitail und Provet Cloud auch in unserer Marktübersicht. Beide sind in Nordamerika ' +
            'mit weniger als 1 Prozent vertreten. IDEXX ist in der Übersicht mit einem anderen Produkt dabei, mit Animana.',
          'Einzelne Hersteller nennen eigene Nutzerzahlen, zählen aber mal Personen und mal Praxen. Marktanteile ergeben sich daraus nicht.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Welche Praxissoftware ist in Deutschland am weitesten verbreitet?',
        antwort:
          'Das ist öffentlich nicht belegt. Wir haben bei einer Suche am 29.12.2026 keine Umfrage gefunden, die Marktanteile für ' +
          'Deutschland, Österreich oder die Schweiz ausweist.',
      },
      {
        frage: 'Läuft neue Praxissoftware nur noch in der Cloud?',
        antwort:
          'Für Nordamerika sagt der Bericht: Jedes Programm, das dort in den vergangenen fünf Jahren auf den Markt kam, läuft in der Cloud.',
      },
    ],
    video: {
      datei: 'videos/praxissoftware-marktanteile.mp4',
      hochformat: 'videos/praxissoftware-marktanteile-4x5.mp4',
      poster: 'videos/praxissoftware-marktanteile.png',
      titel: 'Praxissoftware in Nordamerika: Marktanteile 2026',
      beschreibung:
        'Animierte Balken: Anteile der zehn meistgenutzten Programme, danach Server und Cloud im Vergleich. Ohne Ton.',
      veroeffentlicht: '2026-12-29',
      sekunden: 15,
    },
  },
  {
    slug: REGISTER,
    kategorie: 12,
    kurzTitel: 'Haustierregister in Zahlen',
    h1: 'Wie viele Haustiere sind registriert?',
    titleTag: 'Wie viele Haustiere sind registriert? Zahlen für DACH',
    description:
      'Registrierte Hunde und Katzen in der Schweiz seit 2016, Hunde in Österreich seit 2020 und die Zahlen von TASSO, mit Diagramm, Video und CSV.',
    definition:
      'In der Schweiz waren Ende September 2026 817.712 Katzen und 548.304 Hunde registriert, in Österreich 2024 ' +
      '730.861 Hunde. TASSO nennt nach eigenen Angaben rund 11,5 Millionen Tiere.',
    lead:
      'Ein Register verbindet die Chipnummer eines Tieres mit seinem Halter. Die Zahlen zeigen, wie viele Tiere ' +
      'eingetragen sind. Wie viele Tiere in einem Land leben, lässt sich daraus nicht ablesen.',
    statistiken: ['register-schweiz', 'register-oesterreich', 'register-tasso'],
    abschnitte: [
      {
        h2: 'Was die Schweizer Kurve zeigt',
        absaetze: [
          'Im November 2020 waren in der Schweiz erstmals mehr Katzen als Hunde registriert. Seit Januar 2016 hat sich ' +
            'die Zahl der registrierten Katzen fast verdreifacht, bei den Hunden kamen 13 Prozent dazu.',
          'Bei den Hunden war der Höchststand im Mai 2024 mit 557.162 Tieren erreicht. Im September 2026 waren es ' +
            '8.858 weniger.',
        ],
      },
      {
        h2: 'Warum sich die Länder schlecht vergleichen lassen',
        absaetze: [
          'In der Schweiz ist der Eintrag für Hunde Pflicht und für Katzen freiwillig. In Österreich müssen Hunde und ' +
            'Zuchtkatzen eingetragen werden: Im August 2025 standen dort 753.194 Hunde und 15.538 Katzen in der Datenbank. ' +
            'In Deutschland fehlt eine bundesweite Pflicht, und die Register gehören Vereinen und Verbänden.',
          'Auch das Löschen läuft verschieden. Die Schweizer Zahlen zählen lebende Tiere. In Österreich verschwindet ein ' +
            'nicht abgemeldeter Hund erst 20 beziehungsweise 25 Jahre nach seinem Geburtsjahr automatisch aus der Datenbank.',
        ],
      },
    ],
    fragen: [
      {
        frage: 'Wie viele Tiere vermittelt TASSO im Jahr zurück?',
        antwort: 'TASSO nennt auf seiner Website mehr als 96.500 Tiere pro Jahr (gelesen am 29.12.2026).',
      },
      {
        frage: 'Wie viele Hunde sind in Deutschland registriert?',
        antwort:
          'Eine Gesamtzahl gibt es nicht. Es fehlt eine bundesweite Pflicht, mehrere Register arbeiten nebeneinander, und ' +
          'ein Tier kann in mehreren stehen.',
      },
    ],
    video: {
      datei: 'videos/registrierte-katzen-hunde-schweiz.mp4',
      hochformat: 'videos/registrierte-katzen-hunde-schweiz-4x5.mp4',
      poster: 'videos/registrierte-katzen-hunde-schweiz.png',
      titel: 'Registrierte Katzen und Hunde in der Schweiz, 2016 bis 2026',
      beschreibung:
        'Animiertes Liniendiagramm: Die registrierten Katzen in der Schweiz überholen im November 2020 die registrierten Hunde. Ohne Ton.',
      veroeffentlicht: '2026-12-29',
      sekunden: 16,
    },
  },
];

/** Video zur Seite, erzeugt mit scripts/gen-video.mjs aus denselben Daten. */
export const VIDEO: Video = {
  datei: 'videos/digitale-tierarztpraxis-in-zahlen.mp4',
  poster: 'videos/digitale-tierarztpraxis-in-zahlen.png',
  titel: 'Die digitale Tierarztpraxis in Zahlen',
  beschreibung:
    'Vier Statistiken zu KI und Telemedizin in Tierarztpraxen als animierte Diagramme, mit Quelle im Bild. Ohne Ton.',
  veroeffentlicht: '2026-12-29',
  sekunden: 26,
};
