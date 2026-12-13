import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { HiArrowRight } from 'react-icons/hi';
import { getContentLocale, useI18n, type Locale } from '../../../contexts/I18nContext';
import { getIntroStoryPreferred, JourneySection, StoryData } from '../../../services/introStoryService';
import { useSitePages } from '../../../edt/sitePages';
import { smallImage } from '../../../edt/useTours';
import MarkdownRenderer from '../../ui/MarkdownRenderer';
import { playClickFx } from '../../../lib/soundEngine';

type L = Record<Locale, string>;

const COPY = {
  kicker: { en: 'A note from Francia', es: 'Una nota de Francia', fr: 'Un mot de Francia', de: 'Ein Zettel von Francia' },
  howPlan: { en: 'How I plan', es: 'Cómo planeo', fr: 'Comment je m’organise', de: 'So plane ich' },
  wont: { en: 'What I won’t do', es: 'Lo que no hago', fr: 'Ce que je ne fais pas', de: 'Was ich nicht mache' },
  more: { en: 'More about Francia', es: 'Más sobre Francia', fr: 'En savoir plus sur Francia', de: 'Mehr über Francia' },
  chapter: { en: 'Day idea', es: 'Idea de día', fr: 'Idée de journée', de: 'Tagesidee' },
  tours: { en: 'Find your day', es: 'Encuentra tu día', fr: 'Trouvez votre journée', de: 'Finde deinen Tag' },
  captionA: { en: 'Day off, done right', es: 'Día libre, bien aprovechado', fr: 'Un jour de congé réussi', de: 'Freier Tag, gut genutzt' },
  captionB: { en: 'Wish you were here', es: 'Ojalá estuvieras aquí', fr: 'Vous devriez être là', de: 'Schade, dass du nicht hier bist' },
  sign: { en: '— Francia', es: '— Francia', fr: '— Francia', de: '— Francia' },
};

/** One chapter of the story: a big photograph drifting against its words. */
const Chapter: React.FC<{ section: JourneySection; index: number; locale: Locale }> = ({ section, index, locale }) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [-40, 40]);
  const flip = index % 2 === 1;
  return (
    <div ref={ref} className={`grid items-center gap-8 md:grid-cols-12 md:gap-12 ${index ? 'mt-20 sm:mt-28' : ''}`}>
      <div className={`relative md:col-span-7 ${flip ? 'md:order-2' : ''}`}>
        <div className="chapter-photo photo-graded aspect-[4/3] md:aspect-[16/11]">
          {section.imageUrl && (
            <motion.img
              src={section.imageUrl}
              alt={section.title}
              loading="lazy"
              decoding="async"
              style={{ y, scale: 1.12 }}
              className="h-full w-full object-cover"
            />
          )}
        </div>
        <span className={`chapter-index ${flip ? 'right-4 md:-right-6' : 'left-4 md:-left-6'}`}>{String(index + 1).padStart(2, '0')}</span>
      </div>
      <motion.div
        className={`md:col-span-5 ${flip ? 'md:order-1' : ''}`}
        initial={reduced ? false : { opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <span className="day-idea">{COPY.chapter[locale]} {String(index + 1).padStart(2, '0')}</span>
        <h3 className="display-md mt-4">{section.title}</h3>
        <div className="lede mt-5">
          <MarkdownRenderer content={section.description} />
        </div>
      </motion.div>
    </div>
  );
};

/**
 * The welcome: a handwritten note from Francia (the About copy) taped next to
 * two polaroids, how she plans and what she won't do as luggage tags, then
 * three day ideas from the story the admin edits under Home.
 */
const WelcomeSection: React.FC = () => {
  const { locale } = useI18n();
  const pages = useSitePages(locale);
  const reduced = useReducedMotion();
  const [story, setStory] = useState<StoryData | null>(null);

  useEffect(() => {
    let live = true;
    getIntroStoryPreferred(getContentLocale(locale)).then((data) => live && setStory(data));
    return () => {
      live = false;
    };
  }, [locale]);

  const about = pages?.about;
  const chapters = (story?.sections ?? []).filter((section) => section.title && section.id !== 'adventure_preview');

  return (
    <section id="welcome" className="home-section band band-ivory overflow-hidden">
      <div className="section-shell">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-center">
          <motion.div
            className="lg:col-span-6"
            initial={reduced ? false : { opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="kicker">{COPY.kicker[locale]}</span>
            <h2 className="display-lg mt-4">{about?.title ?? ' '}</h2>
            {about && (
              <div className="note-card mt-10">
                <span className="tape" aria-hidden="true" />
                <p className="text-lg font-semibold leading-relaxed text-ink">{about.intro}</p>
                <div className="mt-4 leading-[2rem] text-ink-soft">
                  <MarkdownRenderer content={about.body} />
                </div>
                <span className="note-sign">{COPY.sign[locale]}</span>
                <Link to="/about" onClick={() => playClickFx()} className="link-rule mt-6">
                  {COPY.more[locale]} <HiArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </motion.div>

          <div className="relative lg:col-span-6" aria-hidden="true">
            <div className="relative mx-auto max-w-lg pb-10 pt-4 lg:max-w-none">
              <figure className="polaroid w-[78%]" style={{ ['--tilt' as string]: '-3deg' }}>
                <div className="polaroid-photo aspect-[4/5]">
                  <img src={smallImage('/imgs/edt/gallery/beach-walk.webp')} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                </div>
                <figcaption className="polaroid-caption">{COPY.captionA[locale]}</figcaption>
              </figure>
              <figure className="polaroid absolute bottom-0 right-0 w-[52%]" style={{ ['--tilt' as string]: '5deg' }}>
                <span className="tape tape-mango" style={{ top: '-0.7rem', left: '30%', transform: 'rotate(-8deg)' }} />
                <div className="polaroid-photo aspect-square">
                  <img src={smallImage('/imgs/edt/tours/catalina-island-tour/1.webp')} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                </div>
                <figcaption className="polaroid-caption">{COPY.captionB[locale]}</figcaption>
              </figure>
              <span className="stamp absolute right-[8%] top-0 hidden sm:inline-grid">
                <span className="stamp-inner">
                  <span className="font-display text-lg font-extrabold leading-none">Soy RD</span>
                  <span className="text-[0.6rem] font-bold uppercase tracking-[0.18em]">Punta Cana</span>
                </span>
              </span>
            </div>
          </div>
        </div>

        {about && (
          <div className="tag-row mt-16">
            {[
              { title: COPY.howPlan[locale], text: about.vision },
              { title: COPY.wont[locale], text: about.mission },
            ].map((item, index) => (
              <motion.div
                key={item.title}
                className="luggage-tag"
                initial={reduced ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <h3 className="luggage-tag-title">{item.title}</h3>
                <p className="luggage-tag-text">{item.text}</p>
              </motion.div>
            ))}
          </div>
        )}

        {chapters.length > 0 && (
          <div className="mt-24 sm:mt-32">
            {chapters.map((section, index) => (
              <Chapter key={section.id} section={section} index={index} locale={locale} />
            ))}
            <div className="mt-16 flex justify-center">
              <Link to="/tours" onClick={() => playClickFx()} className="btn-ink">
                {COPY.tours[locale]} <HiArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default WelcomeSection;
