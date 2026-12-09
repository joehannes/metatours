/**
 * The schedule for automatic blog articles, as saved under Admin › Blog ›
 * Automation (KV key `blog-automation`), and the rules for when one is due.
 * The writer itself is worker/blogAutomation.ts.
 *
 * Times are the site's own (Dominican Republic, UTC−4, no daylight saving).
 *
 * Ported from bavaro.tours.
 */
import { DEFAULT_TRAVELER_REGIONS, TRAVELER_REGIONS } from './travelerPersonas';

export type BlogAutomationStyle = 'traveler-story' | 'editorial' | 'mixed';
export type BlogAutomationStatus = 'never' | 'running' | 'success' | 'failed';

export interface BlogAutomationConfig {
  enabled: boolean;
  intervalHours: 6 | 12 | 24;
  /** Site hour (0–23) after which the daily article may be written. */
  publishHour: number;
  /** Publish straight away, or keep each new article hidden for review. */
  autoPublish: boolean;
  style: BlogAutomationStyle;
  /** Where the composite narrators of traveller stories come from. */
  regions: string[];
  lastStatus: BlogAutomationStatus;
  lastRunStartedAt: string | null;
  lastRunAt: string | null;
  lastError: string;
  lastArticleTitle: string;
  lastTourTitle: string;
  lastProvider: string;
  lastModel: string;
  lastTraveler: string;
  recentTravelers: string[];
  failedAttempts: number;
  runCount: number;
}

export const SITE_UTC_OFFSET_HOURS = -4;
export const DEFAULT_BLOG_AUTOMATION_CONFIG: BlogAutomationConfig = {
  enabled: true,
  intervalHours: 24,
  publishHour: 8,
  autoPublish: true,
  style: "traveler-story",
  regions: [...DEFAULT_TRAVELER_REGIONS],
  lastStatus: "never",
  lastRunStartedAt: null,
  lastRunAt: null,
  lastError: "",
  lastArticleTitle: "",
  lastTourTitle: "",
  lastProvider: "",
  lastModel: "",
  lastTraveler: "",
  recentTravelers: [],
  failedAttempts: 0,
  runCount: 0
};
const REGION_IDS = new Set<string>(TRAVELER_REGIONS.map((region) => region.id));
const text = (value: unknown): string => typeof value === "string" ? value : "";
export const normalizeBlogAutomationConfig = (value: unknown): BlogAutomationConfig => {
  const record: any = value && typeof value === "object" ? value : {};
  const intervalHours = record.intervalHours === 6 || record.intervalHours === 12 || record.intervalHours === 24 ? record.intervalHours : DEFAULT_BLOG_AUTOMATION_CONFIG.intervalHours;
  const lastStatus = record.lastStatus === "running" || record.lastStatus === "success" || record.lastStatus === "failed" ? record.lastStatus : "never";
  const style = record.style === "editorial" || record.style === "mixed" || record.style === "traveler-story" ? record.style : DEFAULT_BLOG_AUTOMATION_CONFIG.style;
  const regions = Array.isArray(record.regions) ? record.regions.filter((id: unknown) => REGION_IDS.has(String(id))) : [];
  const publishHour = Number(record.publishHour);
  return {
    ...DEFAULT_BLOG_AUTOMATION_CONFIG,
    enabled: typeof record.enabled === "boolean" ? record.enabled : DEFAULT_BLOG_AUTOMATION_CONFIG.enabled,
    intervalHours,
    publishHour: Number.isInteger(publishHour) && publishHour >= 0 && publishHour <= 23 ? publishHour : DEFAULT_BLOG_AUTOMATION_CONFIG.publishHour,
    autoPublish: typeof record.autoPublish === "boolean" ? record.autoPublish : DEFAULT_BLOG_AUTOMATION_CONFIG.autoPublish,
    style,
    regions: regions.length ? [...new Set(regions)] : [...DEFAULT_TRAVELER_REGIONS],
    lastStatus,
    lastRunStartedAt: typeof record.lastRunStartedAt === "string" ? record.lastRunStartedAt : null,
    lastRunAt: typeof record.lastRunAt === "string" ? record.lastRunAt : null,
    lastError: text(record.lastError),
    lastArticleTitle: text(record.lastArticleTitle),
    lastTourTitle: text(record.lastTourTitle),
    lastProvider: text(record.lastProvider),
    lastModel: text(record.lastModel),
    lastTraveler: text(record.lastTraveler),
    recentTravelers: Array.isArray(record.recentTravelers) ? record.recentTravelers.filter((key: unknown): key is string => typeof key === "string").slice(0, 12) : [],
    failedAttempts: Number.isSafeInteger(record.failedAttempts) && Number(record.failedAttempts) > 0 ? Number(record.failedAttempts) : 0,
    runCount: Number.isSafeInteger(record.runCount) && Number(record.runCount) > 0 ? Number(record.runCount) : 0
  };
};
export const siteDay = (time: number): string => new Date(time + SITE_UTC_OFFSET_HOURS * 3_600_000).toISOString().slice(0, 10);
export const siteHour = (time: number): number => new Date(time + SITE_UTC_OFFSET_HOURS * 3_600_000).getUTCHours();
export const MAX_ATTEMPTS_PER_PERIOD = 3;
const STALE_RUN_MS = 30 * 60 * 1000;
export const isAutomationDue = (config: BlogAutomationConfig, now: number): boolean => {
  if (!config.enabled) return false;
  const started = config.lastRunStartedAt ? Date.parse(config.lastRunStartedAt) : NaN;
  if (config.lastStatus === "running" && Number.isFinite(started) && now - started < STALE_RUN_MS) return false;
  const lastSuccess = config.lastRunAt ? Date.parse(config.lastRunAt) : NaN;
  const failedRecently = config.lastStatus === "failed" && Number.isFinite(started);
  if (failedRecently && now - started < 55 * 60 * 1000) return false;
  if (config.intervalHours === 24) {
    const today = siteDay(now);
    if (siteHour(now) < config.publishHour) return false;
    if (Number.isFinite(lastSuccess) && siteDay(lastSuccess) === today) return false;
    if (failedRecently && siteDay(started) === today && config.failedAttempts >= MAX_ATTEMPTS_PER_PERIOD) return false;
    return true;
  }
  const interval = config.intervalHours * 3_600_000;
  if (Number.isFinite(lastSuccess) && now - lastSuccess < interval - 5 * 60 * 1000) return false;
  if (failedRecently && config.failedAttempts >= MAX_ATTEMPTS_PER_PERIOD && now - started < interval) return false;
  return true;
};
export const nextAutomationRun = (config: BlogAutomationConfig, now: number): number | null => {
  if (!config.enabled) return null;
  if (isAutomationDue(config, now)) return now;
  for (let hour = 1; hour <= 48; hour += 1) {
    const at = Math.floor(now / 3_600_000) * 3_600_000 + hour * 3_600_000;
    if (isAutomationDue(config, at)) return at;
  }
  return null;
};
