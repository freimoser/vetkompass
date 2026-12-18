import { ArrowRight, ChevronDown, Mail, PencilLine, Trash2 } from 'lucide-react';
import { anchors, mailtoLink, resolveLink, siteConfig } from '../config/site';
import { AUFNAHME_STANDARD, categories, feldNr } from '../data/categories';

/** Der Weg eines Hinweises – derselbe Ablauf wie auf /methodik.html. */
const SCHRITTE = [
  {
    titel: 'Hinweis schicken',
    text: 'Mit Website des Anbieters und dem Lösungsfeld, in das die Lösung passt.',
  },
  {
    titel: 'Prüfung',
    text: 'Geprüft wird auf der Website des Anbieters. Eingeordnet wird nach dem, was dort beschrieben ist.',
  },
  {
    titel: 'Aufnahme',
    text: 'Im passenden Feld, alphabetisch zwischen den anderen. Kostenfrei und nicht käuflich.',
  },
] as const;

const SUGGEST_BODY = [
  'Anbieter:',
  'Website:',
  'Passende Lösungsfelder:',
  'Länder (DE/AT/CH):',
  'Kurzbeschreibung:',
  '',
].join('\n');

const CORRECTION_BODY = [
  'Anbieter:',
  'Was stimmt nicht?',
  'Korrekte Angabe:',
  '',
].join('\n');

/*
  Rechteinhabern einen niedrigschwelligen Weg zur Entfernung geben. Das
  entschärft Konflikte um Logo- und Markennutzung, bevor sie entstehen.
*/
const REMOVAL_BODY = [
  'Unternehmen:',
  'Ich bin berechtigt, für dieses Unternehmen zu handeln.',
  'Bitte entfernen: Logo / gesamter Eintrag',
  '',
].join('\n');

/** Hinweis-CTA: Der Markt verändert sich schneller als eine statische Grafik. */
export function SubmitProviderSection() {
  // Ohne Kontaktadresse gibt es keine Schaltflächen – kein toter mailto-Link.
  const suggest = mailtoLink('Anbieter vorschlagen', SUGGEST_BODY);
  const correction = mailtoLink('Korrektur melden', CORRECTION_BODY);
  const removal = mailtoLink('Logo entfernen lassen', REMOVAL_BODY);
  const hasContact = Boolean(suggest && correction && removal);

  return (
    <section id={anchors.submit} className="border-t border-brand-100 py-14">
      <div className="map-card bg-brand-50/50 p-6 sm:p-10">
        <h2 className="text-xl font-bold tracking-tight text-ink-900 sm:text-2xl">
          Fehlt ein Anbieter?
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-700">
          Der Markt entwickelt sich schnell. Wenn eine relevante Lösung fehlt oder eine Zuordnung
          nicht mehr aktuell ist, freue ich mich über einen Hinweis.
        </p>

        <h3 className="mt-8 text-base font-semibold text-ink-900">
          So kommt ein Anbieter in die Übersicht
        </h3>
        <ol className="mt-3 grid list-none gap-3 p-0 sm:grid-cols-3">
          {SCHRITTE.map((schritt, i) => (
            <li key={schritt.titel} className="rounded-xl border border-brand-100 bg-white p-4">
              <span className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                <span
                  aria-hidden="true"
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold tabular-nums text-brand-700"
                >
                  {i + 1}
                </span>
                {schritt.titel}
              </span>
              <span className="mt-2 block text-sm leading-relaxed text-ink-700">{schritt.text}</span>
            </li>
          ))}
        </ol>

        {/*
          Kriterien je Feld aus denselben Daten wie der Kasten über der
          gefilterten Karte und die Methodik-Seite. Zugeklappt, damit der
          Abschnitt kurz bleibt; ohne JavaScript bedienbar (details/summary).
        */}
        <details className="group mt-4 rounded-xl border border-brand-100 bg-white">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-ink-900 [&::-webkit-details-marker]:hidden">
            Kriterien je Lösungsfeld
            <ChevronDown
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-brand-700 transition-transform group-open:rotate-180"
            />
          </summary>
          <dl className="space-y-4 border-t border-brand-100 px-4 py-4 text-sm leading-relaxed">
            {categories.map((kategorie) => (
              <div key={kategorie.id}>
                <dt className="font-semibold text-ink-900">
                  <span className="tabular-nums text-brand-700">{feldNr(kategorie.id)}.</span>{' '}
                  {kategorie.title}
                </dt>
                <dd className="mt-1 text-ink-700">{kategorie.aufnahme ?? AUFNAHME_STANDARD}</dd>
              </div>
            ))}
          </dl>
        </details>
        <a
          href={resolveLink('methodik.html')}
          className="mt-4 inline-flex min-h-6 items-center gap-1.5 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
        >
          Alle Regeln und Abgrenzungen
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </a>

        {hasContact ? (
          <div className="no-print mt-7 flex flex-wrap gap-3">
            <a href={suggest as string} className="btn-primary">
              <Mail aria-hidden="true" className="h-4 w-4" />
              Anbieter vorschlagen
            </a>
            <a href={correction as string} className="btn-secondary">
              <PencilLine aria-hidden="true" className="h-4 w-4" />
              Korrektur melden
            </a>
            <a href={removal as string} className="btn-secondary">
              <Trash2 aria-hidden="true" className="h-4 w-4" />
              Logo entfernen lassen
            </a>
          </div>
        ) : null}

        <div className="mt-6 max-w-2xl space-y-2 text-xs leading-relaxed text-ink-500">
          <p>
            Hinweise werden redaktionell geprüft. Eine Aufnahme in die Übersicht ist kostenfrei und
            kann nicht gekauft werden.{' '}
            <a
              href={resolveLink('methodik.html')}
              className="underline underline-offset-2 hover:text-ink-700"
            >
              Mehr zur Methodik
            </a>
          </p>
          {hasContact ? <p>{siteConfig.removalNotice}</p> : null}
        </div>
      </div>
    </section>
  );
}
