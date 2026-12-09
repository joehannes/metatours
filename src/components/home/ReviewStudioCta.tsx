import React from 'react';
import { Link } from 'react-router-dom';
import { FaMicrophone } from 'react-icons/fa';
import { useI18n, type Locale } from '../../contexts/I18nContext';
import { playClickFx } from '../../lib/soundEngine';

type L = Record<Locale, string>;
const t = (locale: Locale, text: L) => text[locale] ?? text.en;

const COPY = {
  kicker: { en: 'After the trip', es: 'Después del viaje', fr: 'Après la sortie', de: 'Nach dem Ausflug' },
  title: {
    en: 'Back home with 400 photos and a tan line?',
    es: '¿De vuelta con 400 fotos y la marca del bronceado?',
    fr: 'Rentré avec 400 photos et la marque du maillot ?',
    de: 'Zurück mit 400 Fotos und Bräunungsstreifen?',
  },
  text: {
    en: 'Don’t write a review — say one. Talk for a minute, pick a tone (polished, funny or straight to the point) and Francia’s studio writes it in your words. Add the photos; if you like, your story becomes a blog post.',
    es: 'No escribas una reseña — dila. Habla un minuto, elige el tono (elegante, con chiste o al grano) y el estudio de Francia la escribe con tus palabras. Sube las fotos; si quieres, tu historia sale en el blog.',
    fr: 'N’écrivez pas d’avis — dites-le. Parlez une minute, choisissez le ton (soigné, drôle ou droit au but) et le studio de Francia l’écrit avec vos mots. Ajoutez les photos ; si vous voulez, votre histoire devient un article.',
    de: 'Schreib keine Bewertung – sprich sie. Eine Minute reden, Ton wählen (seriös, mit Humor oder sachlich), und Francias Studio schreibt sie in deinen Worten. Fotos dazu – und wenn du magst, wird deine Geschichte ein Blogartikel.',
  },
  cta: { en: 'Open the review studio', es: 'Abrir el estudio de reseñas', fr: 'Ouvrir le studio d’avis', de: 'Bewertungsstudio öffnen' },
  styles: {
    en: 'Polished · Funny · Straight to the point',
    es: 'Elegante · Con chiste · Al grano',
    fr: 'Soigné · Drôle · Droit au but',
    de: 'Seriös · Mit Humor · Sachlich',
  },
};

/** The third moment of the trip — after it — which nobody else makes easy. */
const ReviewStudioCta: React.FC = () => {
  const { locale } = useI18n();
  return (
    <section className="home-section py-16 sm:py-20">
      <div className="section-shell">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-10 text-paper sm:px-10 sm:py-14 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-lagoon opacity-30" />
          <div className="relative lg:col-span-8">
            <span className="kicker kicker-light">{t(locale, COPY.kicker)}</span>
            <h2 className="display-md mt-4 text-paper">{t(locale, COPY.title)}</h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-paper/80">{t(locale, COPY.text)}</p>
            <p className="mt-4 font-hand text-2xl text-mango-light">{t(locale, COPY.styles)}</p>
          </div>
          <div className="relative mt-8 lg:col-span-4 lg:mt-0 lg:text-right">
            <Link to="/review" onClick={() => playClickFx()} className="btn-amber">
              <FaMicrophone className="h-4 w-4" /> {t(locale, COPY.cta)}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ReviewStudioCta;
