import React, { useCallback, useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { FaRobot, FaPlay, FaSave } from 'react-icons/fa';
import { apiPost } from '../../services/apiClient';
import { adminText } from '../../edt/adminUpload';
import { adminLang } from '../../lib/adminNav';
import { TRAVELER_REGIONS } from '../../../shared/travelerPersonas';
import type { BlogAutomationConfig, BlogAutomationStyle } from '../../../shared/blogAutomation';

/**
 * Admin › Blog › Automation — the robot that writes an article on a schedule.
 *
 * Ported from bavaro.tours. Each run picks the next tour, invents a plausible
 * traveller (where they are from, who they came with) and writes their story
 * in all four languages, with pictures from the image pool. The schedule runs
 * from the Worker's hourly cron; "Write one now" runs it immediately.
 */

interface AutomationResponse {
  ok: boolean;
  error?: string;
  config?: BlogAutomationConfig;
  nextRunAt?: string | null;
  next?: { kind: string; tour: string; summary: string } | null;
  planError?: string;
}

const when = (iso: string | null | undefined, locale: string) =>
  iso ? new Date(iso).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' }) : '—';

const BlogAutomationAdmin: React.FC = () => {
  const intl = useIntl();
  const lang = adminLang(intl.locale);
  const tx = (text: { en: string; es: string; fr?: string; de?: string }) => adminText(lang, text);

  const [config, setConfig] = useState<BlogAutomationConfig | null>(null);
  const [form, setForm] = useState<Partial<BlogAutomationConfig>>({});
  const [info, setInfo] = useState<Pick<AutomationResponse, 'nextRunAt' | 'next' | 'planError'>>({});
  const [busy, setBusy] = useState<'' | 'load' | 'save' | 'run'>('load');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const apply = (data: AutomationResponse) => {
    if (data.config) {
      setConfig(data.config);
      setForm({
        enabled: data.config.enabled,
        intervalHours: data.config.intervalHours,
        publishHour: data.config.publishHour,
        autoPublish: data.config.autoPublish,
        style: data.config.style,
        regions: data.config.regions,
      });
    }
    setInfo({ nextRunAt: data.nextRunAt, next: data.next, planError: data.planError });
  };

  const send = useCallback(async (body: Record<string, unknown>, kind: 'load' | 'save' | 'run') => {
    setBusy(kind);
    setError('');
    setNotice('');
    try {
      const data = await apiPost<AutomationResponse>('blog-automation', body);
      apply(data);
      if (!data.ok && data.error) setError(data.error);
      return data;
    } catch (e: any) {
      const body = e?.body;
      if (body && typeof body === 'object') apply(body);
      setError(body?.error || (e instanceof Error ? e.message : String(e)));
      return null;
    } finally {
      setBusy('');
    }
  }, []);

  useEffect(() => {
    void send({ action: 'load' }, 'load');
  }, [send]);

  const save = async () => {
    const data = await send({ action: 'save', ...form }, 'save');
    if (data?.ok) setNotice(tx({ en: 'Schedule saved.', es: 'Programación guardada.' }));
  };

  const run = async () => {
    const data = await send({ action: 'run' }, 'run');
    if (data?.ok) {
      setNotice(
        `${tx({ en: 'Written:', es: 'Escrito:' })} “${data.config?.lastArticleTitle || '—'}” · ${data.config?.lastProvider || ''} ${data.config?.lastModel || ''}`
      );
    }
  };

  const regions = form.regions ?? [];
  const statusTone =
    config?.lastStatus === 'failed' ? 'bg-hibiscus-light' : config?.lastStatus === 'success' ? 'bg-jungle-light' : 'bg-paper-deep';

  return (
    <section className="mb-8 rounded-2xl border border-ink/10 bg-paper-card p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <FaRobot aria-hidden="true" className="text-2xl text-lagoon" />
          <div>
            <h3 className="text-xl font-bold text-ink">{tx({ en: 'Automatic articles', es: 'Artículos automáticos', fr: 'Articles automatiques', de: 'Automatische Artikel' })}</h3>
            <p className="text-sm text-ink-soft">
              {tx({
                en: 'A traveller’s story about one of your tours, in four languages, with pictures from the image pool.',
                es: 'La historia de un viajero sobre uno de tus tours, en cuatro idiomas, con fotos del banco de imágenes.',
              })}
            </p>
          </div>
        </div>
        {config && (
          <span className={`rounded-full px-3 py-1 text-xs font-semibold text-ink ${statusTone}`}>
            {config.lastStatus} · {config.runCount} {tx({ en: 'runs', es: 'ejecuciones' })}
          </span>
        )}
      </header>

      {busy === 'load' && !config ? (
        <p className="mt-4 text-sm text-ink-soft">{tx({ en: 'Loading…', es: 'Cargando…' })}</p>
      ) : (
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="space-y-4 text-sm">
            <label className="flex items-center gap-3 font-semibold text-ink">
              <input
                type="checkbox"
                checked={!!form.enabled}
                onChange={(e) => setForm((f) => ({ ...f, enabled: e.target.checked }))}
                className="h-5 w-5 accent-lagoon"
              />
              {tx({ en: 'Write articles on a schedule', es: 'Escribir artículos automáticamente' })}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1">
                <span className="text-ink-soft">{tx({ en: 'Every', es: 'Cada' })}</span>
                <select
                  value={form.intervalHours ?? 24}
                  onChange={(e) => setForm((f) => ({ ...f, intervalHours: Number(e.target.value) as 6 | 12 | 24 }))}
                  className="rounded-lg border border-ink/15 bg-paper px-2 py-1.5 text-ink"
                >
                  {[6, 12, 24].map((h) => (
                    <option key={h} value={h}>
                      {h} h
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1">
                <span className="text-ink-soft">{tx({ en: 'Around (Dominican time)', es: 'Hacia las (hora RD)' })}</span>
                <select
                  value={form.publishHour ?? 8}
                  onChange={(e) => setForm((f) => ({ ...f, publishHour: Number(e.target.value) }))}
                  className="rounded-lg border border-ink/15 bg-paper px-2 py-1.5 text-ink"
                >
                  {Array.from({ length: 24 }, (_, h) => (
                    <option key={h} value={h}>
                      {String(h).padStart(2, '0')}:00
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="grid gap-1">
              <span className="text-ink-soft">{tx({ en: 'Kind of article', es: 'Tipo de artículo' })}</span>
              <select
                value={form.style ?? 'traveler-story'}
                onChange={(e) => setForm((f) => ({ ...f, style: e.target.value as BlogAutomationStyle }))}
                className="rounded-lg border border-ink/15 bg-paper px-2 py-1.5 text-ink"
              >
                <option value="traveler-story">{tx({ en: 'Traveller’s story (first person)', es: 'Historia de viajero (primera persona)' })}</option>
                <option value="editorial">{tx({ en: 'Editorial guide', es: 'Guía editorial' })}</option>
                <option value="mixed">{tx({ en: 'Alternate both', es: 'Alternar ambos' })}</option>
              </select>
            </label>
            <label className="flex items-center gap-3 text-ink">
              <input
                type="checkbox"
                checked={form.autoPublish !== false}
                onChange={(e) => setForm((f) => ({ ...f, autoPublish: e.target.checked }))}
                className="h-4 w-4 accent-lagoon"
              />
              {tx({ en: 'Publish straight away (otherwise kept as a draft)', es: 'Publicar al momento (si no, queda como borrador)' })}
            </label>
            <fieldset>
              <legend className="mb-1 text-ink-soft">{tx({ en: 'Travellers come from', es: 'Los viajeros vienen de' })}</legend>
              <div className="flex flex-wrap gap-1">
                {TRAVELER_REGIONS.map((region) => (
                  <button
                    key={region.id}
                    type="button"
                    aria-pressed={regions.includes(region.id)}
                    onClick={() =>
                      setForm((f) => {
                        const list = f.regions ?? [];
                        return { ...f, regions: list.includes(region.id) ? list.filter((id) => id !== region.id) : [...list, region.id] };
                      })
                    }
                    className={`rounded-full px-3 py-1 text-xs ${regions.includes(region.id) ? 'bg-lagoon text-white' : 'bg-paper-deep text-ink'}`}
                  >
                    {lang === 'es' ? region.label.es : region.label.en}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void save()}
                disabled={!!busy || !regions.length}
                className="inline-flex items-center gap-2 rounded-full bg-jungle px-4 py-2 font-semibold text-white disabled:opacity-40"
              >
                <FaSave aria-hidden="true" />
                {busy === 'save' ? tx({ en: 'Saving…', es: 'Guardando…' }) : tx({ en: 'Save schedule', es: 'Guardar programación' })}
              </button>
              <button
                type="button"
                onClick={() => void run()}
                disabled={!!busy}
                className="inline-flex items-center gap-2 rounded-full bg-mango px-4 py-2 font-semibold text-ink disabled:opacity-40"
              >
                <FaPlay aria-hidden="true" />
                {busy === 'run'
                  ? tx({ en: 'Writing… (up to a minute)', es: 'Escribiendo… (hasta un minuto)' })
                  : tx({ en: 'Write one now', es: 'Escribir uno ahora' })}
              </button>
            </div>
          </div>

          <dl className="grid content-start gap-3 rounded-xl bg-paper p-4 text-sm">
            <div>
              <dt className="text-ink-soft">{tx({ en: 'Next run', es: 'Próxima ejecución' })}</dt>
              <dd className="font-semibold text-ink">{form.enabled ? when(info.nextRunAt, intl.locale) : tx({ en: 'Off', es: 'Apagado' })}</dd>
            </div>
            <div>
              <dt className="text-ink-soft">{tx({ en: 'It will write about', es: 'Escribirá sobre' })}</dt>
              <dd className="text-ink">{info.next ? `${info.next.tour} — ${info.next.summary}` : info.planError || '—'}</dd>
            </div>
            <div>
              <dt className="text-ink-soft">{tx({ en: 'Last article', es: 'Último artículo' })}</dt>
              <dd className="text-ink">
                {config?.lastArticleTitle || '—'}
                {config?.lastRunAt && <span className="block text-xs text-ink-light">{when(config.lastRunAt, intl.locale)} · {config.lastTraveler}</span>}
              </dd>
            </div>
            {config?.lastProvider && (
              <div>
                <dt className="text-ink-soft">{tx({ en: 'Written by', es: 'Escrito por' })}</dt>
                <dd className="text-ink">{config.lastProvider} · {config.lastModel}</dd>
              </div>
            )}
            {config?.lastError && (
              <div>
                <dt className="text-ink-soft">{tx({ en: 'Last problem', es: 'Último problema' })}</dt>
                <dd className="break-words text-hibiscus-dark">{config.lastError}</dd>
              </div>
            )}
          </dl>
        </div>
      )}

      {error && <p role="alert" className="mt-4 rounded-xl bg-hibiscus-light/60 p-3 text-sm text-ink">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-xl bg-jungle-light/60 p-3 text-sm text-ink">{notice}</p>}
    </section>
  );
};

export default BlogAutomationAdmin;
