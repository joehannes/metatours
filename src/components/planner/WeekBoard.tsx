import React from 'react';
import type { PlanDay } from '../../planner/types';
import { localeText, type LocaleTexts } from '../../lib/localeText';

/**
 * The plan as a fridge calendar — Francia Tours' "week board".
 *
 * The engine plans excursion days. A holiday is more than that: the guest
 * arrives, has paid for a resort, and flies home. So the board puts the
 * transfer on the first and last day and a pool day between two big trips,
 * on purpose and with a joke, because a week that respects the all-inclusive
 * is more believable than one that fills every day. The details below it are
 * unchanged; this is the overview.
 */

type Cell =
  | { kind: 'transfer'; direction: 'in' | 'out' }
  | { kind: 'tour'; day: PlanDay }
  | { kind: 'pool'; joke: number };

const POOL_JOKES: LocaleTexts<string>[] = [
  { en: 'wristband: activated', es: 'pulsera: activada', fr: 'bracelet : activé', de: 'Liege mit Handtuch reserviert' },
  { en: 'you earned it', es: 'te lo ganaste', fr: 'apéro à 11 h, c’est permis', de: 'LSF 50, nachcremen!' },
  { en: 'nap is a valid activity', es: 'la siesta también cuenta', fr: 'la sieste est une activité', de: 'Mittagsschlaf zählt als Programm' },
  { en: 'buffet reconnaissance', es: 'misión: buffet', fr: 'repérage du buffet', de: 'Buffet-Erkundung' },
];

const LABEL = {
  title: { en: 'Your week at a glance', es: 'Tu semana de un vistazo', fr: 'Votre semaine en un coup d’œil', de: 'Deine Woche auf einen Blick' },
  day: { en: 'Day', es: 'Día', fr: 'Jour', de: 'Tag' },
  arrival: { en: 'Arrival · airport → lobby', es: 'Llegada · aeropuerto → lobby', fr: 'Arrivée · aéroport → hôtel', de: 'Ankunft · Flughafen → Lobby' },
  departure: { en: 'Departure · lobby → airport', es: 'Salida · lobby → aeropuerto', fr: 'Départ · hôtel → aéroport', de: 'Abreise · Lobby → Flughafen' },
  arrivalNote: { en: 'ask us for the transfer', es: 'pídenos el traslado', fr: 'demandez-nous le transfert', de: 'Transfer gleich mitbuchen' },
  departureNote: { en: 'on time. really.', es: 'a tiempo. de verdad.', fr: 'à l’heure. si si.', de: 'pünktlich. wirklich.' },
  pool: { en: 'Pool day', es: 'Día de piscina', fr: 'Journée piscine', de: 'Pooltag' },
  transfer: { en: 'Transfer', es: 'Traslado', fr: 'Transfert', de: 'Transfer' },
  trip: { en: 'Island day', es: 'Día de isla', fr: 'Sortie', de: 'Ausflug' },
  resort: { en: 'Resort', es: 'Hotel', fr: 'Hôtel', de: 'Hotel' },
} satisfies Record<string, LocaleTexts<string>>;

const buildCells = (days: PlanDay[]): Cell[] => {
  const trips = days.filter((day) => day.items.length > 0);
  const cells: Cell[] = [{ kind: 'transfer', direction: 'in' }];
  trips.forEach((day, index) => {
    cells.push({ kind: 'tour', day });
    if (index < trips.length - 1) cells.push({ kind: 'pool', joke: index });
  });
  cells.push({ kind: 'transfer', direction: 'out' });
  return cells;
};

export const WeekBoard: React.FC<{ days: PlanDay[]; locale: string }> = ({ days, locale }) => {
  const say = (text: LocaleTexts<string>) => localeText(locale, text);
  const cells = buildCells(days);
  if (cells.length <= 2) return null;

  return (
    <section aria-label={say(LABEL.title)} className="rounded-[1.6rem] bg-paper p-4 text-ink sm:p-6">
      <h3 className="font-display text-xl font-extrabold sm:text-2xl">{say(LABEL.title)}</h3>
      <ol className="week-board mt-4">
        {cells.map((cell, index) => {
          const label = `${say(LABEL.day)} ${index + 1} · ${say(
            cell.kind === 'transfer' ? LABEL.transfer : cell.kind === 'tour' ? LABEL.trip : LABEL.resort
          )}`;
          if (cell.kind === 'transfer') {
            return (
              <li key={index} className="week-day week-day-transfer">
                <span className="week-day-label">{label}</span>
                <span className="week-day-title">{say(cell.direction === 'in' ? LABEL.arrival : LABEL.departure)}</span>
                <span className="week-day-note">{say(cell.direction === 'in' ? LABEL.arrivalNote : LABEL.departureNote)}</span>
              </li>
            );
          }
          if (cell.kind === 'pool') {
            return (
              <li key={index} className="week-day week-day-pool">
                <span className="week-day-label">{label}</span>
                <span className="week-day-title">{say(LABEL.pool)}</span>
                <span className="week-day-note">{say(POOL_JOKES[cell.joke % POOL_JOKES.length])}</span>
              </li>
            );
          }
          return (
            <li key={index} className="week-day week-day-tour">
              <span className="week-day-label">{cell.day.dateLabel || label}</span>
              {cell.day.items.map((item) => (
                <span key={item.entry.slug} className="week-day-title">
                  {item.entry.tour.title}
                </span>
              ))}
            </li>
          );
        })}
      </ol>
    </section>
  );
};
