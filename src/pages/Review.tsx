import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaMicrophone, FaStop, FaStar, FaRegStar, FaCamera, FaTimes, FaMagic, FaCheck } from 'react-icons/fa';
import { useI18n } from '../contexts/I18nContext';
import { localeText, type LocaleTexts } from '../lib/localeText';
import { encodeWav, blobToBase64 } from '../lib/useDictation';
import { getTours, type Locale, type Tour } from '../services/toursService';
import { getAdminPassword } from '../services/authStore';
import {
  REVIEW_LIMITS,
  REVIEW_STYLES,
  MIN_TRANSCRIPT_WORDS,
  wordCount,
  reviewThumbnail,
  type ReviewStyle,
} from '../../shared/guestReview';

/**
 * The review studio — what a guest opens after the trip.
 *
 * Nobody wants to write a review on a phone on the sunbed. So the guest talks
 * (or types a line or two), picks the voice they want it in, and the studio
 * writes the review from what they said — in their words, shorter. They can
 * edit every word before it goes, add the photos from the day, and say
 * whether the story may also become an article on the blog.
 *
 * The server side is /api/review (ported from bavaro.tours): a short-lived
 * session per review, Whisper for the voice, the site's AI for the draft and
 * Cloudinary for the files. Nothing is published until the operator approves
 * it in Admin › Reviews.
 */

type T = LocaleTexts<string>;
const COPY = {
  kicker: { en: 'After the trip', es: 'Después del viaje', de: 'Nach dem Ausflug', fr: 'Après la sortie' },
  title: {
    en: 'Tell Francia how it went',
    es: 'Cuéntale a Francia cómo te fue',
    de: 'Erzähl Francia, wie es war',
    fr: 'Racontez à Francia comment c’était',
  },
  lede: {
    en: 'Talk for a minute — like a voice note to the family group chat. We turn it into a review in the tone you pick. You see every word before it goes anywhere.',
    es: 'Habla un minuto, como un audio al grupo de WhatsApp de la familia. Lo convertimos en una reseña con el tono que elijas. Ves cada palabra antes de que se publique.',
    de: 'Sprich eine Minute lang – wie eine Sprachnachricht an die Familie. Wir machen daraus eine Bewertung im Ton deiner Wahl. Du siehst jedes Wort, bevor irgendetwas veröffentlicht wird.',
    fr: 'Parlez une minute — comme un vocal au groupe de la famille. On en fait un avis, dans le ton de votre choix. Vous relisez chaque mot avant que quoi que ce soit parte.',
  },
  step1: { en: 'Which trip?', es: '¿Qué excursión?', de: 'Welcher Ausflug?', fr: 'Quelle sortie ?' },
  anyTour: {
    en: 'Not sure / several of them',
    es: 'No sé / varias',
    de: 'Weiß nicht / mehrere',
    fr: 'Je ne sais plus / plusieurs',
  },
  stars: { en: 'Your stars', es: 'Tus estrellas', de: 'Deine Sterne', fr: 'Vos étoiles' },
  step2: { en: 'Say it (or type it)', es: 'Dilo (o escríbelo)', de: 'Sag es (oder tipp es)', fr: 'Dites-le (ou tapez-le)' },
  record: { en: 'Record', es: 'Grabar', de: 'Aufnehmen', fr: 'Enregistrer' },
  stop: { en: 'Stop', es: 'Parar', de: 'Stopp', fr: 'Stop' },
  transcribing: {
    en: 'Listening back…',
    es: 'Escuchando…',
    de: 'Hören gerade zu…',
    fr: 'On écoute…',
  },
  noMic: {
    en: 'Voice is not available here — typing works just as well.',
    es: 'Aquí no se puede grabar — escribir funciona igual de bien.',
    de: 'Sprache geht hier nicht – Tippen funktioniert genauso.',
    fr: 'Pas de micro ici — taper marche tout aussi bien.',
  },
  placeholder: {
    en: 'The guide was hilarious, the water was ridiculous, my sunburn is a souvenir…',
    es: 'El guía era un vacilón, el agua una locura, y la quemadura es mi souvenir…',
    de: 'Der Guide war super, das Wasser unfassbar, und ja, wir waren pünktlich – er auch, fast…',
    fr: 'Le guide était génial, l’eau irréelle, et pour une fois personne n’a râlé…',
  },
  tooShort: {
    en: 'A sentence or two more and we are there.',
    es: 'Una o dos frases más y listo.',
    de: 'Noch ein, zwei Sätze, dann passt es.',
    fr: 'Encore une phrase ou deux et c’est bon.',
  },
  step3: { en: 'Pick the voice', es: 'Elige el tono', de: 'Wähle den Ton', fr: 'Choisissez le ton' },
  write: { en: 'Write my review', es: 'Escribe mi reseña', de: 'Bewertung schreiben', fr: 'Écrire mon avis' },
  again: { en: 'Another take', es: 'Otra versión', de: 'Noch eine Version', fr: 'Une autre version' },
  writing: { en: 'Writing…', es: 'Escribiendo…', de: 'Schreibt…', fr: 'Ça écrit…' },
  draftLabel: {
    en: 'Your review — edit anything',
    es: 'Tu reseña — cambia lo que quieras',
    de: 'Deine Bewertung – ändere, was du willst',
    fr: 'Votre avis — modifiez tout ce que vous voulez',
  },
  skipAi: {
    en: 'Or use my own words as they are',
    es: 'O usar mis palabras tal cual',
    de: 'Oder meine Worte so lassen',
    fr: 'Ou garder mes mots tels quels',
  },
  step4: { en: 'Photos & clips', es: 'Fotos y videos', de: 'Fotos & Clips', fr: 'Photos & vidéos' },
  portrait: { en: 'Your face (optional)', es: 'Tu cara (opcional)', de: 'Dein Foto (optional)', fr: 'Votre photo (facultatif)' },
  media: {
    en: 'Photos and short videos from the day',
    es: 'Fotos y videos cortos del día',
    de: 'Fotos und kurze Videos vom Tag',
    fr: 'Photos et petites vidéos de la journée',
  },
  uploading: { en: 'Uploading…', es: 'Subiendo…', de: 'Lädt hoch…', fr: 'Envoi…' },
  noUpload: {
    en: 'Uploads are switched off on this site for now.',
    es: 'Las fotos están desactivadas en este sitio por ahora.',
    de: 'Uploads sind hier gerade abgeschaltet.',
    fr: 'L’envoi de photos est coupé pour l’instant.',
  },
  step5: { en: 'Who is writing?', es: '¿Quién escribe?', de: 'Wer schreibt?', fr: 'Qui écrit ?' },
  name: { en: 'Your name', es: 'Tu nombre', de: 'Dein Name', fr: 'Votre prénom' },
  nameHint: {
    en: 'Shown as first name and initial — “Jenna K.”',
    es: 'Se muestra como nombre e inicial — “Laura M.”',
    de: 'Angezeigt als Vorname und Initial – „Jonas W.“',
    fr: 'Affiché en prénom et initiale — « Camille D. »',
  },
  email: {
    en: 'Email (optional, never shown)',
    es: 'Correo (opcional, nunca se muestra)',
    de: 'E-Mail (optional, nie sichtbar)',
    fr: 'E-mail (facultatif, jamais affiché)',
  },
  consentArticle: {
    en: 'Francia may turn my story into a blog article (first name only).',
    es: 'Francia puede convertir mi historia en un artículo del blog (solo con mi nombre).',
    de: 'Francia darf aus meiner Geschichte einen Blogartikel machen (nur Vorname).',
    fr: 'Francia peut faire de mon histoire un article de blog (prénom seulement).',
  },
  consentMedia: {
    en: 'My photos and clips may appear on the site and its social pages.',
    es: 'Mis fotos y videos pueden salir en la web y en sus redes.',
    de: 'Meine Fotos und Clips dürfen auf der Website und in den sozialen Kanälen erscheinen.',
    fr: 'Mes photos et vidéos peuvent apparaître sur le site et ses réseaux.',
  },
  send: { en: 'Send it to Francia', es: 'Enviárselo a Francia', de: 'An Francia schicken', fr: 'Envoyer à Francia' },
  sending: { en: 'Sending…', es: 'Enviando…', de: 'Wird gesendet…', fr: 'Envoi…' },
  thanks: { en: 'Got it — thank you!', es: '¡Recibido — gracias!', de: 'Angekommen – danke!', fr: 'Bien reçu — merci !' },
  thanksPending: {
    en: 'Francia reads every review before it goes up, usually the same day (island time permitting).',
    es: 'Francia lee cada reseña antes de publicarla, normalmente el mismo día (si el “ahorita” lo permite).',
    de: 'Francia liest jede Bewertung, bevor sie online geht – meist am selben Tag (karibische Pünktlichkeit vorausgesetzt).',
    fr: 'Francia lit chaque avis avant de le publier, en général le jour même (heure caribéenne oblige).',
  },
  thanksArticle: {
    en: 'And your story is in the queue to become a blog article.',
    es: 'Y tu historia está en cola para convertirse en artículo.',
    de: 'Und deine Geschichte steht auf der Liste für einen Blogartikel.',
    fr: 'Et votre histoire est dans la file pour devenir un article.',
  },
  backHome: { en: 'Back to the beach', es: 'Volver a la playa', de: 'Zurück zum Strand', fr: 'Retour à la plage' },
  startError: {
    en: 'The studio could not open. Please try again in a moment.',
    es: 'No se pudo abrir el estudio. Intenta de nuevo en un momento.',
    de: 'Das Studio ließ sich nicht öffnen. Bitte gleich nochmal versuchen.',
    fr: 'Le studio ne s’ouvre pas. Réessayez dans un instant.',
  },
} satisfies Record<string, T>;

const STYLE_COPY: Record<ReviewStyle, { label: T; hint: T }> = {
  formal: {
    label: { en: 'Polished', es: 'Elegante', de: 'Seriös', fr: 'Soigné' },
    hint: {
      en: 'Warm, complete sentences.',
      es: 'Cálido y bien redactado.',
      de: 'Freundlich, ganze Sätze.',
      fr: 'Chaleureux, bien tourné.',
    },
  },
  funny: {
    label: { en: 'Funny', es: 'Con chiste', de: 'Mit Humor', fr: 'Drôle' },
    hint: {
      en: 'Your story, with a wink.',
      es: 'Tu historia, con vacilón.',
      de: 'Deine Geschichte, augenzwinkernd.',
      fr: 'Votre histoire, avec un clin d’œil.',
    },
  },
  business: {
    label: { en: 'Straight to the point', es: 'Al grano', de: 'Sachlich', fr: 'Droit au but' },
    hint: {
      en: 'Facts and a verdict.',
      es: 'Hechos y veredicto.',
      de: 'Fakten und Fazit.',
      fr: 'Des faits, un verdict.',
    },
  },
};

interface Upload {
  url: string;
  type: 'image' | 'video';
  thumbnail: string;
}

interface StudioSession {
  token: string;
  can: { transcribe: boolean; upload: boolean; compose: boolean };
}

/** Shrinks a phone photo before upload; anything the canvas cannot read goes as it is. */
const shrinkImage = async (file: File, max = 2048): Promise<Blob> => {
  if (!/^image\/(jpe?g|png|webp)$/i.test(file.type)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 3 * 1024 * 1024) return file;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.86));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
};

const MAX_RECORD_SECONDS = 180;

const Review: React.FC = () => {
  const { locale } = useI18n();
  const lang = (['en', 'es', 'de', 'fr'].includes(locale.slice(0, 2)) ? locale.slice(0, 2) : 'en') as Locale;
  const t = (key: keyof typeof COPY) => localeText(lang, COPY[key]);

  const [session, setSession] = useState<StudioSession | null>(null);
  const [startError, setStartError] = useState('');
  const [tours, setTours] = useState<Tour[]>([]);
  const [tourId, setTourId] = useState<number | ''>('');
  const [rating, setRating] = useState(5);
  const [transcript, setTranscript] = useState('');
  const [style, setStyle] = useState<ReviewStyle>('funny');
  const [draft, setDraft] = useState('');
  const [composing, setComposing] = useState(false);
  const [portrait, setPortrait] = useState<Upload | null>(null);
  const [media, setMedia] = useState<Upload[]>([]);
  const [uploading, setUploading] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [consentArticle, setConsentArticle] = useState(true);
  const [consentMedia, setConsentMedia] = useState(true);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ pending: boolean; articleQueued: boolean } | null>(null);
  const [error, setError] = useState('');

  // ── recorder (always Whisper on the Worker: same result on every phone) ──
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const streamRef = useRef<MediaStream | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const chunksRef = useRef<Float32Array[]>([]);
  const timerRef = useRef<number | null>(null);
  const transcriptRef = useRef(transcript);
  transcriptRef.current = transcript;

  useEffect(() => {
    let cancelled = false;
    getTours(lang)
      .then((list) => !cancelled && setTours(list))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [lang]);

  const call = useCallback(
    async (body: Record<string, unknown>, current: StudioSession | null = session) => {
      const response = await fetch('/api/review', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(current ? { 'X-Review-Session': current.token } : {}),
          // An operator testing the studio gets their review approved at once.
          ...(getAdminPassword() ? { 'X-Admin-Password': getAdminPassword() as string } : {}),
        },
        body: JSON.stringify(body),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || (response.ok ? '' : `HTTP ${response.status}`));
      return data;
    },
    [session]
  );

  useEffect(() => {
    let cancelled = false;
    call({ action: 'start' }, null)
      .then((data) => {
        if (!cancelled) setSession({ token: data.session, can: data.can });
      })
      .catch((e) => !cancelled && setStartError(e instanceof Error && e.message ? e.message : t('startError')));
    return () => {
      cancelled = true;
    };
    // Once per visit: a new session per mount is what the rate limit counts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const releaseRecorder = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    processorRef.current?.disconnect();
    processorRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    void contextRef.current?.close().catch(() => undefined);
  };

  useEffect(() => () => releaseRecorder(), []);

  const stopRecording = useCallback(async () => {
    const rate = contextRef.current?.sampleRate || 48000;
    const chunks = chunksRef.current;
    releaseRecorder();
    contextRef.current = null;
    chunksRef.current = [];
    setRecording(false);
    if (!chunks.length) return;
    setTranscribing(true);
    setError('');
    try {
      const audio = await blobToBase64(encodeWav(chunks, rate));
      const data = await call({ action: 'transcribe', audio, language: lang });
      if (data.text) setTranscript([transcriptRef.current.trim(), String(data.text).trim()].filter(Boolean).join(' '));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setTranscribing(false);
    }
  }, [call, lang]);

  const startRecording = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
      });
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      const context: AudioContext = new Ctx();
      await context.resume().catch(() => undefined);
      const source = context.createMediaStreamSource(stream);
      const processor = context.createScriptProcessor(4096, 1, 1);
      chunksRef.current = [];
      processor.onaudioprocess = (event) => {
        chunksRef.current.push(new Float32Array(event.inputBuffer.getChannelData(0)));
      };
      source.connect(processor);
      processor.connect(context.destination);
      streamRef.current = stream;
      contextRef.current = context;
      processorRef.current = processor;
      setSeconds(0);
      setRecording(true);
      const started = Date.now();
      timerRef.current = window.setInterval(() => {
        const elapsed = Math.floor((Date.now() - started) / 1000);
        setSeconds(elapsed);
        if (elapsed >= MAX_RECORD_SECONDS) void stopRecording();
      }, 500);
    } catch {
      releaseRecorder();
      setError(t('noMic'));
    }
  };

  const canRecord =
    typeof window !== 'undefined' &&
    !!navigator.mediaDevices?.getUserMedia &&
    !!(window.AudioContext || (window as any).webkitAudioContext) &&
    !!session?.can.transcribe;

  const tour = tours.find((item) => item.id === tourId);
  const enoughWords = wordCount(transcript) >= MIN_TRANSCRIPT_WORDS;

  const compose = async () => {
    if (!enoughWords || composing) return;
    setComposing(true);
    setError('');
    try {
      const data = await call({
        action: 'compose',
        transcript,
        style,
        rating,
        language: lang,
        tourTitle: tour?.title ?? '',
      });
      setDraft(String(data.review || ''));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setComposing(false);
    }
  };

  const uploadFile = async (file: File, kind: 'portrait' | 'media'): Promise<Upload | null> => {
    if (!session) return null;
    const form = new FormData();
    const body = file.type.startsWith('image/') ? await shrinkImage(file) : file;
    form.append('file', body, file.name);
    form.append('kind', kind);
    const response = await fetch('/api/review', {
      method: 'POST',
      headers: { 'X-Review-Session': session.token },
      body: form,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || `HTTP ${response.status}`);
    return { url: data.url, type: data.type, thumbnail: data.thumbnail || reviewThumbnail(data.url) };
  };

  const onFiles = async (files: FileList | null, kind: 'portrait' | 'media') => {
    if (!files?.length) return;
    setError('');
    const list = Array.from(files).slice(0, kind === 'portrait' ? 1 : REVIEW_LIMITS.media - media.length);
    setUploading((n) => n + list.length);
    for (const file of list) {
      try {
        const result = await uploadFile(file, kind);
        if (result) {
          if (kind === 'portrait') setPortrait(result);
          else setMedia((current) => [...current, result].slice(0, REVIEW_LIMITS.media));
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setUploading((n) => n - 1);
      }
    }
  };

  const finalText = draft.trim() || transcript.trim();
  const canSend = !!session && !!name.trim() && wordCount(finalText) >= 2 && !sending && uploading === 0;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSend) return;
    setSending(true);
    setError('');
    try {
      const data = await call({
        action: 'submit',
        name: name.trim(),
        email: email.trim(),
        review: finalText,
        rating,
        style: draft.trim() ? style : undefined,
        language: lang,
        transcript,
        tourId: tour?.id,
        tourTitle: tour?.title,
        portrait: portrait?.url,
        media: media.map((item) => item.url),
        consent: { article: consentArticle, media: consentMedia },
      });
      setDone({ pending: Boolean(data.pending), articleQueued: Boolean(data.articleQueued) });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSending(false);
    }
  };

  const stepTitle = (n: number, text: string) => (
    <h2 className="flex items-center gap-3 font-display text-xl text-ink md:text-2xl">
      <span className="ticket-number" aria-hidden="true">
        {n}
      </span>
      {text}
    </h2>
  );

  if (done) {
    return (
      <section className="section-shell pb-16 pt-28 md:pb-24 md:pt-36">
        <div className="studio-card mx-auto max-w-xl text-center">
          <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-jungle text-3xl text-white">
            <FaCheck aria-hidden="true" />
          </span>
          <h1 className="display-md text-ink">{t('thanks')}</h1>
          {done.pending && <p className="lede mt-3">{t('thanksPending')}</p>}
          {done.articleQueued && <p className="hand-note mt-4 text-hibiscus">{t('thanksArticle')}</p>}
          <Link to="/" className="tropical-button mt-8 inline-flex">
            {t('backHome')}
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="section-shell pb-12 pt-28 md:pb-16 md:pt-36">
      <header className="mx-auto max-w-2xl text-center">
        <p className="kicker">{t('kicker')}</p>
        <h1 className="display-lg mt-2 text-ink">{t('title')}</h1>
        <p className="lede mx-auto mt-4">{t('lede')}</p>
      </header>

      {startError && (
        <p role="alert" className="mx-auto mt-8 max-w-xl rounded-2xl bg-hibiscus-light/60 p-4 text-center text-ink">
          {startError}
        </p>
      )}

      <form onSubmit={submit} className="mx-auto mt-10 grid max-w-2xl gap-6">
        {/* 1 · which trip, how many stars */}
        <div className="studio-card grid gap-4">
          {stepTitle(1, t('step1'))}
          <select
            value={tourId}
            onChange={(event) => setTourId(event.target.value ? Number(event.target.value) : '')}
            className="studio-input"
          >
            <option value="">{t('anyTour')}</option>
            {tours.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
          <div>
            <p className="mb-1 text-sm font-semibold text-ink-soft">{t('stars')}</p>
            <div className="flex gap-1" role="radiogroup" aria-label={t('stars')}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={rating === n}
                  aria-label={`${n}`}
                  onClick={() => setRating(n)}
                  className="p-1 text-3xl text-mango transition-transform active:scale-90"
                >
                  {n <= rating ? <FaStar aria-hidden="true" /> : <FaRegStar aria-hidden="true" />}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 2 · talk or type */}
        <div className="studio-card grid gap-4">
          {stepTitle(2, t('step2'))}
          {canRecord ? (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => (recording ? void stopRecording() : void startRecording())}
                disabled={transcribing}
                className={recording ? 'btn-ink inline-flex items-center gap-2' : 'tropical-button inline-flex items-center gap-2'}
              >
                {recording ? <FaStop aria-hidden="true" /> : <FaMicrophone aria-hidden="true" />}
                {recording ? `${t('stop')} · ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : t('record')}
              </button>
              {recording && <span className="rec-dot" aria-hidden="true" />}
              {transcribing && <span className="text-sm text-ink-soft">{t('transcribing')}</span>}
            </div>
          ) : (
            session && <p className="text-sm text-ink-soft">{t('noMic')}</p>
          )}
          <textarea
            value={transcript}
            onChange={(event) => setTranscript(event.target.value.slice(0, REVIEW_LIMITS.transcript))}
            rows={5}
            placeholder={t('placeholder')}
            className="studio-input"
          />
          {transcript && !enoughWords && <p className="text-sm text-ink-soft">{t('tooShort')}</p>}
        </div>

        {/* 3 · the voice */}
        <div className="studio-card grid gap-4">
          {stepTitle(3, t('step3'))}
          <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label={t('step3')}>
            {REVIEW_STYLES.map((item) => (
              <button
                key={item}
                type="button"
                role="radio"
                aria-checked={style === item}
                onClick={() => setStyle(item)}
                className={`studio-choice ${style === item ? 'studio-choice-on' : ''}`}
              >
                <span className="block font-semibold">{localeText(lang, STYLE_COPY[item].label)}</span>
                <span className="block text-xs opacity-80">{localeText(lang, STYLE_COPY[item].hint)}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => void compose()}
            disabled={!enoughWords || composing || !session}
            className="tropical-button inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <FaMagic aria-hidden="true" />
            {composing ? t('writing') : draft ? t('again') : t('write')}
          </button>
          {draft && (
            <label className="grid gap-1">
              <span className="text-sm font-semibold text-ink-soft">{t('draftLabel')}</span>
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value.slice(0, REVIEW_LIMITS.review))}
                rows={6}
                className="studio-input"
              />
            </label>
          )}
          {!draft && enoughWords && <p className="text-xs text-ink-soft">{t('skipAi')} ↓</p>}
        </div>

        {/* 4 · photos */}
        <div className="studio-card grid gap-4">
          {stepTitle(4, t('step4'))}
          {session && !session.can.upload ? (
            <p className="text-sm text-ink-soft">{t('noUpload')}</p>
          ) : (
            <>
              <div className="flex items-center gap-4">
                <label className="studio-drop h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-full">
                  {portrait ? (
                    <img src={portrait.thumbnail} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <FaCamera aria-hidden="true" className="text-xl" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => void onFiles(event.target.files, 'portrait')}
                  />
                </label>
                <span className="text-sm text-ink-soft">{t('portrait')}</span>
              </div>
              <div>
                <p className="mb-2 text-sm text-ink-soft">{t('media')}</p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {media.map((item) => (
                    <div key={item.url} className="relative aspect-square overflow-hidden rounded-xl bg-paper-deep">
                      <img src={item.thumbnail} alt="" className="h-full w-full object-cover" loading="lazy" />
                      {item.type === 'video' && (
                        <span className="absolute bottom-1 left-1 rounded bg-ink/80 px-1 text-[10px] text-white">▶</span>
                      )}
                      <button
                        type="button"
                        onClick={() => setMedia((current) => current.filter((m) => m.url !== item.url))}
                        className="absolute right-1 top-1 rounded-full bg-ink/70 p-1 text-white"
                        aria-label="✕"
                      >
                        <FaTimes aria-hidden="true" className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  {media.length < REVIEW_LIMITS.media && (
                    <label className="studio-drop aspect-square cursor-pointer rounded-xl">
                      <FaCamera aria-hidden="true" className="text-xl" />
                      <span className="mt-1 text-xs">+</span>
                      <input
                        type="file"
                        accept="image/*,video/*"
                        multiple
                        className="sr-only"
                        onChange={(event) => void onFiles(event.target.files, 'media')}
                      />
                    </label>
                  )}
                </div>
                {uploading > 0 && <p className="mt-2 text-sm text-ink-soft">{t('uploading')}</p>}
              </div>
            </>
          )}
        </div>

        {/* 5 · who, consent, send */}
        <div className="studio-card grid gap-4">
          {stepTitle(5, t('step5'))}
          <label className="grid gap-1">
            <span className="text-sm font-semibold text-ink-soft">{t('name')}</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value.slice(0, REVIEW_LIMITS.name))}
              autoComplete="given-name"
              className="studio-input"
              required
            />
            <span className="text-xs text-ink-light">{t('nameHint')}</span>
          </label>
          <label className="grid gap-1">
            <span className="text-sm font-semibold text-ink-soft">{t('email')}</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value.slice(0, REVIEW_LIMITS.email))}
              autoComplete="email"
              className="studio-input"
            />
          </label>
          <label className="flex items-start gap-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={consentArticle}
              onChange={(event) => setConsentArticle(event.target.checked)}
              className="mt-1 h-4 w-4 accent-lagoon"
            />
            {t('consentArticle')}
          </label>
          <label className="flex items-start gap-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={consentMedia}
              onChange={(event) => setConsentMedia(event.target.checked)}
              className="mt-1 h-4 w-4 accent-lagoon"
            />
            {t('consentMedia')}
          </label>
          {error && (
            <p role="alert" className="rounded-xl bg-hibiscus-light/60 p-3 text-sm text-ink">
              {error}
            </p>
          )}
          <button type="submit" disabled={!canSend} className="tropical-button justify-center disabled:opacity-50">
            {sending ? t('sending') : t('send')}
          </button>
        </div>
      </form>
    </section>
  );
};

export default Review;
