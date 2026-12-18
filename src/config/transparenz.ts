/**
 * Offenlegung wirtschaftlicher Verbindungen des Herausgebers.
 *
 * Bewusst ehrlich formuliert: Der Herausgeber ist an einem der gelisteten
 * Anbieter beteiligt. Statt Neutralität zu behaupten, benennt die Seite die
 * Einschränkung – das ist belastbarer und für Leserinnen und Leser fairer.
 *
 * Reine Daten ohne `import.meta.env`, damit Startseite (über siteConfig) und
 * Build-Skripte (Methodik-Seite in gen-artikel.mjs) denselben Wortlaut lesen.
 */
export const TRANSPARENZ = {
  heading: 'Zur Transparenz',
  affiliation:
    'Thomas Freimoser arbeitet für die Petleo GmbH und ist als Late Co-Founder an ihr beteiligt. Darüber hinaus ist er in der FleXChange-Medical GmbH aktiv.',
  limitation:
    'Petleo ist in mehreren Lösungsfeldern dieser Übersicht vertreten. Eine im strengen Sinne neutrale Marktübersicht kann sie deshalb nicht sein – das sollte man beim Lesen wissen.',
  safeguards:
    'Was dennoch gilt: Die Sortierung ist in allen Lösungsfeldern rein alphabetisch. Es gibt keine Rangfolge, keine Bewertung und keine bezahlten Platzierungen. Die Aufnahme folgt für alle Anbieter denselben Kriterien und ist kostenfrei.',
} as const;
