/**
 * The guest review studio's shared rules: styles, languages, limits and the
 * public shape of a review. Used by functions/api/review.ts (the studio),
 * functions/api/data.ts (what the public may read) and
 * worker/reviewArticles.ts (turning a review into an article).
 *
 * Ported from bavaro.tours.
 */
export const REVIEW_STYLES = ["formal", "funny", "business"] as const;
export type ReviewStyle = (typeof REVIEW_STYLES)[number];
export const isReviewStyle = (value: unknown): value is ReviewStyle =>
  typeof value === "string" && (REVIEW_STYLES as readonly string[]).includes(value);
export const REVIEW_LOCALES = ["en", "es", "fr", "de"] as const;
export type ReviewLocale = (typeof REVIEW_LOCALES)[number];
export const isReviewLocale = (value: unknown): value is ReviewLocale =>
  typeof value === "string" && (REVIEW_LOCALES as readonly string[]).includes(value);
export const REVIEW_LIMITS = {
  name: 80,
  email: 160,
  /** The finished review: a card, not an essay. */
  review: 1200,
  /** What the guest said: three minutes of talking is about 450 words. */
  transcript: 6000,
  /** Minutes of audio Whisper will transcribe for one review. */
  audioSeconds: 8 * 60,
  /** AI drafts of the review per session ("try again" included). */
  composes: 12,
  /** Files per session: one portrait plus the day's photos and videos. */
  uploads: 13,
  media: 12,
  /** Images are shrunk in the browser first, so this is generous. */
  imageBytes: 12 * 1024 * 1024,
  /** A Worker buffers the upload; a short phone clip fits, a whole film does not. */
  videoBytes: 45 * 1024 * 1024,
  /** Review sessions one address may open per day. */
  sessionsPerDay: 12
};
export const PUBLIC_REVIEW_FIELDS = [
  "id",
  "name",
  "review",
  "rating",
  "profileImage",
  "createdAt",
  "approved",
  "style",
  "tourId",
  "tourTitle"
];
const capitalise = (word: string) => word.split("-").map((part) => part ? part.charAt(0).toLocaleUpperCase() + part.slice(1) : part).join("-");
export const abbreviateName = (fullName: string): string => {
  const words = fullName.replace(/[^\p{L}\p{M}'’\-\s]/gu, " ").split(/\s+/).map((word) => word.replace(/^['’\-]+|['’\-]+$/g, "")).filter(Boolean);
  if (!words.length) return "";
  const first = capitalise(words[0]);
  if (words.length === 1) return first;
  const initial = words[words.length - 1].charAt(0).toLocaleUpperCase();
  return `${first} ${initial}.`;
};
const CLOUDINARY_UPLOAD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/(?:image|video)\/upload\/)(.*)$/i;
export const reviewThumbnail = (url: string, size = 320): string => {
  const match = CLOUDINARY_UPLOAD.exec(url);
  if (!match) return url;
  const [, base, rest] = match;
  if (/^c_fill,g_auto/.test(rest)) return url;
  const transform = `c_fill,g_auto,w_${size},h_${size},q_auto,f_auto`;
  if (/\/video\/upload\/$/i.test(base)) {
    return `${base}so_auto,${transform}/${rest.replace(/\.[a-z0-9]+$/i, ".jpg")}`;
  }
  return `${base}${transform}/${rest}`;
};
export const MIN_TRANSCRIPT_WORDS = 4;
export const wordCount = (text: string): number => (text.trim().match(/\S+/g) ?? []).length;

