import { localeText, LocaleTexts } from './localeText';

/**
 * WhatsApp messages the guest sends to the operator.
 *
 * The operator reads Spanish. A guest browsing the English, French or German
 * site gets a pre-filled message in their own language — which is what they
 * expect to see in the chat box — followed by the same message in Spanish, so
 * the operator never has to translate a booking. A guest on the Spanish site
 * gets the Spanish message once.
 */
export const SPANISH_DIVIDER = '\n\n— Español —\n';

const isSpanish = (locale: string) => locale.slice(0, 2).toLowerCase() === 'es';

/** The guest's text plus its Spanish twin, unless they are the same or the guest is on the Spanish site. */
export const withSpanish = (locale: string, guestText: string, spanishText: string): string => {
  const guest = guestText.trim();
  const spanish = spanishText.trim();
  if (isSpanish(locale) || !spanish) return isSpanish(locale) && spanish ? spanishText : guestText;
  if (!guest) return spanishText;
  if (guest === spanish) return guestText;
  return `${guestText}${SPANISH_DIVIDER}${spanishText}`;
};

/** Build the message once per language and join them: `build` receives the locale to write in. */
export const bilingualMessage = (locale: string, build: (lang: string) => string): string =>
  withSpanish(locale, build(locale), isSpanish(locale) ? '' : build('es'));

/** A fixed greeting in every language, with Spanish added for non-Spanish readers. */
export const bilingualText = (locale: string, texts: LocaleTexts, suffix = ''): string =>
  withSpanish(locale, `${localeText(locale, texts)}${suffix}`, `${texts.es}${suffix}`);
