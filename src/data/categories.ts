import type { Category, CategoryId, Phase } from '../types/market';

/**
 * Die Kategorien der Marktübersicht.
 *
 * Seit 18.12.2026 ordnet `phase` jedes Feld einem Schritt des Tierarztbesuchs
 * zu (Vorbild: Michael Schobers Digitale Praxis Solution Map, Patient Journey).
 * Vorher gab es drei Spalten links/Mitte/rechts, die nur nach Platz verteilt
 * waren und sich niemandem erklärten. Die Reihenfolge der Spalten und der
 * Felder darin steht in PHASEN; die Praxissoftware ist das Fundament unter
 * allen Schritten.
 *
 * Angezeigt wird `feldNr(id)` – die Nummer in Leserichtung; `categories`
 * wird danach sortiert. Auf Tablet und Mobile wird alles gestapelt.
 */
/** Gilt für jede Kategorie ohne eigene Aufnahmekriterien. */
export const AUFNAHME_STANDARD =
  'Aufgenommen wird jede Lösung, die zu dieser Beschreibung passt und deren Funktion auf der Website ' +
  'des Anbieters beschrieben ist. Eine Mindestgröße gibt es hier nicht; die Aufnahme ist kostenfrei.';

export const categories: Category[] = [
  {
    id: 1,
    slug: 'digitale-sichtbarkeit',
    title: 'Digitale Sichtbarkeit & Neukundengewinnung',
    shortTitle: 'Sichtbarkeit',
    description:
      'Plattformen und Lösungen, über die Tierarztpraxen digital sichtbar werden und neue Tierhalter erreichen können.',
    // Kriterium seit 26.11.2026: öffentlich nachprüfbar statt Eigenangaben (MAU,
    // Profile). Geprüft 25.11.2026 bei Google Play: DOGORAMA 500.000+, PetLEO 100.000+.
    aufnahme:
      'Hier stehen Plattformen mit eigener Reichweite bei Tierhaltern: Über sie erreicht eine Praxis ' +
      'Menschen, die sie noch nicht kennt, und gewinnt neue Patienten. Mindestgröße: eine App für ' +
      'Tierhalter mit mindestens 100.000 Downloads bei Google Play – eine Zahl, die jeder im Store ' +
      'nachprüfen kann. Lösungen, mit denen eine Praxis über eigene Kanäle sichtbar wird, etwa ' +
      'Terminbuchung, Messenger oder praxiseigene App, stehen in dem Feld, das ihre Funktion beschreibt.',
    phase: 'vor',
    logoColumns: 2,
  },
  {
    id: 2,
    slug: 'online-terminvereinbarung',
    title: 'Online-Terminvereinbarung',
    shortTitle: 'Terminvereinbarung',
    description: 'Lösungen zur digitalen Buchung und Verwaltung von Tierarztterminen.',
    phase: 'vor',
    logoColumns: 2,
  },
  {
    id: 3,
    slug: 'intake-self-checkin',
    title: 'Intake-Fragebögen & Self-Check-in',
    shortTitle: 'Intake',
    description:
      'Digitale Patientenaufnahme, Anamnesebögen, Registrierungsprozesse und Self-Check-in vor oder beim Praxisbesuch.',
    phase: 'beim',
    logoColumns: 2,
  },
  {
    id: 4,
    slug: 'ki-dokumentation',
    title: 'KI-Dokumentations- & Praxisassistenten',
    shortTitle: 'KI-Assistenten',
    description:
      'KI-basierte Lösungen für Dokumentation, Sprachaufzeichnung, Zusammenfassungen, Telefonassistenz und Unterstützung im Praxisalltag.',
    phase: 'beim',
    logoColumns: 2,
  },
  {
    id: 5,
    slug: 'branchen-newsletter',
    title: 'Branchen-Newsletter',
    shortTitle: 'Newsletter',
    description:
      'Digitale Medien, Newsletter und Informationsangebote für die deutschsprachige Veterinärbranche.',
    phase: 'praxis',
    logoColumns: 2,
  },
  {
    id: 6,
    slug: 'praxissoftware-pims',
    title: 'Praxissoftware (PIMS)',
    shortTitle: 'PIMS',
    description:
      'Zentrale Praxismanagementsysteme für Patientenakte, Termine, Abrechnung, Dokumentation und Praxisorganisation.',
    phase: 'fundament',
    logoColumns: 2,
    subgroups: [
      {
        id: 'pims-addons',
        title: 'PIMS – Add-ons für digitale Services',
        description:
          'Zusatzmodule und Schnittstellen, die bestehende Praxissoftware um digitale Services erweitern.',
      },
    ],
  },
  {
    id: 7,
    slug: 'online-videosprechstunde',
    title: 'Online-Videosprechstunde',
    shortTitle: 'Online-Videosprechstunde',
    description:
      'Anbieter, bei denen Tierhalter direkt einen digitalen Tierarzt bzw. eine veterinärmedizinische Online-Beratung erreichen können.',
    phase: 'neben',
    logoColumns: 3,
  },
  {
    id: 8,
    slug: 'praxiseigene-videosprechstunde',
    title: 'Praxiseigene Videosprechstunde',
    shortTitle: 'Praxiseigene Videosprechstunde',
    description:
      'Lösungen, mit denen eine bestehende Tierarztpraxis ihren eigenen Kunden digitale Video- oder Telemedizin-Termine anbieten kann.',
    phase: 'nach',
    logoColumns: 3,
  },
  {
    id: 9,
    slug: 'tierhalter-app',
    title: 'Tierhalter-App / Patientenportal',
    shortTitle: 'Tierhalter-App',
    description:
      'Digitale Schnittstellen zwischen Tierarztpraxis und Tierhalter für Kommunikation, Termine, Dokumente und weitere Services.',
    phase: 'nach',
    logoColumns: 3,
  },
  {
    /*
      Nachgetragen am 27.09.2026. Vorher standen die Verzeichnisse in
      Kategorie 1 – dort passten sie nicht: Kategorie 1 sammelt Lösungen, die
      eine Praxis einsetzt, um sichtbar zu werden. Eine Suchmaschine ist
      dagegen der Ort, an dem gesucht wird. Für die Praxis ist das ein Kanal,
      den sie pflegt, kein Werkzeug, das sie kauft.
    */
    id: 10,
    slug: 'tieraerzte-suchmaschinen',
    title: 'Tierärzte-Suchmaschinen',
    shortTitle: 'Suchmaschinen',
    description:
      'Portale und Verzeichnisse, über die Tierhalter gezielt nach einer Tierarztpraxis oder Tierklinik suchen – kommerziell betrieben oder von Berufsverbänden.',
    // Kriterien seit 18.12.2026, Abgrenzung zu Feld 1 auf Wunsch des Herausgebers.
    aufnahme:
      'Hier stehen Portale, in denen Tierhalter gezielt eine Praxis suchen: nach Ort, Tierart oder ' +
      'Leistung. Aufgenommen wird jedes Verzeichnis mit eigener Suche, das Tierarztpraxen oder ' +
      'Tierkliniken im DACH-Raum listet – kommerziell betrieben oder von einer Kammer oder einem ' +
      'Verband. Eine Mindestgröße gibt es nicht. Plattformen, die darüber hinaus mit großer ' +
      'Tierhalter-App neue Patienten vermitteln, stehen zusätzlich in Feld 1.',
    phase: 'vor',
    logoColumns: 2,
  },
  {
    /*
      Nachgetragen am 14.10.2026 aus den Kommentaren zum Update-Beitrag
      (Hinweis auf PrimVeterinary). Eigene Kategorie, weil Nachschlagen etwas
      anderes ist als Dokumentieren (Kategorie 4) oder Informieren
      (Kategorie 5): eine konkrete Frage am Patienten, meist zu Arzneimitteln.
    */
    id: 11,
    slug: 'klinisches-wissen',
    title: 'Klinisches Wissen & Arzneimittel',
    shortTitle: 'Wissen & Arzneimittel',
    description:
      'Nachschlagewerke, Arzneimittelinformation und Entscheidungshilfen für Tierärztinnen und Tierärzte im Behandlungsalltag.',
    phase: 'beim',
    logoColumns: 3,
  },
  {
    /*
      Nachgetragen am 14.10.2026 aus den Kommentaren zum Update-Beitrag: Der
      Moment des entlaufenen oder gefundenen Tiers kam in keinem Feld vor. Die
      Praxis chippt, meldet und liest aus – deshalb gehören die Register in
      eine Übersicht digitaler Praxislösungen.
    */
    id: 12,
    slug: 'heimtierregister',
    title: 'Heimtierregister & Fundtiere',
    shortTitle: 'Heimtierregister',
    description:
      'Register, in denen gechippte Tiere mit ihrem Halter verknüpft sind – damit ein Fundtier über die Chipnummer nach Hause findet.',
    phase: 'neben',
    logoColumns: 3,
  },
  {
    /*
      Nachgetragen am 25.11.2026 aus den LinkedIn-Kommentaren (Hinweis auf
      LISCA.vet). Eigene Kategorie, weil Kategorie 1 Plattformen mit eigener
      Reichweite sammelt; hier steht Dienstleistung: Menschen, die eine Praxis
      bei Marketing und Strategie beraten oder es für sie umsetzen.
    */
    id: 13,
    slug: 'praxismarketing',
    title: 'Praxismarketing & Beratung',
    shortTitle: 'Praxismarketing',
    description:
      'Agenturen und Beratungen, die Tierarztpraxen bei Marketing, Website, Social Media, Arbeitgebermarke und Praxisentwicklung unterstützen.',
    aufnahme:
      'Aufgenommen werden Agenturen und Beratungen, die auf ihrer eigenen Website ein Angebot ' +
      'ausdrücklich für Tierarztpraxen oder Tierkliniken ausweisen. Allgemeine Agenturen, die ' +
      'Tierarztpraxen nur als eine Branche unter vielen nennen, stehen nicht hier – ebenso wenig ' +
      'Steuer-, Rechts- und Finanzberatung, die nicht Marketing oder Praxisentwicklung betrifft.',
    phase: 'praxis',
    logoColumns: 2,
  },
  {
    /*
      Nachgetragen am 25.11.2026 aus den LinkedIn-Kommentaren (Hinweis auf
      Myvetlearn). Abgrenzung zu Kategorie 5: Dort wird informiert, hier wird
      gelernt – mit Kurs, Nachweis und anerkannten Stunden.
    */
    id: 14,
    slug: 'online-fortbildung',
    title: 'Online-Fortbildung',
    shortTitle: 'Fortbildung',
    description:
      'Plattformen für Webinare, E-Learning und Online-Seminare, über die Tierärztinnen, Tierärzte und TFA sich fortbilden.',
    phase: 'praxis',
    logoColumns: 3,
    
  },
];

/**
 * Die Schritte entlang des Tierarztbesuchs – Spalten der Karte von links nach
 * rechts. Die ersten vier bilden die Prozessleiste; „Praxis & Team“ begleitet
 * den Ablauf, die Praxissoftware trägt ihn.
 *
 * Zuordnung nach dem Moment, in dem die Lösung wirkt: Ein Tierhalter sucht
 * eine Praxis (1, 10) und bucht (2); er kommt an oder wird per Video gesehen
 * (3, 7, 8); das Tier wird behandelt und dokumentiert (4, 11); danach bleiben
 * App und Registereintrag (9, 12).
 */
export const PHASEN: Phase[] = [
  {
    id: 'vor',
    titel: 'Vor dem Besuch',
    beschreibung: 'Tierhalter finden eine Praxis und buchen einen Termin.',
    felder: [1, 10, 2],
  },
  {
    id: 'beim',
    titel: 'Beim Besuch',
    beschreibung: 'Aufnahme, Dokumentation, Nachschlagen.',
    felder: [3, 4, 11],
  },
  {
    // Die praxiseigene Videosprechstunde (8) stand zuerst unter „Ankunft |
    // Telemedizin“. Bei der Praxis, die schon Kunde ist, dient sie meist der
    // Kontrolle nach dem Termin – und die Spalte „Nachsorge“ stand sonst mit
    // einem einzigen Feld fast leer.
    id: 'nach',
    titel: 'Nach dem Besuch',
    beschreibung: 'Kontrolle per Video, App und Portal.',
    felder: [8, 9],
  },
  {
    id: 'praxis',
    titel: 'Praxis & Team',
    beschreibung: 'Begleitet jeden Schritt: informieren, fortbilden, vermarkten.',
    felder: [5, 14, 13],
  },
  {
    // Seit 18.12.2026: Online-Videosprechstunde (7) stand zuerst unter „Ankunft“,
    // ersetzt aber den Besuch statt ihn zu begleiten; Heimtierregister (12)
    // stand unter „Nachsorge“, begleitet aber das ganze Tierleben.
    id: 'neben',
    titel: 'Neben der Praxis',
    beschreibung: 'Angebote, die Tierhalter ohne ihre Praxis nutzen.',
    felder: [7, 12],
  },
  {
    id: 'fundament',
    titel: 'Fundament',
    beschreibung: 'Die Praxissoftware, auf der alle Schritte aufsetzen.',
    felder: [6],
  },
];

/**
 * Angezeigte Nummer eines Lösungsfelds: die Position in Leserichtung der
 * Karte (Spalten von links nach rechts, dann „Neben der Praxis“, zuletzt das
 * Fundament). Die `id` bleibt intern und in Adressen stabil – seit dem Aufbau
 * nach dem Tierarztbesuch (18.12.2026) wären sonst die Nummern auf der Karte
 * gesprungen (1, 10, 2, 3, 8 …).
 */
const REIHENFOLGE: CategoryId[] = PHASEN.flatMap((p) => p.felder);
export function feldNr(id: CategoryId): number {
  return REIHENFOLGE.indexOf(id) + 1;
}
// Filter-Chips, gefilterte Ansicht und Listen laufen in derselben Reihenfolge.
categories.sort((a, b) => feldNr(a.id) - feldNr(b.id));

export const categoriesById = new Map<CategoryId, Category>(
  categories.map((category) => [category.id, category]),
);

export function getCategory(id: CategoryId): Category | undefined {
  return categoriesById.get(id);
}
