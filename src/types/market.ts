/**
 * Typen der Marktübersicht "Die digitale Tierarztpraxis".
 *
 * Grundregel: Die UI kennt keine einzelnen Anbieter. Alles, was auf der Seite
 * erscheint, kommt aus `src/data/providers.ts` und `src/data/categories.ts`.
 */

/** DACH-Markt. Die Übersicht bildet bewusst nur diese drei Länder ab. */
export type Country = 'DE' | 'AT' | 'CH';

/** Kategorie-Nummern wie in der Original-Grafik (1–9). */
export type CategoryId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14;

/**
 * Untergruppe innerhalb einer Kategorie – z. B. "PIMS – Add-ons für digitale
 * Services" innerhalb der Kategorie Praxissoftware.
 */
export interface Subgroup {
  id: string;
  title: string;
  description?: string;
}

/** Schritte entlang des Tierarztbesuchs, dazu „Praxis & Team“ und das Fundament. */
/** 'neben': optionale Reihe „Neben der Praxis“ über dem Fundament – derzeit nicht belegt (18.12.2026). */
export type PhaseId = 'vor' | 'ankunft' | 'behandlung' | 'nachsorge' | 'praxis' | 'neben' | 'fundament';

export interface Phase {
  id: PhaseId;
  /** Kurzer Name für die Prozessleiste, z. B. „Vor dem Besuch“. */
  titel: string;
  /** Was in diesem Schritt passiert – ein Satz. */
  beschreibung: string;
  /** Feld-IDs in Darstellungsreihenfolge. */
  felder: CategoryId[];
}

export interface Category {
  id: CategoryId;
  /** Anker-/Filter-Slug, z. B. "praxissoftware-pims". */
  slug: string;
  /** Vollständiger Titel, wie in der Grafik. */
  title: string;
  /** Kurzform für Filter-Chips. */
  shortTitle: string;
  /** Erklärt neutral, was die Kategorie umfasst. */
  description: string;
  /**
   * Aufnahmekriterien, wenn die Kategorie über die Beschreibung hinaus
   * Bedingungen hat (z. B. Mindestgrößen). Erscheint in der gefilterten
   * Ansicht und im Kategorie-Artikel. Ohne Angabe gilt AUFNAHME_STANDARD.
   */
  aufnahme?: string;
  /**
   * Schritt im Ablauf eines Tierarztbesuchs (Spalte in Karte und Grafik).
   * Reihenfolge innerhalb eines Schritts: Reihenfolge in `PHASEN[].felder`.
   */
  phase: PhaseId;
  /** Anzahl Logo-Spalten im Desktop-Raster dieser Kategorie. */
  logoColumns: number;
  /** Optionale Untergruppen, z. B. Add-ons. */
  subgroups?: Subgroup[];
}

/**
 * Optionale, kategoriespezifische Darstellung eines Anbieters.
 *
 * Hintergrund: Einige Anbieter treten je Kategorie unter einer eigenen
 * Produktmarke auf (z. B. eine eigene KI- oder Newsletter-Marke). Statt dafür
 * mehrere unabhängige Anbieter-Datensätze anzulegen, bleibt es ein Datensatz
 * mit einer abweichenden Beschriftung/Logo-Datei je Kategorie.
 */
export interface ProviderVariant {
  /** Abweichender Anzeigename in dieser Kategorie. */
  label?: string;
  /** Abweichende Logodatei in dieser Kategorie (Pfad relativ zu /public). */
  logo?: string;
  /**
   * Abweichende Kurzbeschreibung in dieser Kategorie. Für Anbieter, die in
   * vielen Kategorien stehen: Sonst trägt jeder Kategorie-Artikel denselben
   * Satz, und die Artikel ähneln sich mehr, als ihr Inhalt es tut.
   */
  description?: string;
}

export interface Provider {
  /** Stabile, kebab-case ID. Wird für Logo-Dateinamen und Deep-Links genutzt. */
  id: string;
  /** Anzeigename in der Schreibweise des Anbieters. */
  name: string;
  /**
   * Pfad zur Logodatei relativ zu /public, z. B. "logos/vetstoria.svg".
   * Fehlt das Logo, rendert `ProviderLogo` automatisch eine neutrale
   * Text-Wortmarke – das Layout bleibt in beiden Fällen identisch.
   */
  logo?: string;
  /** Offizielle Website inkl. Protokoll. Fehlt sie, wird kein Link angezeigt. */
  website?: string;
  /** Länder im DACH-Raum, in denen die Lösung angeboten wird. */
  countries: Country[];
  /** Eine oder mehrere Kategorien. Mehrfachnennungen sind ausdrücklich erwünscht. */
  categories: CategoryId[];
  /** Zugehörigkeit zu Untergruppen (IDs aus `Category.subgroups`). */
  subgroups?: string[];
  /** Neutrale Kurzbeschreibung – keine Wertung, kein Marketing. */
  description: string;
  /**
   * Ein belegter, unterscheidender Fakt für Praxen (z. B. Cloud oder lokal,
   * Tierarten, Schnittstellen, Hosting). Nur was auf der Seite des Anbieters
   * steht; keine Preise (redaktionelle Regel). Quelle in `merkmalQuelle`.
   */
  merkmal?: string;
  /** URL der Anbieterseite, die das Merkmal belegt, mit Prüfdatum. */
  merkmalQuelle?: string;
  /** Betriebsart laut Anbieterseite, wo Beschreibung und Merkmal sie nicht nennen. */
  betriebsart?: 'Cloud' | 'lokal installiert' | 'Cloud oder lokal';
  /** Nennt die Anbieterseite Preise für das Produkt? Beträge stehen bewusst nicht im Datensatz. */
  preiseOnline?: boolean;
  /** Freie Schlagworte, werden auch von der Suche berücksichtigt. */
  tags?: string[];
  /** Kategoriespezifische Abweichungen von Name/Logo. */
  variants?: Partial<Record<CategoryId, ProviderVariant>>;
  /**
   * Offenlegungshinweis, falls zwischen Herausgeber und Anbieter eine
   * wirtschaftliche Verbindung besteht. Wird in der Detailansicht angezeigt.
   *
   * Bewusst als Freitext im Datensatz: Die UI kennt dadurch keinen Anbieter
   * namentlich, und jede Verbindung kann exakt so benannt werden, wie sie ist.
   */
  disclosureNote?: string;
  /**
   * Tag der Aufnahme (ISO), nur wo er belegt ist – aus der Versionsgeschichte.
   * Speist „Neu in der Übersicht“ auf der Startseite. Ältere Einträge haben
   * kein Datum: Ein geschätztes wäre eine Angabe, die nicht stimmt.
   */
  aufgenommen?: string;
}

/** Aktiver Zustand der Toolbar über der Marktübersicht. */
export interface MarketFilters {
  query: string;
  category: CategoryId | 'all';
  country: Country | 'all';
}

/** Ein Anbieter-Eintrag, so wie er in genau einer Kategorie dargestellt wird. */
export interface ProviderEntry {
  provider: Provider;
  categoryId: CategoryId;
  /** Anzeigename inkl. kategoriespezifischer Variante. */
  label: string;
  /** Logopfad inkl. kategoriespezifischer Variante. */
  logo?: string;
}
