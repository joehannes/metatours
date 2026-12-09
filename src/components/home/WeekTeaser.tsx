import React from 'react';
import { Link } from 'react-router-dom';
import { HiArrowRight } from 'react-icons/hi';
import { useI18n, type Locale } from '../../contexts/I18nContext';
import { playClickFx } from '../../lib/soundEngine';

type L = Record<Locale, string>;
const t = (locale: Locale, text: L) => text[locale] ?? text.en;

type Kind = 'transfer' | 'tour' | 'pool';

/**
 * "Build my week", shown rather than explained: a sample fridge calendar of
 * a seven-night stay. Three island days, pool days on purpose between them,
 * the transfers on the first and last day. The planner builds the real one.
 */
const DAYS: Array<{ kind: Kind; title: L; note: L }> = [
  {
    kind: 'transfer',
    title: { en: 'Arrival · airport → lobby', es: 'Llegada · aeropuerto → lobby', fr: 'Arrivée · aéroport → hôtel', de: 'Ankunft · Flughafen → Lobby' },
    note: { en: 'driver holds a sign with your name', es: 'el chofer con tu nombre en un cartel', fr: 'le chauffeur avec votre nom sur une pancarte', de: 'Fahrer mit Namensschild' },
  },
  {
    kind: 'pool',
    title: { en: 'Pool day', es: 'Día de piscina', fr: 'Journée piscine', de: 'Pooltag' },
    note: { en: 'wristband: activated', es: 'pulsera: activada', fr: 'bracelet : activé', de: 'Liege reserviert (mit Handtuch)' },
  },
  {
    kind: 'tour',
    title: { en: 'Saona Island', es: 'Isla Saona', fr: 'Île Saona', de: 'Insel Saona' },
    note: { en: 'the postcard, in person', es: 'la postal, en persona', fr: 'la carte postale, en vrai', de: 'die Postkarte, live' },
  },
  {
    kind: 'pool',
    title: { en: 'Pool day', es: 'Día de piscina', fr: 'Journée piscine', de: 'Pooltag' },
    note: { en: 'you earned it', es: 'te lo ganaste', fr: 'apéro à 11 h, c’est permis', de: 'LSF 50, nachcremen!' },
  },
  {
    kind: 'tour',
    title: { en: 'Buggies & cenote', es: 'Buggies y cenote', fr: 'Buggy & cénote', de: 'Buggy & Cenote' },
    note: { en: 'wear clothes you can lose', es: 'ropa que puedas perder', fr: 'vieux t-shirt conseillé', de: 'altes T-Shirt anziehen' },
  },
  {
    kind: 'tour',
    title: { en: 'Santo Domingo', es: 'Santo Domingo', fr: 'Saint-Domingue', de: 'Santo Domingo' },
    note: { en: 'oldest city in the Americas', es: 'la primada de América', fr: 'la plus vieille ville des Amériques', de: 'älteste Stadt Amerikas' },
  },
  {
    kind: 'transfer',
    title: { en: 'Departure · lobby → airport', es: 'Salida · lobby → aeropuerto', fr: 'Départ · hôtel → aéroport', de: 'Abreise · Lobby → Flughafen' },
    note: { en: 'on time. really.', es: 'a tiempo. de verdad.', fr: 'à l’heure. si si.', de: 'pünktlich. wirklich.' },
  },
];

const KIND_LABEL: Record<Kind, L> = {
  transfer: { en: 'Transfer', es: 'Traslado', fr: 'Transfert', de: 'Transfer' },
  tour: { en: 'Island day', es: 'Día de isla', fr: 'Sortie', de: 'Ausflug' },
  pool: { en: 'Resort', es: 'Hotel', fr: 'Hôtel', de: 'Hotel' },
};

const COPY = {
  kicker: { en: 'Build my week', es: 'Arma mi semana', fr: 'Composer ma semaine', de: 'Meine Woche planen' },
  title1: { en: 'Three trips, two pool days.', es: 'Tres salidas, dos días de piscina.', fr: 'Trois sorties, deux jours de piscine.', de: 'Drei Ausflüge, zwei Pooltage.' },
  title2: { en: 'That’s a good week.', es: 'Eso es una buena semana.', fr: 'Ça, c’est une bonne semaine.', de: 'So geht Urlaub.' },
  text: {
    en: 'Other sites sell you one day at a time. Tell Francia who’s coming and how many days you can steal from the buffet — you get the whole week on one board, transfers included.',
    es: 'Otros te venden un día suelto. Dile a Francia quién viene y cuántos días le quieres robar al buffet — te llevas la semana entera en un solo tablero, con traslados.',
    fr: 'Ailleurs, on vous vend une journée à la fois. Dites à Francia qui vient et combien de jours vous volez au transat — vous repartez avec toute la semaine, transferts compris.',
    de: 'Woanders kauft man Tag für Tag. Sag Francia, wer mitkommt und wie viele Tage du der Liege abringen willst – und du bekommst die ganze Woche auf einem Plan, Transfers inklusive.',
  },
  cta: { en: 'Build mine', es: 'Arma la mía', fr: 'Composer la mienne', de: 'Meine planen' },
  quick: { en: 'or answer 3 questions', es: 'o responde 3 preguntas', fr: 'ou 3 questions, c’est tout', de: 'oder 3 Fragen beantworten' },
  day: { en: 'Day', es: 'Día', fr: 'Jour', de: 'Tag' },
};

const WeekTeaser: React.FC = () => {
  const { locale } = useI18n();
  return (
    <section className="home-section py-20 sm:py-28">
      <div className="section-shell">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="kicker">{t(locale, COPY.kicker)}</span>
            <h2 className="display-lg mt-4">
              {t(locale, COPY.title1)}
              <br />
              <span className="scribble scribble-larimar text-lagoon-dark">{t(locale, COPY.title2)}</span>
            </h2>
          </div>
          <p className="lede lg:col-span-5">{t(locale, COPY.text)}</p>
        </div>

        <ol className="week-board mt-10">
          {DAYS.map((day, index) => (
            <li key={index} className={`week-day week-day-${day.kind}`}>
              <span className="week-day-label">
                {t(locale, COPY.day)} {index + 1} · {t(locale, KIND_LABEL[day.kind])}
              </span>
              <span className="week-day-title">{t(locale, day.title)}</span>
              <span className="week-day-note">{t(locale, day.note)}</span>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link to="/plan" onClick={() => playClickFx()} className="tropical-button">
            {t(locale, COPY.cta)} <HiArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/plan?quick=1" onClick={() => playClickFx()} className="font-hand text-2xl text-ink-soft underline decoration-hibiscus decoration-2 underline-offset-4">
            {t(locale, COPY.quick)}
          </Link>
        </div>
      </div>
    </section>
  );
};

export default WeekTeaser;
