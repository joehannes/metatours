import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FaTicketAlt, FaUmbrellaBeach, FaWhatsapp, FaCalendarAlt } from 'react-icons/fa';
import { useI18n, type Locale } from '../../../contexts/I18nContext';
import { useSitePages } from '../../../edt/sitePages';

type L = Record<Locale, string>;

const COPY: Record<'kicker' | 'title1' | 'title2' | 'text', L> = {
  kicker: { en: 'House rules', es: 'Reglas de la casa', fr: 'Règles de la maison', de: 'Hausregeln' },
  title1: { en: 'Short rules,', es: 'Reglas cortas,', fr: 'Des règles courtes,', de: 'Kurze Regeln,' },
  title2: { en: 'no small print', es: 'sin letra pequeña', fr: 'sans petits caractères', de: 'kein Kleingedrucktes' },
  text: {
    en: 'What holds for every booking, in plain words. If a tour page and this list ever disagree, ask Francia on WhatsApp before you pay.',
    es: 'Lo que vale para cada reserva, en palabras claras. Si alguna vez la página de un tour y esta lista no coinciden, pregúntale a Francia por WhatsApp antes de pagar.',
    fr: 'Ce qui vaut pour chaque réservation, en mots simples. Si une fiche d’excursion et cette liste ne disent pas la même chose, demandez à Francia sur WhatsApp avant de payer.',
    de: 'Was für jede Buchung gilt, in klaren Worten. Wenn eine Tourseite und diese Liste sich mal widersprechen, frag Francia auf WhatsApp, bevor du zahlst.',
  },
};

const ICONS = [
  { Icon: FaTicketAlt, tone: 'bg-hibiscus' },
  { Icon: FaUmbrellaBeach, tone: 'bg-lagoon' },
  { Icon: FaWhatsapp, tone: 'bg-jungle' },
  { Icon: FaCalendarAlt, tone: 'bg-mango-dark' },
];

/** Francia's house rules: the four promises from the About page as luggage tags on a larimar band. */
const PromisesSection: React.FC = () => {
  const { locale } = useI18n();
  const pages = useSitePages(locale);
  const reduced = useReducedMotion();
  const promises = pages?.about.promises ?? [];

  return (
    <section className="home-section relative overflow-hidden bg-sky-light text-ink">
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-lagoon-light opacity-80" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-mango-light opacity-60" />
      <div className="section-shell relative py-20 sm:py-28">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <span className="kicker">{COPY.kicker[locale]}</span>
            <h2 className="display-lg mt-4">
              {COPY.title1[locale]} <span className="scribble text-hibiscus">{COPY.title2[locale]}</span>
            </h2>
          </div>
          <p className="lede md:col-span-5">{COPY.text[locale]}</p>
        </div>
        <div className="tag-row tag-row-4 mt-14">
          {promises.map((promise, index) => {
            const { Icon, tone } = ICONS[index % ICONS.length];
            return (
              <motion.div
                key={promise.title}
                className="luggage-tag"
                initial={reduced ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, delay: index * 0.08 }}
              >
                <span className={`luggage-tag-icon ${tone}`}>
                  <Icon />
                </span>
                <h3 className="luggage-tag-title">{promise.title}</h3>
                <p className="luggage-tag-text">{promise.text}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PromisesSection;
