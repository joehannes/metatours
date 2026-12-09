import React, { useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { FaCloudUploadAlt, FaTrash, FaSave, FaSearch } from 'react-icons/fa';
import { apiGetAsAdmin, apiPut } from '../../services/apiClient';
import { uploadAdminFile, adminText } from '../../edt/adminUpload';
import { adminLang } from '../../lib/adminNav';
import { BLOG_IMAGE_TAGS } from '../../lib/blogImageTags';
import { BLOG_AUDIENCE_PRESETS } from '../../lib/blogAudiencePresets';
import { getTours, type Tour } from '../../services/toursService';

/**
 * Admin › Image pool — the common pictures every automatic article draws on.
 *
 * Ported from bavaro.tours. One list in KV (`image-catalog`), shared by the
 * blog robot and the guest-review articles: a picture tagged #SaonaIsland is
 * matched to a Saona tour, one tagged for families to a family article. A
 * picture with no tags is still used, just less precisely.
 *
 * Styled only in the nine colour families every branch defines.
 */

export interface PoolImage {
  id: string;
  url: string;
  title: string;
  alt: string;
  categories: string[];
  excursions: string[];
  audiences: string[];
  hashtags: string[];
}

const CATEGORIES = ['beach', 'boat', 'adventure', 'nature', 'culture', 'food', 'family', 'romance', 'nightlife', 'transport'];

const toggle = (list: string[], value: string) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

const newId = () => `img-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const thumb = (url: string) =>
  url.replace(/(res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?!c_)/, '$1c_fill,g_auto,w_360,h_240,q_auto,f_auto/');

const ImagePoolAdmin: React.FC = () => {
  const lang = adminLang(useIntl().locale);
  const tx = (text: { en: string; es: string; fr?: string; de?: string }) => adminText(lang, text);

  const [images, setImages] = useState<PoolImage[]>([]);
  const [saved, setSaved] = useState('[]');
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(0);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiGetAsAdmin<{ images?: PoolImage[] }>('image-catalog').catch(() => ({ images: [] })),
      getTours('es').catch(() => [] as Tour[]),
    ]).then(([catalog, list]) => {
      if (cancelled) return;
      const loaded = Array.isArray(catalog?.images) ? catalog.images : [];
      setImages(loaded);
      setSaved(JSON.stringify(loaded));
      setTours(list);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const dirty = JSON.stringify(images) !== saved;

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const update = (id: string, patch: Partial<PoolImage>) =>
    setImages((list) => list.map((image) => (image.id === id ? { ...image, ...patch } : image)));

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setError('');
    const list = Array.from(files).filter((file) => file.type.startsWith('image/'));
    setUploading((n) => n + list.length);
    for (const file of list) {
      try {
        const url = await uploadAdminFile(file, 'image-pool');
        const title = file.name.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim();
        const image: PoolImage = { id: newId(), url, title, alt: '', categories: [], excursions: [], audiences: [], hashtags: [] };
        setImages((current) => [image, ...current]);
        setOpenId(image.id);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setUploading((n) => n - 1);
      }
    }
  };

  const save = async () => {
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await apiPut('image-catalog', { images });
      setSaved(JSON.stringify(images));
      setMessage(tx({ en: 'Saved. The next article will use these pictures.', es: 'Guardado. El próximo artículo usará estas fotos.' }));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return images;
    return images.filter((image) =>
      [image.title, image.alt, ...image.hashtags, ...image.categories, ...image.excursions].join(' ').toLowerCase().includes(q)
    );
  }, [images, query]);

  const untagged = images.filter((image) => !image.hashtags.length && !image.excursions.length).length;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-ink">{tx({ en: 'Image pool', es: 'Banco de imágenes', fr: 'Banque d’images', de: 'Bilderpool' })}</h2>
          <p className="mt-1 max-w-2xl text-sm text-ink-soft">
            {tx({
              en: 'Photos every automatic article can use. Tag a picture with the place and the excursion and the robot puts it in the right story. Write the alt text as you would describe the photo on the phone.',
              es: 'Fotos que cualquier artículo automático puede usar. Etiqueta el lugar y la excursión y el robot la pone en la historia correcta. Escribe el texto alternativo como describirías la foto por teléfono.',
            })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-lagoon px-4 py-2 text-sm font-semibold text-white">
            <FaCloudUploadAlt aria-hidden="true" />
            {uploading ? `${tx({ en: 'Uploading', es: 'Subiendo' })} (${uploading})…` : tx({ en: 'Add photos', es: 'Añadir fotos' })}
            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => void onFiles(e.target.files)} />
          </label>
          <button
            type="button"
            onClick={() => void save()}
            disabled={!dirty || saving}
            className="inline-flex items-center gap-2 rounded-full bg-jungle px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            <FaSave aria-hidden="true" />
            {saving ? tx({ en: 'Saving…', es: 'Guardando…' }) : dirty ? tx({ en: 'Save changes', es: 'Guardar cambios' }) : tx({ en: 'Saved', es: 'Guardado' })}
          </button>
        </div>
      </header>

      {error && <p role="alert" className="rounded-xl bg-hibiscus-light/60 p-3 text-sm text-ink">{error}</p>}
      {message && !dirty && <p role="status" className="rounded-xl bg-jungle-light/60 p-3 text-sm text-ink">{message}</p>}

      <div className="flex flex-wrap items-center gap-3 text-sm text-ink-soft">
        <span>
          {images.length} {tx({ en: 'pictures', es: 'fotos' })}
          {untagged > 0 && ` · ${untagged} ${tx({ en: 'without place or excursion', es: 'sin lugar ni excursión' })}`}
        </span>
        <label className="relative ml-auto">
          <FaSearch aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-light" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tx({ en: 'Search tags, titles…', es: 'Buscar etiquetas, títulos…' })}
            className="rounded-full border border-ink/15 bg-paper-card py-2 pl-9 pr-3 text-ink"
          />
        </label>
      </div>

      {loading ? (
        <p className="text-sm text-ink-soft">{tx({ en: 'Loading…', es: 'Cargando…' })}</p>
      ) : !images.length ? (
        <div className="rounded-2xl border-2 border-dashed border-ink/15 p-10 text-center text-ink-soft">
          {tx({
            en: 'No pictures yet. Until there are, articles use the tour’s own photos.',
            es: 'Aún no hay fotos. Mientras tanto, los artículos usan las fotos de cada tour.',
          })}
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((image) => {
            const open = openId === image.id;
            return (
              <li key={image.id} className="overflow-hidden rounded-2xl border border-ink/10 bg-paper-card shadow-sm">
                <button type="button" onClick={() => setOpenId(open ? null : image.id)} className="block w-full text-left">
                  <img src={thumb(image.url)} alt={image.alt} loading="lazy" className="aspect-[3/2] w-full object-cover" />
                  <div className="p-3">
                    <p className="truncate font-semibold text-ink">{image.title || tx({ en: 'Untitled', es: 'Sin título' })}</p>
                    <p className="mt-1 truncate text-xs text-ink-soft">
                      {image.hashtags.map((tag) => `#${tag}`).join(' ') || tx({ en: 'No tags yet', es: 'Sin etiquetas' })}
                    </p>
                  </div>
                </button>
                {open && (
                  <div className="space-y-3 border-t border-ink/10 p-3 text-sm">
                    <label className="grid gap-1">
                      <span className="font-semibold text-ink-soft">{tx({ en: 'Title', es: 'Título' })}</span>
                      <input value={image.title} onChange={(e) => update(image.id, { title: e.target.value })} className="rounded-lg border border-ink/15 bg-paper px-2 py-1.5 text-ink" />
                    </label>
                    <label className="grid gap-1">
                      <span className="font-semibold text-ink-soft">{tx({ en: 'Alt text (what is in the photo)', es: 'Texto alternativo (qué se ve)' })}</span>
                      <textarea value={image.alt} rows={2} onChange={(e) => update(image.id, { alt: e.target.value })} className="rounded-lg border border-ink/15 bg-paper px-2 py-1.5 text-ink" />
                    </label>
                    <fieldset>
                      <legend className="mb-1 font-semibold text-ink-soft">{tx({ en: 'Places & activities', es: 'Lugares y actividades' })}</legend>
                      <div className="flex flex-wrap gap-1">
                        {BLOG_IMAGE_TAGS.map((tag) => (
                          <button
                            key={tag.tag}
                            type="button"
                            title={tag.description}
                            aria-pressed={image.hashtags.includes(tag.tag)}
                            onClick={() => update(image.id, { hashtags: toggle(image.hashtags, tag.tag) })}
                            className={`rounded-full px-2 py-0.5 text-xs ${image.hashtags.includes(tag.tag) ? 'bg-lagoon text-white' : 'bg-paper-deep text-ink'}`}
                          >
                            #{tag.tag}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend className="mb-1 font-semibold text-ink-soft">{tx({ en: 'Kind of picture', es: 'Tipo de foto' })}</legend>
                      <div className="flex flex-wrap gap-1">
                        {CATEGORIES.map((category) => (
                          <button
                            key={category}
                            type="button"
                            aria-pressed={image.categories.includes(category)}
                            onClick={() => update(image.id, { categories: toggle(image.categories, category) })}
                            className={`rounded-full px-2 py-0.5 text-xs ${image.categories.includes(category) ? 'bg-mango text-ink' : 'bg-paper-deep text-ink'}`}
                          >
                            {category}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    {tours.length > 0 && (
                      <fieldset>
                        <legend className="mb-1 font-semibold text-ink-soft">{tx({ en: 'Excursions it shows', es: 'Excursiones que muestra' })}</legend>
                        <div className="flex max-h-32 flex-wrap gap-1 overflow-y-auto">
                          {tours.map((tour) => (
                            <button
                              key={tour.id}
                              type="button"
                              aria-pressed={image.excursions.includes(tour.title)}
                              onClick={() => update(image.id, { excursions: toggle(image.excursions, tour.title) })}
                              className={`rounded-full px-2 py-0.5 text-xs ${image.excursions.includes(tour.title) ? 'bg-jungle text-white' : 'bg-paper-deep text-ink'}`}
                            >
                              {tour.title}
                            </button>
                          ))}
                        </div>
                      </fieldset>
                    )}
                    <fieldset>
                      <legend className="mb-1 font-semibold text-ink-soft">{tx({ en: 'Good for', es: 'Ideal para' })}</legend>
                      <div className="flex flex-wrap gap-1">
                        {BLOG_AUDIENCE_PRESETS.map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            aria-pressed={image.audiences.includes(preset.id)}
                            onClick={() => update(image.id, { audiences: toggle(image.audiences, preset.id) })}
                            className={`rounded-full px-2 py-0.5 text-xs ${image.audiences.includes(preset.id) ? 'bg-grape text-white' : 'bg-paper-deep text-ink'}`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    <button
                      type="button"
                      onClick={() => {
                        setImages((list) => list.filter((item) => item.id !== image.id));
                        setOpenId(null);
                      }}
                      className="inline-flex items-center gap-2 rounded-full bg-hibiscus-light px-3 py-1.5 text-xs font-semibold text-ink"
                    >
                      <FaTrash aria-hidden="true" />
                      {tx({ en: 'Remove from pool (after saving)', es: 'Quitar del banco (al guardar)' })}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default ImagePoolAdmin;
