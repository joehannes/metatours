/**
 * A guest's review, turned into a first-person blog article — with their
 * consent, from what they actually said (functions/api/review.ts), in all
 * four languages. Their own photos illustrate it when they allowed that,
 * otherwise the shared image pool does.
 *
 * Jobs wait in KV (`review-article-queue`). The hourly cron writes one at a
 * time, retrying a failure up to three times; the admin can also write one
 * immediately from Admin › Reviews.
 *
 * Ported from bavaro.tours.
 */
import { generateAutomationText } from '../functions/api/ai';
import { loadTestimonials, type Testimonial } from '../functions/api/testimonials';
import { siteDay } from '../shared/blogAutomation';
import { abbreviateName, isReviewLocale, wordCount } from '../shared/guestReview';
import {
  type ArticleImage,
  type ArticleRecord,
  type AutomationTour,
  createLocaleRecord,
  editionPrompt,
  kvFor,
  LANGUAGE_NAME,
  type Locale,
  LOCALES,
  normalize,
  parseArticle,
  type ParsedArticle,
  photoInstructions,
  pickImages,
  readConfig,
  readImageCatalog,
  readTours,
  topicForTour,
  writeArticles,
} from './blogAutomation';

type Env = Record<string, any>;

export interface ReviewArticleJob {
  id: string;
  status: 'waiting' | 'writing' | 'done' | 'failed';
  queuedAt: string;
  attempts: number;
  startedAt?: string;
  finishedAt?: string;
  error?: string;
  articleId?: string;
  slug?: string;
  title?: string;
  visible?: boolean;
}

export const REVIEW_QUEUE_KEY = "review-article-queue";
export const MIN_ARTICLE_WORDS = 25;
const MAX_ATTEMPTS = 3;
const STALE_MS = 30 * 60 * 1000;
export const readQueue = async (env: Env): Promise<ReviewArticleJob[]> => {
  const raw = await kvFor(env).get(REVIEW_QUEUE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.jobs) ? parsed.jobs : [];
  } catch {
    return [];
  }
};
const writeQueue = async (env: Env, jobs: ReviewArticleJob[]) => kvFor(env).put(REVIEW_QUEUE_KEY, JSON.stringify({ jobs: jobs.slice(0, 300) }));
const updateJob = async (env: Env, id: string, patch: Partial<ReviewArticleJob>) => {
  const jobs = await readQueue(env);
  const next = jobs.map((job) => job.id === id ? { ...job, ...patch } : job);
  await writeQueue(env, next);
  return next.find((job) => job.id === id);
};
export const enqueueReviewArticle = async (env: Env, id: string, now = Date.now()): Promise<void> => {
  const jobs = await readQueue(env);
  if (jobs.some((job) => job.id === id)) return;
  await writeQueue(env, [{ id, status: "waiting", queuedAt: new Date(now).toISOString(), attempts: 0 }, ...jobs]);
};
export const articleBlocker = (review: Testimonial | undefined): string => {
  if (!review) return "The review was deleted.";
  if (review.consent?.article !== true) return "The guest did not allow an article.";
  if (review.approved === false) return "Waiting for the review to be approved.";
  if (wordCount(review.transcript || review.review || "") < MIN_ARTICLE_WORDS) {
    return "The guest said too little to write an article from.";
  }
  return "";
};
const guestMediaImages = (review: Testimonial): ArticleImage[] => {
  if (review.consent?.media !== true) return [];
  const media = (Array.isArray(review.media) ? review.media : []).filter(
    (item): item is { url: string; type: "image" | "video" } => !!item && typeof item.url === "string" && /^https:\/\//i.test(item.url)
  );
  const photos = media.filter((item) => item.type === "image").slice(0, 5);
  const videos = media.filter((item) => item.type === "video").slice(0, 2);
  return [
    ...photos.map((item, index) => ({
      url: item.url,
      description: `Photo ${index + 1} taken by the guest on the day (content unknown — describe it only in general terms)`
    })),
    ...videos.map((item, index) => ({
      url: item.url,
      description: `A short video clip ${index + 1} the guest filmed on the day (content unknown)`
    }))
  ];
};
const guestStoryPrompt = (
  review: Testimonial,
  displayName: string,
  tour: AutomationTour | null,
  images: ArticleImage[],
  source: Locale
): string => {
  const language = LANGUAGE_NAME[source];
  const said = (review.transcript || review.review || "").trim();
  return `Write a blog article for a real tour operator in Punta Cana, Dominican Republic, from what a real guest told us about their day. The guest agreed to have their account turned into an article.

Write it in ${language}.

THE GUEST
Name to use: ${displayName} — never any other name, surname or initial for them.
Their rating: ${review.rating}/5
Their short review (already published with their approval): ${review.review}

WHAT THEY SAID (transcribed speech: expect filler words, repetition and the odd misheard word)
"""
${said}
"""

THE TOUR (operator's verified description — the limit of what is known about it)
${tour ? `Tour name: ${tour.title}
Operator description: ${tour.description || "No further itinerary details were supplied."}` : "The guest did not say which tour. Keep the piece about their day as they told it, without naming a specific excursion."}

HOW TO WRITE IT
- First person, as ${displayName}. Their account is the spine of the article: keep every real experience, opinion and moment they mentioned, in the order that makes the day flow, and keep their verdict exactly as positive or critical as they gave it. Keep one or two of their own best phrases, lightly tidied.
- Enhance and extend around it: set the scene, slow down the moments they mentioned, describe what such a day is like, add general Dominican and Caribbean context that is clearly general, and practical advice that follows from what they experienced.
- NEVER present something as having happened to them unless they said it. No invented people, conversations, mishaps or highlights. No invented tour facts: no prices, durations, pickup times, inclusions, menus, age or height limits, safety promises. Guides or staff they named by first name may be kept; nobody else is named — companions are "my wife", "our kids", "my friends".
- Nothing personal beyond what they said: no surname, no home address, no contact details, no ages unless they gave them.
- No advertising voice, no star counts, no "book now". No hashtags. Do not mention AI, transcripts, prompts or these instructions.
- About 600 to 900 words in BODY, short paragraphs that read well on a phone. End BODY with a short section headed (in ${language}) like "What I would tell a friend", with 3 to 5 practical bullets drawn from their experience.

PHOTOS
${photoInstructions(images)}

OUTPUT — return only these labels, in this order, then the finished article:
TITLE: <specific, human title — not a slogan>
TRAVELLERS: <one line: ${displayName} and who they travelled with, only as far as they said it>
CAPTION: <one sentence, at most 25 words>
TAGS: <4 to 6 concise lowercase subject tags, comma-separated>
PRELUDE: <2 to 3 opening sentences in their voice>
BODY:
<the article in Markdown>`;
};
const writeGuestArticle = async (env: Env, review: Testimonial, now: Date) => {
  const displayName = abbreviateName(review.name) || "A guest";
  const source = isReviewLocale(review.language) ? review.language : "en";
  const tours = await readTours(env, "en");
  const tour = (typeof review.tourId === "number" ? tours.find((entry) => entry.id === review.tourId) : undefined) ?? (review.tourTitle ? tours.find((entry) => normalize(entry.title) === normalize(String(review.tourTitle))) : undefined) ?? null;
  let images = guestMediaImages(review);
  if (!images.length && tour) {
    images = pickImages(await readImageCatalog(env).catch(() => []), tour, "", topicForTour(tour), now.getTime() % 997);
  }
  const first = parseArticle(
    (await generateAutomationText(env, guestStoryPrompt(review, displayName, tour, images, source), 3600)).text,
    false
  );
  if (!first.travelers) first.travelers = displayName;
  const voice = `It is a first-person account by a real guest, ${displayName}. Keep the first person, the name exactly as "${displayName}", their opinions and their verdict; only the language changes.`;
  const editions = { [source]: first } as Record<Locale, ParsedArticle>;
  for (const locale of LOCALES) {
    if (locale === source) continue;
    const result = await generateAutomationText(env, editionPrompt(first, source, locale, "traveler-story", null, voice), 3600);
    const edition = parseArticle(result.text, false);
    if (normalize(`${edition.title} ${edition.body}`) === normalize(`${first.title} ${first.body}`)) {
      throw new Error(`The AI returned the ${source.toUpperCase()} text instead of a ${locale.toUpperCase()} edition.`);
    }
    if (!edition.travelers) edition.travelers = first.travelers;
    editions[locale] = edition;
  }
  const localized = {} as Record<Locale, AutomationTour[]>;
  for (const locale of LOCALES) localized[locale] = locale === "en" ? tours : await readTours(env, locale).catch(() => []);
  const tourTitleIn = (locale: Locale) => tour ? localized[locale].find((entry) => entry.id === tour.id)?.title || tour.title : "";
  const visible = (await readConfig(kvFor(env))).autoPublish;
  const id = `guest-${now.getTime()}-${crypto.randomUUID().slice(0, 8)}`;
  const records = {} as Record<Locale, ArticleRecord>;
  for (const locale of LOCALES) {
    const record = createLocaleRecord(
      editions[locale],
      locale,
      tourTitleIn(locale),
      tour?.id ?? 0,
      id,
      siteDay(now.getTime()),
      images,
      visible,
      { kind: "guest-story", testimonialId: review.id }
    );
    records[locale] = tour ? record : { ...record, relatedTourIds: [] };
  }
  await writeArticles(env, records);
  return { articleId: id, slug: records.en.slug, title: editions.en.title, visible };
};
export const writeReviewArticleNow = async (env: Env, id: string, now = Date.now()) => {
  const reviews = await loadTestimonials(env);
  const review = reviews.find((entry) => entry.id === id);
  const blocker = articleBlocker(review);
  if (blocker) throw new Error(blocker);
  const jobs = await readQueue(env);
  const existing = jobs.find((job) => job.id === id);
  if (existing?.status === "writing" && existing.startedAt && now - Date.parse(existing.startedAt) < STALE_MS) {
    throw new Error("This article is already being written. Give it a few minutes.");
  }
  if (!existing) await enqueueReviewArticle(env, id, now);
  const attempts = (existing?.attempts ?? 0) + 1;
  await updateJob(env, id, { status: "writing", startedAt: new Date(now).toISOString(), attempts, error: "" });
  try {
    const result = await writeGuestArticle(env, review as Testimonial, new Date(now));
    return await updateJob(env, id, {
      status: "done",
      finishedAt: (new Date()).toISOString(),
      error: "",
      ...result
    });
  } catch (error) {
    const message = (error instanceof Error ? error.message : String(error)).slice(0, 1200);
    await updateJob(env, id, { status: "failed", finishedAt: (new Date()).toISOString(), error: message });
    throw new Error(message);
  }
};
export const runScheduledReviewArticles = async (env: Env, now = Date.now()): Promise<void> => {
  const jobs = await readQueue(env);
  if (!jobs.length) return;
  const reviews = await loadTestimonials(env);
  const byId = new Map(reviews.map((review) => [review.id, review]));
  const live = jobs.filter((job) => byId.has(job.id));
  if (live.length !== jobs.length) await writeQueue(env, live);
  const candidates = [...live].reverse().filter((job) => {
    if (articleBlocker(byId.get(job.id))) return false;
    if (job.status === "waiting") return true;
    if (job.status === "failed") return job.attempts < MAX_ATTEMPTS;
    if (job.status === "writing") return !job.startedAt || now - Date.parse(job.startedAt) > STALE_MS;
    return false;
  });
  const next = candidates[0];
  if (!next) return;
  try {
    await writeReviewArticleNow(env, next.id, now);
  } catch (error) {
    console.error("[review articles] Could not write the article:", error instanceof Error ? error.message : error);
  }
};
