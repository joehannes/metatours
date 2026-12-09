import React, { useCallback, useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { FaFeatherAlt, FaSyncAlt, FaExternalLinkAlt } from 'react-icons/fa';
import { apiPost } from '../../services/apiClient';
import { adminText } from '../../edt/adminUpload';
import { adminLang } from '../../lib/adminNav';

/**
 * Admin › Reviews › Guest articles.
 *
 * Ported from bavaro.tours. When a guest says in the review studio that
 * their story may become an article, the review joins a queue; the hourly
 * cron writes the article once the review is approved. This lists the queue
 * and lets the operator write one now instead of waiting.
 */

interface Job {
  id: string;
  status: 'waiting' | 'writing' | 'done' | 'failed';
  queuedAt: string;
  attempts: number;
  finishedAt?: string;
  error?: string;
  slug?: string;
  title?: string;
  visible?: boolean;
  blocker?: string;
}

const TONE: Record<Job['status'], string> = {
  waiting: 'bg-mango-light text-ink',
  writing: 'bg-sky-light text-ink',
  done: 'bg-jungle-light text-ink',
  failed: 'bg-hibiscus-light text-ink',
};

const ReviewArticlesAdmin: React.FC = () => {
  const intl = useIntl();
  const lang = adminLang(intl.locale);
  const tx = (text: { en: string; es: string; fr?: string; de?: string }) => adminText(lang, text);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [writing, setWriting] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiPost<{ ok: boolean; jobs: Job[]; error?: string }>('review', { action: 'jobs' });
      setJobs(Array.isArray(data.jobs) ? data.jobs : []);
    } catch (e: any) {
      setError(e?.body?.error || (e instanceof Error ? e.message : String(e)));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const writeNow = async (id: string) => {
    setWriting(id);
    setError('');
    try {
      const data = await apiPost<{ ok: boolean; job: Job }>('review', { action: 'write-article', id });
      setJobs((list) => list.map((job) => (job.id === id ? { ...job, ...data.job, blocker: '' } : job)));
    } catch (e: any) {
      setError(e?.body?.error || (e instanceof Error ? e.message : String(e)));
    } finally {
      setWriting('');
    }
  };

  return (
    <section className="mt-8 rounded-2xl border border-ink/10 bg-paper-card p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <FaFeatherAlt aria-hidden="true" className="text-2xl text-grape" />
          <div>
            <h3 className="text-xl font-bold text-ink">{tx({ en: 'Guest stories → articles', es: 'Historias de clientes → artículos', fr: 'Histoires → articles', de: 'Gästegeschichten → Artikel' })}</h3>
            <p className="text-sm text-ink-soft">
              {tx({
                en: 'Reviews whose guests allowed an article. Written automatically once approved — or now.',
                es: 'Reseñas cuyos clientes permitieron un artículo. Se escriben solas una vez aprobadas — o ahora.',
              })}{' '}
              <a href="/review" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-lagoon underline">
                /review <FaExternalLinkAlt aria-hidden="true" className="h-3 w-3" />
              </a>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-4 py-2 text-sm font-semibold text-ink-soft disabled:opacity-40"
        >
          <FaSyncAlt aria-hidden="true" className={loading ? 'animate-spin' : ''} />
          {tx({ en: 'Refresh', es: 'Actualizar' })}
        </button>
      </header>

      {error && <p role="alert" className="mt-4 rounded-xl bg-hibiscus-light/60 p-3 text-sm text-ink">{error}</p>}

      {!loading && !jobs.length ? (
        <p className="mt-4 rounded-xl border-2 border-dashed border-ink/15 p-6 text-center text-sm text-ink-soft">
          {tx({
            en: 'Nothing queued. Share /review with guests after their trip — the WhatsApp “how was it?” message is the perfect moment.',
            es: 'Nada en cola. Comparte /review con los clientes después del tour — el mensaje de WhatsApp “¿qué tal?” es el momento perfecto.',
          })}
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-ink/10">
          {jobs.map((job) => (
            <li key={job.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONE[job.status]}`}>{job.status}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink">
                  {job.title ? (
                    job.slug ? (
                      <a href={`/blog#${job.slug}`} target="_blank" rel="noreferrer" className="underline">
                        {job.title}
                      </a>
                    ) : (
                      job.title
                    )
                  ) : (
                    job.id
                  )}
                </p>
                <p className="text-xs text-ink-light">
                  {new Date(job.queuedAt).toLocaleDateString(intl.locale)}
                  {job.attempts > 0 && ` · ${job.attempts}×`}
                  {job.blocker && ` · ${job.blocker}`}
                  {job.error && job.status === 'failed' && ` · ${job.error}`}
                </p>
              </div>
              {job.status !== 'done' && (
                <button
                  type="button"
                  onClick={() => void writeNow(job.id)}
                  disabled={!!writing || !!job.blocker}
                  className="rounded-full bg-grape px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
                >
                  {writing === job.id ? tx({ en: 'Writing…', es: 'Escribiendo…' }) : tx({ en: 'Write now', es: 'Escribir ahora' })}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default ReviewArticlesAdmin;
