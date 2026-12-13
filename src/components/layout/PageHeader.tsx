import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useI18n, type Locale } from '../../contexts/I18nContext';

interface PageHeaderProps {
  /** Small caps above the title. */
  kicker?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Kept for the shared call sites; this site pins a postcard beside the title instead. */
  artLeft?: React.ReactNode;
  artRight?: React.ReactNode;
  tone?: 'paper' | 'lagoon' | 'mango';
  /** The photograph on the postcard. */
  image?: string;
}

const IMAGES: Record<NonNullable<PageHeaderProps['tone']>, string> = {
  paper: '/imgs/edt/gallery/aerial-beach.webp',
  lagoon: '/imgs/edt/banners/excursions.webp',
  mango: '/imgs/edt/banners/saona-beach.webp',
};

const BAND: Record<NonNullable<PageHeaderProps['tone']>, string> = {
  paper: 'postcard-head',
  lagoon: 'postcard-head postcard-head-lagoon',
  mango: 'postcard-head postcard-head-mango',
};

const CAPTION: Record<NonNullable<PageHeaderProps['tone']>, Record<Locale, string>> = {
  paper: { en: 'Greetings from Bávaro', es: 'Saludos desde Bávaro', fr: 'Bons baisers de Bávaro', de: 'Grüße aus Bávaro' },
  lagoon: { en: 'Out of office, gone island', es: 'Fuera de la oficina, en la isla', fr: 'Absent du bureau, sur l’île', de: 'Nicht im Büro, auf der Insel' },
  mango: { en: 'The water really is this blue', es: 'El agua sí es así de azul', fr: 'L’eau est vraiment de ce bleu', de: 'Das Wasser ist wirklich so blau' },
};

/**
 * Francia's inner pages open on a cream band with the title in cacao on the
 * left and a postcard taped to the right — the same paper-and-polaroid
 * language as the home page, instead of a dark photograph band.
 */
const PageHeader: React.FC<PageHeaderProps> = ({ kicker, title, subtitle, tone = 'paper', image }) => {
  const reduced = useReducedMotion();
  const { locale } = useI18n();
  return (
    <header className={`${BAND[tone]} text-ink`}>
      <div className="section-shell grid items-center gap-10 pb-12 pt-28 sm:pb-16 sm:pt-32 lg:grid-cols-12 lg:pb-20 lg:pt-36">
        <motion.div
          className="lg:col-span-7"
          initial={reduced ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          {kicker && <span className="kicker">{kicker}</span>}
          <h1 className="display-lg mt-4 max-w-4xl text-ink">{title}</h1>
          {subtitle && <p className="lede mt-5 max-w-2xl">{subtitle}</p>}
        </motion.div>
        <motion.div
          className="relative hidden lg:col-span-5 lg:block"
          initial={reduced ? false : { opacity: 0, rotate: 8, y: 20 }}
          animate={{ opacity: 1, rotate: 0, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          aria-hidden="true"
        >
          <span className="tape" style={{ top: '-0.6rem', right: '2.5rem', transform: 'rotate(6deg)' }} />
          <figure className="polaroid ml-auto max-w-sm" style={{ ['--tilt' as string]: '3deg' }}>
            <div className="polaroid-photo aspect-[4/3]">
              <img src={image || IMAGES[tone]} alt="" className="h-full w-full object-cover" fetchPriority="high" />
            </div>
            <figcaption className="polaroid-caption">{CAPTION[tone][locale] ?? CAPTION[tone].en}</figcaption>
          </figure>
        </motion.div>
      </div>
    </header>
  );
};

export default PageHeader;
