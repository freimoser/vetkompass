import { CategoryCard } from './CategoryCard';
import { PHASEN } from '../data/categories';
import { groupsForPhase, type CategoryGroup } from '../lib/market';
import type { ProviderEntry } from '../types/market';

interface MarketMapProps {
  groups: CategoryGroup[];
  onSelect: (entry: ProviderEntry) => void;
  /**
   * Aufbau entlang des Tierarztbesuchs verwenden.
   * Sinnvoll nur, wenn alle Kategorien sichtbar sind – gefiltert wirkt das
   * Raster sonst löchrig, weil einzelne Karten in ihrer Spalte allein stehen.
   */
  spatial: boolean;
}

const ABLAUF = PHASEN.filter((p) => p.id !== 'praxis' && p.id !== 'neben' && p.id !== 'fundament');
const PRAXIS = PHASEN.find((p) => p.id === 'praxis')!;
const NEBEN = PHASEN.find((p) => p.id === 'neben');
const FUNDAMENT = PHASEN.find((p) => p.id === 'fundament')!;
const SPALTEN = [...ABLAUF, PRAXIS];

export function MarketMap({ groups, onSelect, spatial }: MarketMapProps) {
  const renderCard = (group: CategoryGroup, className = '', logoCols?: number) => (
    <CategoryCard
      key={group.category.id}
      group={group}
      onSelect={onSelect}
      className={className}
      logoCols={logoCols}
    />
  );

  if (!spatial) {
    // Gefilterte Ansicht: schlichtes, gleichmäßiges Raster.
    return (
      <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3 xl:gap-5">
        {groups.map((group) => renderCard(group))}
      </div>
    );
  }

  /*
    Ab 1280px: oben die Prozessleiste des Tierarztbesuchs über vier Spalten,
    daneben „Praxis & Team“, das jeden Schritt begleitet. Darunter optional
    „Neben der Praxis“ (nur wenn in PHASEN belegt). Unten die
    Praxissoftware über die volle Breite – das Fundament, auf dem alles
    aufsetzt (Aufbau nach dem Vorbild der Digitale Praxis Solution Map).

    Darunter laufen alle Karten in einer Spalte, in der Reihenfolge des
    Ablaufs. Die Karten existieren nur einmal im DOM: Die Spaltencontainer sind
    unterhalb des Breakpoints `display: contents`.
  */
  return (
    <div>
      <ol
        aria-label="Ablauf eines Tierarztbesuchs"
        className="mb-4 hidden list-none grid-cols-[repeat(5,minmax(0,1fr))] gap-5 p-0 xl:grid"
      >
        {SPALTEN.map((phase, i) => {
          const begleitend = phase.id === 'praxis';
          return (
            <li
              key={phase.id}
              className={`relative flex min-h-14 flex-col justify-center rounded-xl px-4 py-2 ${
                begleitend
                  ? 'border border-dashed border-brand-300 bg-white text-ink-700'
                  : 'bg-brand-600 text-white'
              }`}
            >
              <span className="text-[0.72rem] font-bold uppercase tracking-[0.1em]">
                {begleitend ? phase.titel : `${i + 1} · ${phase.titel}`}
              </span>
              <span
                className={`text-[0.72rem] leading-snug ${begleitend ? 'text-ink-500' : 'text-white/85'}`}
              >
                {phase.beschreibung}
              </span>
              {!begleitend && i < ABLAUF.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute -right-[0.95rem] top-1/2 z-10 -translate-y-1/2 text-lg font-bold text-brand-600"
                >
                  ›
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="grid gap-4 xl:grid-cols-[repeat(5,minmax(0,1fr))] xl:items-start xl:gap-5">
        {SPALTEN.map((phase) => (
          <div key={phase.id} className="contents xl:grid xl:min-w-0 xl:content-start xl:gap-5">
            {groupsForPhase(groups, phase).map((group) => renderCard(group, 'min-w-0 karte-schmal', 2))}
          </div>
        ))}
      </div>

      {NEBEN ? (
        <div className="mt-4 xl:mt-5">
          <p className="mb-2 hidden text-[0.72rem] font-bold uppercase tracking-[0.1em] text-ink-700 xl:block">
            {NEBEN.titel} · {NEBEN.beschreibung}
          </p>
          <div className="grid gap-4 xl:grid-cols-2 xl:gap-5">
            {groupsForPhase(groups, NEBEN).map((group) => renderCard(group, 'min-w-0', 4))}
          </div>
        </div>
      ) : null}

      <div className="mt-4 xl:mt-5">
        <p className="mb-2 hidden text-[0.72rem] font-bold uppercase tracking-[0.1em] text-ink-700 xl:block">
          {FUNDAMENT.titel} · {FUNDAMENT.beschreibung}
        </p>
        {groupsForPhase(groups, FUNDAMENT).map((group) => renderCard(group, '', 8))}
      </div>
    </div>
  );
}
