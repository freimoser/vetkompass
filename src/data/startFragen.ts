import { siteConfig } from '../config/site';
import { categories, feldNr } from './categories';
import { providers } from './providers';
import { zahlwort } from '../lib/zahlwort';

/**
 * Häufige Fragen der Startseite – sichtbar (FaqSection) und als FAQPage im
 * Schema (scripts/prerender.mjs). Eine Quelle für beides, weil Google nur
 * Fragen gelten lässt, die auch auf der Seite stehen.
 *
 * Die Antworten sagen nichts Neues: Zahlen kommen aus den Daten, die
 * Offenlegung wörtlich aus siteConfig.transparency. Antwortmaschinen zitieren
 * abgeschlossene Absätze; hier stehen die Aussagen der Seite in dieser Form.
 */
export interface Frage {
  frage: string;
  antwort: string;
}

export function startFragen(): Frage[] {
  const { transparency, edition, title } = siteConfig;
  const felder = categories.map((c) => c.title);
  return [
    {
      /*
        Wortlaut der Frage, mit der Antwortmaschinen nach einer solchen
        Übersicht suchen (GEO-Messung 04.11.2026: ChatGPT zitierte bei genau
        dieser Frage andere Seiten). Ersetzt „Was ist …?“ – dieselbe Antwort.
      */
      frage: 'Gibt es eine Marktübersicht digitaler Lösungen für Tierarztpraxen im DACH-Raum?',
      antwort:
        `Ja. „${title}“ (tiermedizin-in-digital.org) ist eine anbieterübergreifende Übersicht ` +
        `digitaler Lösungen für Tierarztpraxen in Deutschland, Österreich und der Schweiz. Sie ` +
        `ordnet ${providers.length} Anbieter in ${zahlwort(categories.length)} Lösungsfelder ein – ` +
        `alphabetisch, ohne Rangfolge und ohne Anspruch auf Vollständigkeit. Stand: ${edition}.`,
    },
    {
      frage: 'Welche Lösungsfelder umfasst die Übersicht?',
      antwort: `${felder.slice(0, -1).join(', ')} sowie ${felder.at(-1)}. Zu jedem Feld gibt es einen eigenen Artikel mit Anbieterliste und Prüffragen.`,
    },
    {
      /*
        Orientierung, keine Aussage über „die meisten Praxen“ – dafür gibt es
        keine Erhebung. Feldnummern wie auf der Karte.
      */
      frage: 'Womit sollte eine Tierarztpraxis bei der Digitalisierung anfangen?',
      antwort:
        'Mit dem Schritt, der im eigenen Praxisalltag am meisten Zeit kostet. Ist es das Telefon, ' +
        `kommen eine Online-Terminvereinbarung (Feld ${feldNr(2)}) oder eine KI-Telefonassistenz (Feld ${feldNr(4)}) in ` +
        `Frage; ist es die Dokumentation, die KI-Dokumentationsassistenten in Feld ${feldNr(4)}. Entscheidend ` +
        `ist die Anbindung an die vorhandene Praxissoftware (Feld ${feldNr(6)}): Vor dem Kauf lohnt die Frage, ` +
        'ob es eine Schnittstelle zur eigenen Software gibt.',
    },
    {
      frage: 'Ist die Marktübersicht unabhängig?',
      antwort: `Nein, und das steht ausdrücklich so da. ${transparency.affiliation} ${transparency.limitation} ${transparency.safeguards}`,
    },
    {
      frage: 'Wie kommt ein Anbieter in die Übersicht?',
      antwort:
        'Über einen Hinweis per E-Mail oder in den Kommentaren zu den LinkedIn-Beiträgen. Jeder ' +
        'Hinweis wird auf der Website des Anbieters geprüft und dort eingeordnet, wo die Funktion ' +
        'beschrieben ist. Die Aufnahme ist kostenfrei; bezahlte Platzierungen gibt es nicht.',
    },
  ];
}
