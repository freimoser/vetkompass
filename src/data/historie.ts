/**
 * Die Entwicklung der Marktübersicht – Grundlage der Seite /entwicklung.html.
 *
 * Belegt, nicht erinnert: Die Anbieter- und Kategorienzahlen der Meilensteine
 * sind am 14.10.2026 aus der Git-Historie von `src/data/providers.ts` und
 * `categories.ts` gezählt worden, je Commit. Der heutige Stand wird nicht hier
 * eingetragen, sondern beim Erzeugen aus den Daten gezählt – sonst veraltet
 * genau die Zahl, auf die es ankommt.
 *
 * LinkedIn-Kennzahlen stehen nur dort, wo sie vorliegen, jeweils mit dem Tag,
 * an dem sie abgelesen wurden. Was fehlt, erscheint nicht – keine Platzhalter.
 */

export interface Fassung {
  /** Veröffentlichungstag, ISO. */
  datum: string;
  titel: string;
  anbieter: number;
  kategorien: number;
  /** Archivbild, Pfad relativ zu /public. Die Vorschau heißt gleich mit -vorschau.webp. */
  bild: string;
  bildBreite: number;
  bildHoehe: number;
  text: string;
  linkedin?: {
    url: string;
    /** Abgelesen am (ISO). */
    stand?: string;
    impressionen?: number;
    reaktionen?: number;
    kommentare?: number;
    reposts?: number;
  };
}

export const FASSUNGEN: Fassung[] = [
  {
    datum: '2026-09-20',
    titel: 'Erste Fassung',
    anbieter: 35,
    kategorien: 9,
    bild: 'archiv/marktuebersicht-2026-09-20.png',
    bildBreite: 1920,
    bildHoehe: 1080,
    text:
      'Von Hand gestaltet, vorgestellt in einem LinkedIn-Beitrag, mit der ausdrücklichen Bitte, ' +
      'fehlende Anbieter zu ergänzen, und mit der Offenlegung, dass der Herausgeber an Petleo ' +
      'beteiligt ist.',
  },
  {
    datum: '2026-10-12',
    titel: 'Update nach dem Feedback',
    anbieter: 52,
    kategorien: 10,
    bild: 'archiv/marktuebersicht-2026-10-12.png',
    bildBreite: 3840,
    bildHoehe: 2518,
    text:
      'Zehn Anbieter aus den Kommentaren zur ersten Fassung, ein neues Lösungsfeld für ' +
      'Tierärzte-Suchmaschinen und erstmals aus den Daten erzeugt statt von Hand gezeichnet.',
    linkedin: {
      url: 'https://lnkd.in/p/gcbxriDV',
      stand: '2026-10-13',
      impressionen: 2875,
      reaktionen: 24,
      kommentare: 14,
      reposts: 1,
    },
  },
];

export interface Meilenstein {
  datum: string;
  /** Anbieter nach diesem Schritt, aus der Git-Historie. */
  anbieter: number;
  kategorien: number;
  titel: string;
  text: string;
}

/**
 * Was sich verändert hat, in der Reihenfolge, in der es passiert ist. Nur
 * Schritte, die man von außen sieht – keine reinen Umbauten im Code.
 */
export const MEILENSTEINE: Meilenstein[] = [
  {
    datum: '2026-09-17',
    anbieter: 35,
    kategorien: 9,
    titel: 'Die Grafik wird zur Website',
    text: 'Aus dem Bild wird eine durchsuchbare Übersicht mit Filter nach Lösungsfeld und einer Detailansicht je Anbieter.',
  },
  {
    datum: '2026-09-20',
    anbieter: 35,
    kategorien: 9,
    titel: 'Erste Fassung auf LinkedIn',
    text: 'Vorstellung mit der Bitte um Ergänzungen.',
  },
  {
    datum: '2026-09-22',
    anbieter: 44,
    kategorien: 9,
    titel: 'Neun Anbieter aus den Kommentaren',
    text: 'Jeder Hinweis wurde auf der Website des Anbieters geprüft und dort eingeordnet, wo die Funktion beschrieben ist. Ein zehnter Hinweis aus diesen Kommentaren, CoVet, folgte am 12.10.',
  },
  {
    datum: '2026-09-23',
    anbieter: 44,
    kategorien: 9,
    titel: 'Ein Artikel je Lösungsfeld',
    text: 'Was das Feld umfasst, woran die Einführung scheitern kann, welche Fragen vor einer Entscheidung zu klären sind.',
  },
  {
    datum: '2026-09-27',
    anbieter: 51,
    kategorien: 10,
    titel: 'Neues Lösungsfeld: Tierärzte-Suchmaschinen',
    text: 'Die Portale, über die Tierhalter eine Praxis finden, getrennt von der Sichtbarkeit, die eine Praxis selbst gestaltet. Dazu zwölf fehlende Logos.',
  },
  {
    datum: '2026-09-27',
    anbieter: 51,
    kategorien: 10,
    titel: 'Das Bild entsteht aus den Daten',
    text: 'Die herunterladbare Karte wird bei jeder Änderung neu erzeugt und trägt ihr Erstellungsdatum. Vorher blieb sie beim Stand von 35 Anbietern stehen.',
  },
  {
    datum: '2026-10-08',
    anbieter: 51,
    kategorien: 10,
    titel: 'Ehrlicher statt vollständiger',
    text: 'Länderangaben, die nur angenommen waren, stehen jetzt als „nicht geprüft“ da. Keine Überschrift verspricht mehr „alle Anbieter“.',
  },
  {
    datum: '2026-10-12',
    anbieter: 52,
    kategorien: 10,
    titel: 'Update auf LinkedIn',
    text: 'CoVet aus den Kommentaren aufgenommen, Petla mit Website und Logo, Stand Oktober 2026.',
  },
  {
    datum: '2026-10-14',
    anbieter: 64,
    kategorien: 12,
    titel: 'Zwei neue Lösungsfelder aus den Kommentaren',
    text:
      'Klinisches Wissen & Arzneimittel sowie Heimtierregister & Fundtiere, angeregt unter dem ' +
      'Update-Beitrag. Dazu Agria, PetsVetCheck, PrimVeterinary und VetStage aus den Hinweisen, ' +
      'jeweils auf der eigenen Website geprüft. Zwei Vorschläge passten nicht: eine Lösung für ' +
      'Humanmedizin und eine reine Tierhalter-App.',
  },
  {
    datum: '2026-10-26',
    anbieter: 73,
    kategorien: 12,
    titel: 'Neun Anbieter, darunter KI-Telefonassistenz',
    text:
      'Vier Anbieter, die Anrufe in der Praxis per KI annehmen, im Feld KI-Dokumentation. Gefunden über eine ' +
      'Stichprobe in ChatGPT, die zeigte, welche Anbieter Antwortmaschinen nennen und hier fehlten. ' +
      'Jeder ist auf der eigenen Website geprüft. Dazu die Praxissoftware Lupa, die einer der ' +
      'neuen Anbieter als Schnittstelle nennt, sowie Petflare, VET4.0, Pfotendoctor und go4vet ' +
      'aus dem Abgleich mit anderen Übersichten.',
  },
  {
    datum: '2026-11-04',
    anbieter: 74,
    kategorien: 12,
    titel: 'Stand November 2026',
    text:
      'Praxissoftware VetSet aufgenommen, gefunden in einer weiteren Übersicht und auf der ' +
      'eigenen Website geprüft. Eine zweite Stichprobe in ChatGPT nannte ein Register „ÖHUND“, ' +
      'das sich nirgends belegen ließ. Es wurde nicht aufgenommen.',
  },
  {
    datum: '2026-11-05',
    anbieter: 74,
    kategorien: 12,
    titel: 'Erster Ratgeber: die GOT in der Praxissoftware',
    text:
      'Was die Gebührenordnung für Tierärzte für die Rechnung vorschreibt, belegt aus dem ' +
      'Verordnungstext. Dazu ein Vergleich der Haustierregister je Land und eine Übersicht, ' +
      'welcher KI-Assistent welche Aufgabe nennt.',
  },
  {
    datum: '2026-11-25',
    anbieter: 90,
    kategorien: 14,
    titel: 'Alle Kommentar-Hinweise eingearbeitet, zwei neue Lösungsfelder',
    text:
      'Die offenen Hinweise aus den LinkedIn-Kommentaren nachgeprüft: VetNative und Petcario ' +
      'aufgenommen, AnimalChat zusätzlich bei den KI-Assistenten, VetDream beim Self-Check-in. ' +
      'Neu sind die Felder Praxismarketing & Beratung (mit LISCA.vet) und Online-Fortbildung ' +
      '(mit Myvetlearn). Dazu für 70 Anbieter ein belegtes Merkmal und für 38 die geprüften Märkte.',
  },
  {
    datum: '2026-11-28',
    anbieter: 91,
    kategorien: 14,
    titel: 'Zweiter Ratgeber, Sichtbarkeit erweitert',
    text:
      'Ratgeber zum Wechsel der Praxissoftware: welche Daten mitmüssen und was AO, GoBD, ' +
      'TÄHAV und DSGVO dazu sagen. DogPack und petsXL im Feld Sichtbarkeit, das jetzt eine öffentlich ' +
      'nachprüfbare Mindestgröße hat. Für fast alle Anbieter ein belegtes Merkmal.',
  },
  {
    datum: '2026-12-18',
    anbieter: 90,
    kategorien: 14,
    titel: 'Aufbau nach dem Tierarztbesuch, klickbares PDF',
    text:
      'Die Karte ordnet die Felder jetzt nach den Schritten eines Tierarztbesuchs: vor dem ' +
      'Besuch, Ankunft und Telemedizin, Behandlung, Nachsorge. Dazu kommen Praxis & Team und die ' +
      'Praxissoftware als Fundament. Die Feldnummern folgen jetzt der ' +
      'Leserichtung. Neu als klickbares PDF, in dem jedes Logo zur Website des ' +
      'Anbieters führt, und mit einer Seite zur Methodik. Petleo steht zusätzlich bei den ' +
      'Tierärzte-Suchmaschinen. DogPack und petsXL stehen nicht mehr im Feld Sichtbarkeit.',
  },
  {
    datum: '2026-12-28',
    anbieter: 91,
    kategorien: 14,
    titel: 'DogPack und petsXL wieder im Feld Sichtbarkeit',
    text:
      'Beide erfüllen das veröffentlichte Kriterium für das Feld (mindestens 100.000 Downloads ' +
      'bei Google Play, erneut geprüft am 28.12.2026) und sind deshalb wieder aufgeführt.',
  },
  {
    datum: '2026-12-29',
    anbieter: 91,
    kategorien: 14,
    titel: 'Neue Seite mit Statistiken',
    text:
      'Zahlen zu KI, Telemedizin und digitalen Kontaktwegen in Tierarztpraxen, je Zahl mit Land, ' +
      'Befragten und Quelle. Dazu ein Video und alle Werte als CSV. Eigene Seite zu Haustierregistern ' +
      'mit Monatswerten aus der Schweiz seit 2016, eine zu Marktanteilen von Praxissoftware, eine zu KI ' +
      'im Ländervergleich und eine zu Tierarztterminen am Telefon und online. Neu ist auch eine eigene Auszählung: ' +
      'Was 2.488 Tierarztpraxen in Deutschland, Österreich und der Schweiz auf ihrer Website anbieten.',
  },
  {
    datum: '2026-12-29',
    anbieter: 92,
    kategorien: 14,
    titel: 'Diana Software aufgenommen, VET7.well in drei weiteren Feldern',
    text:
      'Beide fielen bei der Auszählung der Praxis-Websites auf. Diana Software aus Zürich steht neu bei Praxissoftware, ' +
      'Online-Terminvereinbarung und Intake. VET7.well steht jetzt auch bei Online-Terminvereinbarung, Intake und ' +
      'KI-Assistenten. Dazu kommen Statistiken zur Technik von Praxis-Websites und zur KI-Forschung in der Tiermedizin.',
  },
  {
    datum: '2026-12-31',
    anbieter: 92,
    kategorien: 14,
    titel: 'Praxissoftware mit Kosten und Märkten, Statistiken neu geordnet',
    text:
      'Die Tabelle der Praxissoftware zeigt jetzt, wer Preise auf seiner Website nennt, und für mehr Anbieter Betriebsart ' +
      'und Märkte. Das Kriterium für das Feld Sichtbarkeit erklärt beide Bedingungen. Die Statistikseite ist ein ' +
      'Verzeichnis mit einer Kernzahl je Thema.',
  },
];

/**
 * Beteiligung: wie viele Menschen sich mit Hinweisen eingebracht haben.
 * Gezählt sind verschiedene Personen und Unternehmensseiten, die unter den
 * Beiträgen kommentiert haben – ohne den Herausgeber. Namen stehen bewusst
 * nicht auf der Website: Ein Kommentar auf LinkedIn ist keine Einwilligung,
 * auf einer anderen Seite genannt zu werden.
 */
export const BETEILIGUNG = [
  { beitrag: 'Erste Fassung', datum: '2026-09-20', personen: 9, mitAnbieterhinweis: 7 },
  { beitrag: 'Update', datum: '2026-10-12', personen: 9, mitAnbieterhinweis: 6, stand: '2026-10-13' },
];

/**
 * Anbieter, die über Hinweise aus den Kommentaren in die Übersicht kamen –
 * je Beitrag. Die Seite zählt diese Listen, statt Zahlen von Hand zu führen;
 * eine ID, die es in den Daten nicht gibt, bricht den Build ab.
 */
export const AUS_HINWEISEN: Record<string, string[]> = {
  'Erste Fassung': [
    'animalchat',
    'covet',
    'debevet',
    'evovell',
    'katzenmedizin',
    'petla',
    'tierarzt-online',
    'vet7well',
    'vetat-work',
    'vetnio',
  ],
  Update: ['agria', 'lisca', 'myvetlearn', 'petcario', 'petsvetcheck', 'primveterinary', 'vetnative', 'vetstage'],
};
