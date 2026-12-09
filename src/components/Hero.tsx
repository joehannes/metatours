import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaStar, FaWhatsapp, FaTicketAlt, FaCalendarAlt, FaDice, FaUmbrellaBeach } from 'react-icons/fa';
import { HiArrowRight } from 'react-icons/hi';
import { useReducedMotion } from 'framer-motion';
import { useMediaQuery } from '../lib/useMediaQuery';
import { useBrand } from '../contexts/BrandContext';
import { defaultHeroMedia, HeroMediaItem } from '../services/brandService';
import { useI18n, type Locale } from '../contexts/I18nContext';
import { playClickFx } from '../lib/soundEngine';
import { getPublishedTestimonials, getRatingVisibility } from '../services/testimonialService';
import { getServiceSlug } from '../services/toursService';
import { generateWhatsAppMessage } from '../utils/whatsapp';
import { smallImage, useTours } from '../edt/useTours';

interface HeroProps {
  backgroundImage: string;
  backgroundImageMobile?: string;
  backgroundVideo?: string;
}

type L = Record<Locale, string>;
const t = (locale: Locale, text: L) => text[locale] ?? text.en;

/**
 * Written per audience, not translated: North Americans (EN), Latin
 * Americans (ES), Germans (DE) and the French (FR) laugh at different things.
 * The joke is always on holidays, never on Dominicans.
 */
const COPY = {
  kicker: { en: 'Punta Cana · Bávaro · Soy RD', es: 'Punta Cana · Bávaro · Soy RD', fr: 'Punta Cana · Bávaro · Soy RD', de: 'Punta Cana · Bávaro · Soy RD' },
  line1: {
    en: 'Your resort has a pool.',
    es: 'Tu hotel tiene piscina.',
    fr: 'Votre hôtel a une piscine.',
    de: 'Dein Hotel hat einen Pool.',
  },
  line2a: { en: 'The island has', es: 'La isla tiene', fr: 'L’île a', de: 'Die Insel hat' },
  line2b: { en: 'everything else.', es: 'todo lo demás.', fr: 'tout le reste.', de: 'den ganzen Rest.' },
  subtitle: {
    en: 'Excursions, transfers and whole holiday weeks around Punta Cana — planned by a Dominican who knows which beach is quiet on a Tuesday. Prices up front. You only use your PTO once.',
    es: 'Excursiones, traslados y semanas enteras de vacaciones en Punta Cana — planeadas por una dominicana que sabe qué playa está tranquila un martes. Precios claros, sin cuentos.',
    fr: 'Excursions, transferts et semaines entières autour de Punta Cana — organisés par une Dominicaine qui sait quelle plage est calme un mardi. Prix affichés. Vos RTT méritent mieux qu’un transat.',
    de: 'Ausflüge, Transfers und ganze Urlaubswochen rund um Punta Cana – geplant von einer Dominikanerin, die weiß, welcher Strand dienstags leer ist. Preise vorab, kein Kleingedrucktes.',
  },
  note: {
    en: '— Francia, from Higüey. Doing this since before your resort had Wi-Fi.',
    es: '— Francia, de Higüey. En esto desde antes de que tu hotel tuviera Wi-Fi.',
    fr: '— Francia, de Higüey. Je fais ça depuis avant le Wi-Fi de votre hôtel.',
    de: '— Francia aus Higüey. Mache das schon, seit dein Hotel noch kein WLAN hatte.',
  },
  doorsTitle: { en: 'How do you holiday?', es: '¿Cómo vacacionas tú?', fr: 'Vous êtes plutôt comment, en vacances ?', de: 'Wie machst du Urlaub?' },
  wa: {
    en: 'Hi Francia! I have a question about an excursion.',
    es: '¡Hola Francia! Tengo una pregunta sobre una excursión.',
    fr: 'Bonjour Francia ! J’ai une question sur une excursion.',
    de: 'Hallo Francia! Ich habe eine Frage zu einem Ausflug.',
  },
  from: { en: 'from', es: 'desde', fr: 'dès', de: 'ab' },
  postcard: { en: 'Wish you were here', es: 'Ojalá estuvieras aquí', fr: 'Bons baisers de Saona', de: 'Grüße aus der Karibik' },
  excursions: { en: 'excursions', es: 'excursiones', fr: 'excursions', de: 'Ausflüge' },
  lobby: { en: 'pickup at your lobby', es: 'recogida en tu lobby', fr: 'prise en charge à l’hôtel', de: 'Abholung an der Lobby' },
  replies: { en: 'real humans on WhatsApp', es: 'gente de verdad en WhatsApp', fr: 'de vrais humains sur WhatsApp', de: 'echte Menschen auf WhatsApp' },
};

const DOORS: Array<{ to: string; icon: React.ComponentType<{ className?: string }>; tone: string; title: L; sub: L }> = [
  {
    to: '/tours',
    icon: FaTicketAlt,
    tone: 'bg-hibiscus',
    title: { en: 'I know what I want', es: 'Ya sé lo que quiero', fr: 'Je sais ce que je veux', de: 'Ich weiß, was ich will' },
    sub: {
      en: 'Straight to the tickets. Prices up front, no small print.',
      es: 'Directo a los tickets. Precios claros, sin letra pequeña.',
      fr: 'Droit aux billets. Prix affichés, pas de petites lignes.',
      de: 'Direkt zu den Tickets. Preise vorab, kein Kleingedrucktes.',
    },
  },
  {
    to: '/plan',
    icon: FaCalendarAlt,
    tone: 'bg-lagoon',
    title: { en: 'Build my week', es: 'Arma mi semana', fr: 'Composer ma semaine', de: 'Meine Woche planen' },
    sub: {
      en: 'Arrival, island days, pool days on purpose — one fridge calendar.',
      es: 'Llegada, días de isla, días de piscina a propósito — un solo calendario.',
      fr: 'Arrivée, journées sur l’île, journées piscine assumées — un seul planning.',
      de: 'Ankunft, Inseltage, bewusste Pooltage – ein Kühlschrank-Kalender.',
    },
  },
  {
    to: '/plan?quick=1',
    icon: FaDice,
    tone: 'bg-grape',
    title: { en: 'Surprise me', es: 'Sorpréndeme', fr: 'Surprenez-moi', de: 'Überrasch mich' },
    sub: {
      en: 'Three questions, thirty seconds, zero group-chat debate.',
      es: 'Tres preguntas, treinta segundos, cero debate en el grupo de la familia.',
      fr: 'Trois questions, trente secondes, zéro tableau Excel.',
      de: 'Drei Fragen, dreißig Sekunden, keine Excel-Tabelle.',
    },
  },
  {
    to: '/tours?here=1',
    icon: FaUmbrellaBeach,
    tone: 'bg-jungle',
    title: { en: 'I’m already here', es: 'Ya estoy aquí', fr: 'Je suis déjà là', de: 'Ich bin schon da' },
    sub: {
      en: 'Wristband on? Tomorrow’s trips first, and we answer on WhatsApp.',
      es: '¿Con la pulsera puesta? Lo de mañana primero, y por WhatsApp.',
      fr: 'Bracelet au poignet ? Les sorties de demain d’abord, sur WhatsApp.',
      de: 'Bändchen schon am Arm? Erst die Ausflüge für morgen, per WhatsApp.',
    },
  },
];

/** How long a photograph holds the postcard. */
const HOLD_MS = 6500;

/**
 * The front door of Francia Tours.
 *
 * No full-bleed slideshow under white letters: a headline on coco paper that
 * makes a point (the guest has already paid for the pool), Francia's own
 * handwritten line, and a tilted postcard with the company's photographs and
 * the best seller's price. Under it the four doors — one per holiday speed —
 * so nobody has to work out a menu to start.
 */
const Hero: React.FC<HeroProps> = ({ backgroundImage }) => {
  const { brandSettings } = useBrand();
  const { locale } = useI18n();
  const reduced = useReducedMotion();
  const tours = useTours(locale);
  const [slide, setSlide] = useState(0);
  // On a phone the doors come first and the postcard after them: the guest
  // should be able to choose a speed without scrolling past a photograph.
  const wide = useMediaQuery('(min-width: 1024px)');
  const [rating, setRating] = useState<{ average: number; count: number } | null>(null);

  const configured: HeroMediaItem[] = brandSettings.heroMedia?.length ? brandSettings.heroMedia : defaultHeroMedia;
  let media = configured.filter((item) => item.url && item.type !== 'video' && !/(?:youtube\.com|youtu\.be)/i.test(item.url));
  if (!media.length) media = [{ url: backgroundImage, type: 'image', alt: '' }];

  useEffect(() => {
    if (reduced || media.length < 2) return undefined;
    const timer = window.setInterval(() => setSlide((value) => (value + 1) % media.length), HOLD_MS);
    return () => window.clearInterval(timer);
  }, [media.length, reduced]);

  useEffect(() => {
    let active = true;
    getPublishedTestimonials().then((testimonials) => {
      if (!active) return;
      const range = brandSettings.heroRatingRange ?? { min: 3, max: 5 };
      const result = getRatingVisibility(testimonials, { enabled: brandSettings.heroRatingEnabled, min: range.min, max: range.max });
      setRating(result.visible && result.average !== null ? { average: result.average, count: result.count } : null);
    });
    return () => {
      active = false;
    };
  }, [brandSettings.heroRatingEnabled, brandSettings.heroRatingRange]);

  const best = tours?.[0];
  const bestPath = best ? `/details/tours/${getServiceSlug(best)}` : '/tours';

  // The postcard: the company's photographs, the #1 and its price.
  const postcard = (
          <div className="relative mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none">
            <Link
              to={bestPath}
              onClick={() => playClickFx()}
              className="group block rotate-[2deg] rounded-[1.4rem] bg-paper-card p-3 pb-4 no-underline shadow-ink-lg transition-transform duration-500 hover:rotate-0"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-[1rem] bg-paper-deep">
                {media.map((item, index) => {
                  const on = index === slide % media.length;
                  // Only the first photograph is fetched up front; the rest
                  // wait until their turn is near.
                  const near = on || index === (slide + 1) % media.length;
                  return (
                    <img
                      key={`${item.url}-${index}`}
                      src={index === 0 || near ? item.url.replace(/^(\/imgs\/edt\/banners\/hero-[a-z-]+)\.webp$/, '$1-sm.webp') : undefined}
                      alt={on ? item.alt || '' : ''}
                      aria-hidden={on ? undefined : true}
                      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${on ? 'opacity-100' : 'opacity-0'}`}
                      fetchPriority={index === 0 ? 'high' : 'low'}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                    />
                  );
                })}
                {best && (
                  <span className="sticker sticker-flamboyan absolute left-3 top-3">
                    #1 · {best.title}
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-end justify-between gap-3 px-1">
                <p className="font-hand text-2xl leading-none text-ink-soft">{t(locale, COPY.postcard)}</p>
                {best && (
                  <p className="text-right leading-none">
                    <span className="block text-xs font-bold uppercase tracking-[0.14em] text-ink-light">{t(locale, COPY.from)}</span>
                    <span className="ticket-price">{best.price}</span>
                  </p>
                )}
              </div>
            </Link>
            <span aria-hidden="true" className="sticker sticker-larimar sticker-tilt-right absolute -bottom-3 -left-2 hidden sm:inline-flex">
              ☀ 29°C · 🌊 27°C
            </span>
          </div>
  );

  return (
    <section className="relative overflow-hidden pb-14 pt-24 sm:pt-28 lg:pb-16 lg:pt-32">
      {/* A larimar sun and a flamboyán petal, painted once. */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sky-light opacity-70 lg:h-[28rem] lg:w-[28rem]" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-16 top-1/2 h-40 w-40 rounded-full bg-mango-light opacity-50" />

      <div className="section-shell relative">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <span className="kicker">{t(locale, COPY.kicker)}</span>
            <h1 className="mt-4 font-display text-[clamp(2.4rem,6.4vw,4.4rem)] leading-[0.95] tracking-[-0.045em] text-ink">
              <span className="block text-ink-soft">{t(locale, COPY.line1)}</span>
              <span className="block">
                {t(locale, COPY.line2a)} <span className="scribble text-hibiscus">{t(locale, COPY.line2b)}</span>
              </span>
            </h1>
            <p className="lede mt-6 max-w-xl">{t(locale, COPY.subtitle)}</p>
            <p className="hand-note mt-4">{t(locale, COPY.note)}</p>

            <ul className="mt-6 flex flex-wrap gap-2 text-sm font-semibold text-ink-soft">
              <li className="rounded-full bg-paper-card px-3 py-1.5 shadow-ink-sm">
                {tours?.length ? tours.length : '30+'} {t(locale, COPY.excursions)}
              </li>
              {rating && (
                <li className="inline-flex items-center gap-1 rounded-full bg-paper-card px-3 py-1.5 shadow-ink-sm">
                  <FaStar className="h-3.5 w-3.5 text-mango" /> {rating.average.toFixed(1)} · {rating.count}
                </li>
              )}
              <li className="rounded-full bg-paper-card px-3 py-1.5 shadow-ink-sm">{t(locale, COPY.lobby)}</li>
              <li>
                <a
                  href={generateWhatsAppMessage(brandSettings.phoneNumber, t(locale, COPY.wa))}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playClickFx()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-whatsapp px-3 py-1.5 text-[#06301a] no-underline"
                >
                  <FaWhatsapp className="h-4 w-4" /> {t(locale, COPY.replies)}
                </a>
              </li>
            </ul>
          </div>

          {wide && postcard}
        </div>

        {/* The four doors. */}
        <div className="mt-14 lg:mt-16">
          <h2 className="mb-4 font-display text-xl text-ink sm:text-2xl">{t(locale, COPY.doorsTitle)}</h2>
          <nav className="door-grid" aria-label={t(locale, COPY.doorsTitle)}>
            {DOORS.map((door) => {
              const Icon = door.icon;
              return (
                <Link key={door.to} to={door.to} onClick={() => playClickFx()} className="door">
                  <span className={`door-icon ${door.tone}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <HiArrowRight className="door-arrow" aria-hidden="true" />
                  <span className="door-title">{t(locale, door.title)}</span>
                  <span className="door-sub">{t(locale, door.sub)}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {!wide && <div className="mt-12">{postcard}</div>}
      </div>
    </section>
  );
};

export default Hero;
