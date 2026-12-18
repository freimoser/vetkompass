import { useState, type MouseEvent } from 'react';
import { Download, FileText, Stethoscope } from 'lucide-react';
import { anchors, asset, resolveLink, siteConfig } from '../config/site';
import { providers } from '../data/providers';
import { categories } from '../data/categories';
import { zahlwort } from '../lib/zahlwort';
import { bildMitStempel, dateinameMitDatum } from '../lib/bildstempel';
import { BILDFORMATE, PDF_DATEI } from '../config/bildstempel';

/**
 * Kopfbereich der Seite. Bewusst kein Marketing-Hero – die Marktübersicht
 * selbst soll im Mittelpunkt stehen.
 */
/** Löst einen Download aus, ohne die Seite zu verlassen. */
function speichere(href: string, dateiname: string) {
  const link = document.createElement('a');
  link.href = href;
  link.download = dateiname;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/*
  Sichtbares Änderungsdatum der Startseite. scripts/seitenstand.mjs setzt es
  beim Bauen aus dem Seitenregister ein, nur bei inhaltlicher Änderung neu.
  Beim Vorrendern gibt es kein document: Das Element bleibt leer und wird
  danach befüllt. Im Browser liest das Modul den vorgerenderten Wert vor der
  Hydration – so rendert React denselben Text wie der Server. Ohne
  vorgerendertes Datum (Entwicklungsserver) entfällt die Angabe.
*/
const GEAENDERT: string | null =
  typeof document === 'undefined'
    ? ''
    : (document.querySelector('time[data-geaendert]')?.getAttribute('datetime') ?? null);

export function Header() {
  const [erstelltGerade, setErstelltGerade] = useState<string | null>(null);

  /*
    Beim Herunterladen kommt ein Zeitstempel ins Bild. Ohne Canvas-Unterstützung
    oder bei einem Fehler gibt es das Bild ohne Stempel – der Download klappt
    in jedem Fall.
  */
  const herunterladen = async (
    event: MouseEvent<HTMLAnchorElement>,
    format: (typeof BILDFORMATE)[number],
  ) => {
    if (typeof createImageBitmap !== 'function' || erstelltGerade) return;
    event.preventDefault();
    setErstelltGerade(format.id);
    const jetzt = new Date();
    const url = asset(format.datei);
    const name = format.datei.split('/').pop()!;
    try {
      const blob = await bildMitStempel(url, jetzt, format.stempel);
      const objekt = URL.createObjectURL(blob);
      speichere(objekt, dateinameMitDatum(name, jetzt));
      setTimeout(() => URL.revokeObjectURL(objekt), 10_000);
    } catch {
      speichere(url, name);
    } finally {
      setErstelltGerade(null);
    }
  };

  return (
    <header className="pb-8 pt-10 sm:pt-14">
      <div className="flex items-start gap-3 sm:gap-4">
        <Stethoscope
          aria-hidden="true"
          className="mt-1 h-8 w-8 shrink-0 text-brand-500 sm:h-10 sm:w-10"
          strokeWidth={1.75}
        />
        <div className="min-w-0">
          <h1 className="text-2xl font-bold leading-tight tracking-tight text-ink-900 sm:text-4xl lg:text-[2.75rem]">
            {siteConfig.title}
          </h1>
          <p className="mt-3 text-base text-ink-700 sm:text-lg">{siteConfig.subtitle}</p>
        </div>
      </div>

      {/* Byline: Die Übersicht wird von einer Person herausgegeben, nicht von einem Anbieter. */}
      <p className="mt-5 text-sm text-ink-700">
        Herausgegeben von{' '}
        <a href={resolveLink('ueber.html')} className="font-semibold text-ink-900 underline-offset-2 hover:underline">
          {siteConfig.publisher.name}
        </a>
        <span className="text-ink-500"> · {siteConfig.publisher.role}</span>
      </p>

      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-500">{siteConfig.intro(providers.length, zahlwort(categories.length))}</p>

      {/*
        Drei Teile, die je für sich nicht umbrechen dürfen. Als ein Flex-Block
        zerfiel die Zeile auf dem Handy in drei schmale Spalten („Stand: /
        Oktober / 2026“ untereinander) – jetzt bricht sie zwischen den Teilen.
      */}
      <p className="mt-4 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-800 sm:rounded-full">
        <span className="whitespace-nowrap">Stand: {siteConfig.edition}</span>
        {GEAENDERT !== null ? (
          <span className="whitespace-nowrap">
            · aktualisiert am{' '}
            <time data-geaendert dateTime={GEAENDERT || undefined}>
              {GEAENDERT.split('-').reverse().join('.')}
            </time>
          </span>
        ) : null}
        <span className="whitespace-nowrap">
          <span aria-hidden="true">· </span>
          <a href={resolveLink('entwicklung.html')} className="underline underline-offset-2 hover:text-brand-900">
            Entwicklung & alle Fassungen
          </a>
        </span>
      </p>

      <div className="no-print mt-7 flex flex-wrap items-center gap-3">
        <a href={`#${anchors.marketMap}`} className="btn-primary">
          Marktübersicht entdecken
        </a>
        <a href={`#${anchors.submit}`} className="btn-secondary">
          Anbieter ergänzen
        </a>
        <div
          role="group"
          aria-label="Marktübersicht herunterladen, als Bild oder klickbares PDF"
          className="flex flex-wrap items-center gap-2 text-sm text-ink-700"
        >
          <span className="inline-flex items-center gap-2 font-medium">
            <Download aria-hidden="true" className="h-4 w-4" />
            {erstelltGerade ? 'Bild wird erstellt …' : 'Herunterladen:'}
          </span>
          {BILDFORMATE.map((f) => (
            <a
              key={f.id}
              href={asset(f.datei)}
              download={f.datei.split('/').pop()}
              title={f.titel}
              onClick={(e) => herunterladen(e, f)}
              aria-busy={erstelltGerade === f.id}
              className="rounded-full border border-brand-200 px-3 py-1.5 font-medium text-brand-800
                         hover:border-brand-400 hover:bg-brand-50"
            >
              {f.label}
            </a>
          ))}
          {/* Klickbare Fassung: jedes Logo führt zur Website des Anbieters (scripts/gen-pdf.mjs). */}
          <a
            href={asset(PDF_DATEI)}
            download={PDF_DATEI.split('/').pop()}
            title="Klickbares PDF – ein Klick auf ein Logo öffnet die Website des Anbieters"
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-600 bg-brand-600 px-3 py-1.5 font-medium text-white
                       hover:bg-brand-700"
          >
            <FileText aria-hidden="true" className="h-4 w-4" />
            Klickbares PDF
          </a>
        </div>
      </div>
    </header>
  );
}
