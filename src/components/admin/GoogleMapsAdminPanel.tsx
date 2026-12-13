import React, { useEffect, useState } from 'react';
import { getBrandSettings, saveBrandSettings, type BrandSettings } from '../../services/brandService';
import { useBrand } from '../../contexts/BrandContext';

/**
 * Admin › Transporte: the place search on /transport uses OpenStreetMap unless
 * a Google Maps key is saved here and the switch is on. The switch cannot be
 * turned on without a key, so the search never breaks.
 */
const GoogleMapsAdminPanel: React.FC = () => {
  const { setBrandSettings } = useBrand();
  const [settings, setSettings] = useState<BrandSettings | null>(null);
  const [apiKey, setApiKey] = useState('');
  const [enabled, setEnabled] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    getBrandSettings().then((loaded) => {
      setSettings(loaded);
      setApiKey(loaded.googleMapsApiKey ?? '');
      setEnabled(Boolean(loaded.googleMapsEnabled && loaded.googleMapsApiKey));
    });
  }, []);

  const hasKey = apiKey.trim().length > 0;

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    // Read the latest settings first, so this panel never overwrites other brand edits.
    const latest = await getBrandSettings();
    const next: BrandSettings = {
      ...latest,
      googleMapsApiKey: apiKey.trim(),
      googleMapsEnabled: hasKey && enabled,
    };
    const ok = await saveBrandSettings(next);
    if (ok) {
      setSettings(next);
      setEnabled(Boolean(next.googleMapsEnabled));
      setBrandSettings(next);
      setMessage(
        next.googleMapsEnabled
          ? 'Guardado. La búsqueda de origen y destino usa Google Maps. Si no encuentra nada, revisa la clave: la página vuelve sola a OpenStreetMap.'
          : 'Guardado. La búsqueda de origen y destino usa OpenStreetMap.',
      );
    } else {
      setMessage('No se pudo guardar. Vuelve a intentarlo.');
    }
    setSaving(false);
  };

  if (!settings) {
    return (
      <div className="rounded-3xl bg-paper-card p-6 shadow-lg">
        <p className="text-ink-soft">Cargando la configuración de Google Maps…</p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-paper-card p-6 shadow-lg">
      <h2 className="text-2xl font-bold text-ink">Búsqueda de lugares: Google Maps</h2>
      <p className="mt-2 max-w-3xl text-sm text-ink-soft">
        En la página de traslados, los campos de origen y destino buscan hoteles y direcciones. Sin clave usan
        OpenStreetMap (gratis). Con Google Maps encuentran casi todos los hoteles por su nombre.
      </p>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <label className="grid gap-1 text-sm font-semibold text-ink-soft md:col-span-2">
          Clave de API de Google Maps
          <input
            type="text"
            value={apiKey}
            onChange={(event) => {
              setApiKey(event.target.value);
              if (!event.target.value.trim()) setEnabled(false);
            }}
            placeholder="AIza…"
            autoComplete="off"
            spellCheck={false}
            className="rounded-2xl border border-ink/15 px-4 py-3 font-mono font-normal text-ink"
          />
          <span className="text-xs font-normal">
            En Google Cloud: activa «Maps JavaScript API» y «Places API (New)», crea una clave y limítala a
            «Sitios web» con la dirección de esta página (por ejemplo https://tu-dominio/*). La clave se ve en el
            navegador de los clientes; por eso debe estar limitada a tu dominio.
          </span>
        </label>

        <label className={`flex items-center gap-3 text-sm font-semibold ${hasKey ? 'text-ink' : 'text-ink-light'}`}>
          <input
            type="checkbox"
            checked={hasKey && enabled}
            disabled={!hasKey}
            onChange={(event) => setEnabled(event.target.checked)}
            className="h-5 w-5 accent-lagoon"
          />
          Usar Google Maps en la búsqueda de origen y destino
        </label>
        {!hasKey && (
          <p className="text-xs text-ink-soft md:col-span-2">Pega una clave para poder activar Google Maps.</p>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="rounded-full bg-lagoon-dark px-6 py-3 font-semibold text-white disabled:opacity-60"
        >
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
        <span className="text-sm text-ink-soft">
          Ahora: {settings.googleMapsEnabled && settings.googleMapsApiKey ? 'Google Maps' : 'OpenStreetMap'}
        </span>
      </div>
      {message && <p className="mt-3 text-sm text-ink-soft">{message}</p>}
    </div>
  );
};

export default GoogleMapsAdminPanel;
