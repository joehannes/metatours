import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa';
import { HiMinus, HiPlus, HiArrowRight } from 'react-icons/hi';
import PageHeader from '../components/layout/PageHeader';
import MarkdownRenderer from '../components/ui/MarkdownRenderer';
import { useI18n, type Locale } from '../contexts/I18nContext';
import { useBrand } from '../contexts/BrandContext';
import { useSitePages } from '../edt/sitePages';
import { generateWhatsAppMessage } from '../utils/whatsapp';
import PromisesSection from '../components/edt/home/PromisesSection';

type L = Record<Locale, string>;

const COPY = {
  kicker: { en: 'About Francia', es: 'Sobre Francia', fr: 'À propos de Francia', de: 'Über Francia' },
  howPlan: { en: 'How I plan', es: 'Cómo planeo', fr: 'Comment je m’organise', de: 'So plane ich' },
  wont: { en: 'What I won’t do', es: 'Lo que no hago', fr: 'Ce que je ne fais pas', de: 'Was ich nicht mache' },
  faqKicker: { en: 'Before you book', es: 'Antes de reservar', fr: 'Avant de réserver', de: 'Vor der Buchung' },
  faqTitle: { en: 'The questions everybody asks', es: 'Lo que todo el mundo pregunta', fr: 'Les questions que tout le monde pose', de: 'Was alle fragen' },
  still: { en: 'Something else on your mind?', es: '¿Te queda alguna duda?', fr: 'Une autre question ?', de: 'Noch etwas auf dem Herzen?' },
  chat: { en: 'Ask Francia on WhatsApp', es: 'Pregúntale a Francia por WhatsApp', fr: 'Demander à Francia sur WhatsApp', de: 'Francia auf WhatsApp fragen' },
  tours: { en: 'See the excursions', es: 'Ver las excursiones', fr: 'Voir les excursions', de: 'Ausflüge ansehen' },
  caption: { en: 'This could be your Tuesday', es: 'Este podría ser tu martes', fr: 'Ça pourrait être votre mardi', de: 'Das könnte dein Dienstag sein' },
  sign: { en: '— Francia', es: '— Francia', fr: '— Francia', de: '— Francia' },
};

/** Francia in her own words (a taped note and a polaroid), her house rules, and the questions guests ask before they book. */
const About: React.FC = () => {
  const { locale } = useI18n();
  const { brandSettings } = useBrand();
  const pages = useSitePages(locale);
  const [open, setOpen] = useState<number | null>(0);
  const about = pages?.about;

  return (
    <div className="pb-24">
      <PageHeader tone="paper" image="/imgs/edt/gallery/flag-pier.webp" kicker={COPY.kicker[locale]} title={about?.title ?? COPY.kicker[locale]} subtitle={about?.intro} />

      {about && (
        <section className="section-shell grid items-start gap-14 py-16 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-7">
            <div className="note-card">
              <span className="tape" aria-hidden="true" />
              <div className="text-lg leading-[2rem] text-ink-soft">
                <MarkdownRenderer content={about.body} />
              </div>
              <span className="note-sign">{COPY.sign[locale]}</span>
            </div>
            <div className="tag-row mt-12">
              {[
                { title: COPY.howPlan[locale], text: about.vision },
                { title: COPY.wont[locale], text: about.mission },
              ].map((item) => (
                <div key={item.title} className="luggage-tag">
                  <h2 className="luggage-tag-title">{item.title}</h2>
                  <p className="luggage-tag-text">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative lg:col-span-5" aria-hidden="true">
            <figure className="polaroid relative mx-auto max-w-sm" style={{ ['--tilt' as string]: '-2.5deg' }}>
              <span className="tape tape-mango" style={{ top: '-0.7rem', left: '35%', transform: 'rotate(4deg)' }} />
              <div className="polaroid-photo aspect-[4/5]">
                <img src="/imgs/edt/gallery/moment-10.webp" alt="" className="h-full w-full object-cover" loading="lazy" />
              </div>
              <figcaption className="polaroid-caption">{COPY.caption[locale]}</figcaption>
            </figure>
            <span className="stamp absolute -bottom-6 right-4 inline-grid sm:right-10">
              <span className="stamp-inner">
                <span className="font-display text-lg font-extrabold leading-none">Soy RD</span>
                <span className="text-[0.6rem] font-bold uppercase tracking-[0.18em]">Punta Cana</span>
              </span>
            </span>
          </div>
        </section>
      )}

      {about && about.promises.length > 0 && <PromisesSection />}

      {pages && pages.faq.length > 0 && (
        <section id="faq" className="section-shell scroll-mt-28 py-16 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="kicker">{COPY.faqKicker[locale]}</span>
              <h2 className="display-md mt-4">{COPY.faqTitle[locale]}</h2>
              <p className="lede mt-6">{COPY.still[locale]}</p>
              <a href={generateWhatsAppMessage(brandSettings.phoneNumber, '')} target="_blank" rel="noopener noreferrer" className="btn-wa mt-5">
                <FaWhatsapp className="h-5 w-5" /> {COPY.chat[locale]}
              </a>
            </div>
            <div className="divide-y divide-ink/10 rounded-[1.1rem] bg-white shadow-ink-sm ring-1 ring-ink/10 lg:col-span-8">
              {pages.faq.map((item, index) => (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpen(open === index ? null : index)}
                    aria-expanded={open === index}
                    className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left"
                  >
                    <span className="text-lg font-semibold text-ink">{item.q}</span>
                    {open === index ? <HiMinus className="h-5 w-5 shrink-0 text-mango-dark" /> : <HiPlus className="h-5 w-5 shrink-0 text-ink-light" />}
                  </button>
                  {open === index && <p className="px-6 pb-6 leading-relaxed text-ink-soft">{item.a}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="section-shell flex justify-center">
        <Link to="/tours" className="btn-ink">
          {COPY.tours[locale]} <HiArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
};

export default About;
