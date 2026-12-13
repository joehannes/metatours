/**
 * Google Maps for the transfer search, loaded only when Admin › Transporte has
 * a key and the switch on. Uses the Maps JavaScript API and Places API (New),
 * both of which the key must have enabled. Any failure (no key, bad key,
 * quota, network) throws, and the caller falls back to OpenStreetMap.
 */

export interface GooglePlaceSuggestion {
  placeId: string;
  description: string;
  /** Keeps the prediction so its details can be fetched when it is picked. */
  prediction: any;
}

export interface GooglePlaceDetails {
  placeId: string;
  address: string;
  name: string;
  lat: number;
  lng: number;
}

declare global {
  interface Window {
    google?: any;
    gm_authFailure?: () => void;
    __tcGoogleMapsReady?: () => void;
  }
}

let loading: Promise<any> | null = null;
let loadedKey = '';
let authFailed = false;

const loadPlaces = (apiKey: string, language: string): Promise<any> => {
  if (authFailed) return Promise.reject(new Error('Google Maps key was refused'));
  if (loading && loadedKey === apiKey) return loading;
  if (loading && loadedKey !== apiKey) {
    // A script for another key is already on the page; a reload picks up the new one.
    return Promise.reject(new Error('Google Maps key changed; reload the page'));
  }
  loadedKey = apiKey;
  loading = new Promise((resolve, reject) => {
    if (window.google?.maps?.importLibrary) {
      window.google.maps.importLibrary('places').then(resolve, reject);
      return;
    }
    const previousAuthFailure = window.gm_authFailure;
    window.gm_authFailure = () => {
      authFailed = true;
      console.warn('Google Maps refused the API key; using OpenStreetMap instead.');
      previousAuthFailure?.();
    };
    window.__tcGoogleMapsReady = () => {
      window.google.maps.importLibrary('places').then(resolve, reject);
    };
    const params = new URLSearchParams({
      key: apiKey,
      v: 'weekly',
      loading: 'async',
      libraries: 'places',
      language,
      region: 'DO',
      callback: '__tcGoogleMapsReady',
    });
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?${params}`;
    script.async = true;
    script.onerror = () => {
      loading = null;
      reject(new Error('Google Maps script failed to load'));
    };
    document.head.appendChild(script);
  });
  return loading;
};

let sessionToken: any = null;

export const googleSuggestions = async (
  apiKey: string,
  query: string,
  language: string,
): Promise<GooglePlaceSuggestion[]> => {
  const places = await loadPlaces(apiKey, language);
  if (authFailed) throw new Error('Google Maps key was refused');
  if (!sessionToken) sessionToken = new places.AutocompleteSessionToken();
  const { suggestions } = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
    input: query,
    includedRegionCodes: ['do'],
    language,
    region: 'do',
    // Leans results toward the east coast (Punta Cana, Bávaro, La Romana).
    locationBias: { center: { lat: 18.6, lng: -68.6 }, radius: 50000 },
    sessionToken,
  });
  return (suggestions || [])
    .map((item: any) => item.placePrediction)
    .filter(Boolean)
    .slice(0, 6)
    .map((prediction: any) => ({
      placeId: prediction.placeId,
      description: prediction.text?.text || prediction.mainText?.text || '',
      prediction,
    }));
};

export const googlePlaceDetails = async (suggestion: GooglePlaceSuggestion): Promise<GooglePlaceDetails> => {
  const place = suggestion.prediction.toPlace();
  await place.fetchFields({ fields: ['location', 'formattedAddress', 'displayName'] });
  // A session ends with the details call; the next search starts a new one.
  sessionToken = null;
  const name = place.displayName || '';
  const formatted = place.formattedAddress || suggestion.description;
  const address = name && !formatted.startsWith(name) ? `${name}, ${formatted}` : formatted;
  return {
    placeId: suggestion.placeId,
    name,
    address,
    lat: place.location?.lat() ?? 0,
    lng: place.location?.lng() ?? 0,
  };
};
