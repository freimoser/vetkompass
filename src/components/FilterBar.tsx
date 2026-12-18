import { RotateCcw } from 'lucide-react';
import { SearchBar } from './SearchBar';
import { categories, feldNr } from '../data/categories';
import type { CategoryId, MarketFilters } from '../types/market';

interface FilterBarProps {
  filters: MarketFilters;
  onChange: (filters: MarketFilters) => void;
  /** Für die Live-Region: Wie viele Anbieter/Kategorien sind gerade sichtbar? */
  resultSummary: string;
}

const emptyFilters: MarketFilters = { query: '', category: 'all', country: 'all' };

/**
 * Toolbar über der Marktübersicht: Suche und Kategorienfilter.
 *
 * Nur die Kategorie-Chips kleben unter der Kopfleiste. Vorher klebte die ganze
 * Toolbar: Auf dem Smartphone belegten Kopfleiste und Toolbar zusammen 201 px,
 * ein Viertel des Bildschirms (SEO-Audit 25.11.2026). Die Suche wird oben
 * benutzt und darf mitscrollen.
 */
export function FilterBar({ filters, onChange, resultSummary }: FilterBarProps) {
  const hasActiveFilters =
    filters.query !== '' || filters.category !== 'all' || filters.country !== 'all';

  const setCategory = (category: CategoryId | 'all') => onChange({ ...filters, category });

  return (
    <>
      <div className="no-print mx-auto flex max-w-[1560px] flex-wrap items-center gap-3 pt-3">
          <SearchBar
            value={filters.query}
            onChange={(query) => onChange({ ...filters, query })}
          />

          {/*
            Länderfilter ausgeblendet, solange die Länder nur bei wenigen
            Anbietern belegt sind (siehe Kopf von src/data/providers.ts). Ein
            Filter auf geratene Daten zeigt Ergebnisse, die nicht stimmen.
          */}

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={() => onChange(emptyFilters)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm
                         font-medium text-brand-700 hover:bg-brand-50"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              Filter zurücksetzen
            </button>
          ) : null}

          <p aria-live="polite" className="ml-auto text-sm text-ink-500">
            {resultSummary}
          </p>
      </div>

      <div className="no-print sticky top-14 z-30 -mx-4 mt-3 border-b border-brand-100 bg-white/95 px-4 py-2.5 backdrop-blur sm:-mx-6 sm:px-6">

        {/*
          Mobil eine horizontal scrollbare Leiste, ab md umbrechend – so bleibt
          die Sticky-Toolbar auf dem Smartphone flach.
        */}
        <div
          role="group"
          aria-label="Nach Lösungsfeld filtern"
          className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 md:flex-wrap md:overflow-visible
                     md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
                     [mask-image:linear-gradient(to_right,black_88%,transparent)] md:[mask-image:none]"
        >
          <button
            type="button"
            onClick={() => setCategory('all')}
            aria-pressed={filters.category === 'all'}
            className={`chip shrink-0 ${filters.category === 'all' ? 'chip-active' : 'chip-idle'}`}
          >
            Alle
          </button>
          {categories.map((category) => {
            const active = filters.category === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setCategory(category.id)}
                aria-pressed={active}
                className={`chip shrink-0 ${active ? 'chip-active' : 'chip-idle'}`}
              >
                <span aria-hidden="true" className="font-bold opacity-80">
                  {feldNr(category.id)}
                </span>
                {category.shortTitle}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
