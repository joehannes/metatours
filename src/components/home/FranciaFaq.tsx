import React from 'react';
import { useI18n, type Locale } from '../../contexts/I18nContext';

type L = Record<Locale, string>;
const t = (locale: Locale, text: L) => text[locale] ?? text.en;

/**
 * The questions every guest asks at the tour desk, answered by Francia.
 * Humour in the question, plain facts in the answer: anything about money,
 * safety or cancellation is said straight.
 */
const FAQ: Array<{ q: L; a: L }> = [
  {
    q: {
      en: 'Is it safe to leave the resort?',
      es: '¿Es seguro salir del hotel?',
      fr: 'On peut sortir de l’hôtel sans risque ?',
      de: 'Kann man das Hotel bedenkenlos verlassen?',
    },
    a: {
      en: 'On an organised excursion you travel with the group and a guide, and when the tour page says pickup is included you are collected at your lobby and brought back. Ask Francia about any tour before you book, and keep the usual travel sense: sunscreen and water matter more than you think.',
      es: 'En una excursión organizada vas con el grupo y un guía, y cuando la página del tour dice que incluye recogida, te buscan en el lobby y te devuelven allí. Pregúntale a Francia por cualquier tour antes de reservar, y con el sentido común de siempre: el protector solar y el agua importan más de lo que crees.',
      fr: 'En excursion organisée, vous voyagez avec le groupe et un guide, et quand la fiche indique la prise en charge, on vient vous chercher à l’hôtel et on vous y ramène. Posez vos questions à Francia avant de réserver, et gardez les bons réflexes : crème solaire et eau avant tout.',
      de: 'Bei einem organisierten Ausflug bist du mit der Gruppe und einem Guide unterwegs, und wenn die Tourseite die Abholung nennt, wirst du an der Lobby abgeholt und zurückgebracht. Frag Francia vor der Buchung zu jeder Tour, und denk an das Übliche: Sonnencreme und Wasser sind wichtiger, als man denkt.',
    },
  },
  {
    q: {
      en: 'What does “ahorita” mean, and should I worry?',
      es: '“Ahorita”… ¿cuándo es eso exactamente?',
      fr: '« Ahorita », ça veut dire quand, exactement ?',
      de: '„Ahorita“ – wann genau ist das?',
    },
    a: {
      en: 'In daily life: somewhere between now and next Tuesday. For your pickup: the time on your ticket. Drivers send a WhatsApp when they are on the way.',
      es: 'En la vida diaria: entre ya y el martes que viene. Para tu recogida: la hora de tu ticket. El chofer te escribe por WhatsApp cuando va en camino.',
      fr: 'Dans la vie : entre tout de suite et mardi prochain. Pour votre prise en charge : l’heure du billet. Le chauffeur prévient sur WhatsApp quand il arrive.',
      de: 'Im Alltag: irgendwo zwischen jetzt und nächstem Dienstag. Bei der Abholung: die Uhrzeit auf deinem Ticket. Der Fahrer schreibt per WhatsApp, wenn er unterwegs ist.',
    },
  },
  {
    q: {
      en: 'Do I pay now or at the hotel?',
      es: '¿Pago ahora o en el hotel?',
      fr: 'Je paie maintenant ou sur place ?',
      de: 'Zahle ich jetzt oder vor Ort?',
    },
    a: {
      en: 'Pay online by card to lock the date, or ask on WhatsApp first and book there. Either way the price you see is the price — no “resort fee” appears on the day.',
      es: 'Paga en línea con tarjeta para asegurar la fecha, o pregunta primero por WhatsApp y reserva allí. En los dos casos el precio que ves es el precio — no aparece ningún “cargo extra” el día del tour.',
      fr: 'Payez en ligne par carte pour bloquer la date, ou posez d’abord vos questions sur WhatsApp et réservez là. Dans les deux cas, le prix affiché est le prix — pas de « frais de service » surprise le jour J.',
      de: 'Online per Karte zahlen und das Datum sichern, oder erst per WhatsApp fragen und dort buchen. So oder so: Der angezeigte Preis ist der Preis – keine „Servicegebühr“ am Ausflugstag.',
    },
  },
  {
    q: {
      en: 'Can grandma come? Can the baby?',
      es: '¿Puede venir la abuela? ¿Y el bebé?',
      fr: 'Mamie peut venir ? Et le bébé ?',
      de: 'Kann Oma mit? Und das Baby?',
    },
    a: {
      en: 'Most boat and culture trips, yes; buggies and ziplines have age and health limits, written on each tour. Tell the planner who is coming and it only suggests what fits.',
      es: 'A la mayoría de barcos y tours culturales, sí; buggies y canopy tienen límites de edad y salud, indicados en cada tour. Dile al planificador quién viene y solo te sugiere lo que encaja.',
      fr: 'Pour la plupart des sorties en bateau et culturelles, oui ; buggy et tyrolienne ont des limites d’âge et de santé, indiquées sur chaque fiche. Le planificateur ne propose que ce qui convient.',
      de: 'Bei den meisten Boots- und Kulturtouren ja; Buggy und Zipline haben Alters- und Gesundheitsgrenzen, die bei jeder Tour stehen. Der Planer schlägt nur vor, was passt.',
    },
  },
  {
    q: {
      en: 'What if it rains?',
      es: '¿Y si llueve?',
      fr: 'Et s’il pleut ?',
      de: 'Und wenn es regnet?',
    },
    a: {
      en: 'Caribbean rain usually passes in twenty minutes. If a trip can’t run because of the weather, we find you another day; what happens to a payment is written in the cancellation policy.',
      es: 'La lluvia caribeña suele pasar en veinte minutos. Si un tour no puede salir por el clima, te buscamos otro día; lo que pasa con el pago está escrito en la política de cancelación.',
      fr: 'La pluie des Caraïbes passe en général en vingt minutes. Si une sortie ne peut pas partir à cause de la météo, on vous trouve un autre jour ; pour le paiement, tout est écrit dans les conditions d’annulation.',
      de: 'Karibischer Regen ist meist nach zwanzig Minuten vorbei. Kann ein Ausflug wetterbedingt nicht stattfinden, finden wir einen anderen Tag; was mit der Zahlung passiert, steht in den Stornobedingungen.',
    },
  },
];

const COPY = {
  kicker: { en: 'Ask Francia', es: 'Pregúntale a Francia', fr: 'Demandez à Francia', de: 'Frag Francia' },
  title: {
    en: 'What everybody asks at the tour desk',
    es: 'Lo que todo el mundo pregunta en el mostrador',
    fr: 'Ce que tout le monde demande au comptoir',
    de: 'Was alle am Ausflugsschalter fragen',
  },
};

const FranciaFaq: React.FC = () => {
  const { locale } = useI18n();
  return (
    <section className="home-section bg-paper-warm py-20 sm:py-24">
      <div className="section-shell grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <span className="kicker">{t(locale, COPY.kicker)}</span>
          <h2 className="display-md mt-4">{t(locale, COPY.title)}</h2>
        </div>
        <div className="grid gap-3 lg:col-span-8">
          {FAQ.map((item, index) => (
            <details key={index} className="faq-item" open={index === 0}>
              <summary>{t(locale, item.q)}</summary>
              <div>{t(locale, item.a)}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FranciaFaq;
