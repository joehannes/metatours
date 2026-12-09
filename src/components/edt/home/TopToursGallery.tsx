import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa';
import { HiArrowRight, HiClock, HiLocationMarker } from 'react-icons/hi';
import AutoScrollGallery from '../AutoScrollGallery';
import { useI18n, type Locale } from '../../../contexts/I18nContext';
import { useBrand } from '../../../contexts/BrandContext';
import { getServiceSlug, Tour } from '../../../services/toursService';
import { generateWhatsAppMessage } from '../../../utils/whatsapp';
import { descriptionField, smallImage, useTours } from '../../../edt/useTours';
import { playClickFx } from '../../../lib/soundEngine';

type L = Record<Locale, string>;

const COPY = {
  kicker: { en: 'Honest tickets', es: 'Tickets honestos', fr: 'Billets honnêtes', de: 'Ehrliche Tickets' },
  title1: { en: 'Booked most.', es: 'Los más pedidos.', fr: 'Les plus réservées.', de: 'Am meisten gebucht.' },
  title2: { en: 'Priced honestly.', es: 'Sin cuentos en el precio.', fr: 'Prix sans surprise.', de: 'Ehrlich bepreist.' },
  text: {
    en: 'The days guests book again and again. The price on the stub is the price per person — the only surprise is how blue the water is.',
    es: 'Los días que la gente repite. El precio del ticket es por persona — la única sorpresa es lo azul que está el agua.',
    fr: 'Les journées qu’on refait volontiers. Le prix sur le talon est par personne — la seule surprise, c’est le bleu de l’eau.',
    de: 'Die Tage, die Gäste immer wieder buchen. Der Preis auf dem Abschnitt gilt pro Person – überraschen darf nur, wie blau das Wasser ist.',
  },
  incPickup: { en: 'hotel pickup', es: 'recogida en hotel', fr: 'prise en charge', de: 'Hotelabholung' },
  incLunch: { en: 'lunch', es: 'almuerzo', fr: 'déjeuner', de: 'Mittagessen' },
  incDrinks: { en: 'drinks', es: 'bebidas', fr: 'boissons', de: 'Getränke' },
  all: { en: 'All excursions', es: 'Todas las excursiones', fr: 'Toutes les excursions', de: 'Alle Ausflüge' },
  from: { en: 'from', es: 'desde', fr: 'dès', de: 'ab' },
  details: { en: 'Details', es: 'Detalles', fr: 'Détails', de: 'Details' },
  book: { en: 'Book', es: 'Reservar', fr: 'Réserver', de: 'Buchen' },
  person: { en: 'per person', es: 'por persona', fr: 'par personne', de: 'pro Person' },
  ask: { en: 'Hello! I would like to book', es: '¡Hola! Me gustaría reservar', fr: 'Bonjour ! Je voudrais réserver', de: 'Hallo! Ich möchte buchen:' },
  label: { en: 'Top tours', es: 'Top tours', fr: 'Top excursions', de: 'Top-Touren' },
};

/**
 * A tour sold as a ticket: the photo above the tear, the price on the stub.
 * The stub says what the tour data says is included — nothing invented.
 */
export const RankedTourCard: React.FC<{ tour: Tour; rank: number; locale: Locale; phone: string }> = ({ tour, rank, locale, phone }) => {
  const path = `/details/tours/${getServiceSlug(tour)}`;
  const duration = tour.duration || descriptionField(tour.description, 'duration');
  const departs = tour.destination || descriptionField(tour.description, 'departs');
  const text = `${tour.title} ${tour.description}`.toLowerCase();
  const includes = [
    /pick ?up|recogida|hotel transfer|transporte|abholung|prise en charge/.test(text) ? COPY.incPickup[locale] : '',
    /lunch|almuerzo|buffet|mittag|déjeuner|comida/.test(text) ? COPY.incLunch[locale] : '',
    /drinks|bebidas|open bar|getränke|boissons/.test(text) ? COPY.incDrinks[locale] : '',
  ].filter(Boolean);
  return (
    <article className="ticket group w-[17.5rem] sm:w-[20rem]" style={{ ['--tear' as string]: '64%' }}>
      <Link to={path} onClick={() => playClickFx()} className="relative block aspect-[4/3] overflow-hidden no-underline" draggable={false}>
        <img src={smallImage(tour.image)} alt={tour.title} loading="lazy" decoding="async" draggable={false} className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
        <span className="sticker sticker-flamboyan absolute left-3 top-3">#{rank}</span>
        {departs && (
          <span className="sticker sticker-larimar sticker-tilt-right absolute right-3 top-3">
            <HiLocationMarker className="h-3 w-3" /> {departs}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
        {duration && (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-ink-soft">
            <HiClock className="h-3.5 w-3.5 text-lagoon" /> {duration}
          </span>
        )}
        <h3 className="mt-1 font-display text-[1.35rem] leading-[1.02] text-ink">
          <Link to={path} className="text-ink no-underline hover:text-hibiscus" draggable={false}>{tour.title}</Link>
        </h3>
      </div>
      <div className="ticket-stub">
        <div className="flex items-end justify-between gap-3">
          <div>
            <span className="block text-[0.68rem] font-bold uppercase tracking-[0.16em] text-ink-light">{COPY.from[locale]} · {COPY.person[locale]}</span>
            <span className="ticket-price">{tour.price}</span>
          </div>
          <div className="flex gap-2">
            <Link to={path} onClick={() => playClickFx()} className="grid h-10 w-10 place-items-center rounded-full text-ink ring-2 ring-ink/15 transition hover:bg-ink hover:text-paper" aria-label={COPY.details[locale]} draggable={false}>
              <HiArrowRight className="h-5 w-5" />
            </Link>
            <a
              href={generateWhatsAppMessage(phone, `${COPY.ask[locale]} ${tour.title}.`)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playClickFx()}
              className="btn-wa btn-sm"
              draggable={false}
            >
              <FaWhatsapp className="h-4 w-4" /> {COPY.book[locale]}
            </a>
          </div>
        </div>
        {includes.length > 0 && (
          <p className="ticket-includes mt-2">{includes.map((item) => <span key={item}>✓ {item}</span>)}</p>
        )}
      </div>
    </article>
  );
};

/** Above the welcome: the best sellers, ranked, in a reel that stops when you reach for it. */
const TopToursGallery: React.FC<{ count?: number }> = ({ count = 10 }) => {
  const { locale } = useI18n();
  const { brandSettings } = useBrand();
  const tours = useTours(locale);
  const region = useRef<HTMLElement>(null);
  const top = (tours ?? []).slice(0, count);

  return (
    <section id="top-tours" ref={region} className="home-section relative overflow-hidden bg-paper-warm py-20 sm:py-28" aria-label={COPY.label[locale]}>
      <div className="section-shell relative mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="kicker">{COPY.kicker[locale]}</span>
          <h2 className="display-lg mt-4">
            {COPY.title1[locale]}
            <br />
            <span className="scribble text-hibiscus">{COPY.title2[locale]}</span>
          </h2>
          <p className="lede mt-5 max-w-xl">{COPY.text[locale]}</p>
        </div>
        <Link to="/tours" onClick={() => playClickFx()} className="link-rule shrink-0 self-start md:self-end">
          {COPY.all[locale]} <HiArrowRight className="h-4 w-4" />
        </Link>
      </div>
      {tours === null ? (
        <div className="section-shell flex gap-5 overflow-hidden">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="h-[26rem] w-[21rem] shrink-0 animate-pulse rounded-[1.1rem] bg-white/70" />
          ))}
        </div>
      ) : (
        <AutoScrollGallery
          items={top}
          itemKey={(item) => String(item.id)}
          renderItem={(item, index) => <RankedTourCard tour={item} rank={index + 1} locale={locale} phone={brandSettings.phoneNumber} />}
          regionRef={region}
          speed={30}
          label={COPY.label[locale]}
        />
      )}
    </section>
  );
};

export default TopToursGallery;
