import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Crosshair, Loader2, MapPin, Search, X } from 'lucide-react';
import { TAMIL_NADU_LOCATIONS } from '../data/tnLocations';

export default function LocationPicker({ city, setCity, variant = 'compact' }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = TAMIL_NADU_LOCATIONS.filter((loc) =>
    loc.toLowerCase().includes(query.trim().toLowerCase())
  );

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported in this browser.');
      return;
    }
    setLocating(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await resp.json();
          const addr = data?.address || {};
          const detected =
            addr.city ||
            addr.town ||
            addr.municipality ||
            addr.state_district ||
            addr.county ||
            'Chennai';
          const cleaned = String(detected).replace(/\s+District$/i, '').trim();
          setCity(cleaned);
          setOpen(false);
          setQuery('');
        } catch {
          setError('Could not detect city. Please select from the Tamil Nadu list.');
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        setError('Location permission denied. Please pick a location below.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div ref={ref} className="relative">
      {variant === 'full' ? (
        <button
          type="button"
          onClick={() => {
            setOpen((v) => !v);
            setError('');
          }}
          className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-sm text-slate-900 transition hover:border-blue-400 hover:bg-white"
        >
          <span className="flex items-center gap-2 truncate">
            <MapPin className="h-4 w-4 shrink-0 text-blue-600" />
            <span className="font-semibold">{city}</span>
            <span className="text-xs text-slate-400">(Tamil Nadu)</span>
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => {
            setOpen((v) => !v);
            setError('');
          }}
          className="flex items-center gap-1 rounded-xl border border-white/80 bg-white/75 px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-white sm:text-sm"
        >
          <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-600 sm:h-4 sm:w-4" />
          <span className="max-w-[78px] truncate sm:max-w-[120px]">{city}</span>
          <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
        </button>
      )}

      {open && (
        <div
          className={
            variant === 'full'
              ? 'mt-2 w-full rounded-2xl border border-white/85 bg-white/95 p-3 shadow-xl backdrop-blur-2xl'
              : 'fixed inset-x-3 top-16 z-50 mx-auto max-w-sm rounded-3xl border border-white/85 bg-white/90 p-3 shadow-[0_18px_45px_rgba(15,23,42,0.18),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-72'
          }
        >
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/90 px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Tamil Nadu city..."
              className="w-full bg-transparent text-xs text-slate-900 placeholder-slate-400 outline-none sm:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={locating}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50/90 px-3 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100 disabled:opacity-60"
          >
            {locating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Crosshair className="h-3.5 w-3.5" />
            )}
            {locating ? 'Detecting Location...' : 'Use My Current Location'}
          </button>

          {error && (
            <p className="mt-1.5 rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-medium text-rose-600">
              {error}
            </p>
          )}

          <div className="mt-2 max-h-52 space-y-0.5 overflow-y-auto pr-1">
            {filtered.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-400">
                No matching Tamil Nadu location found.
              </p>
            ) : (
              filtered.map((loc) => {
                const selected = city === loc;
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => {
                      setCity(loc);
                      setOpen(false);
                      setQuery('');
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition sm:text-sm ${
                      selected
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                    }`}
                  >
                    <span>{loc}</span>
                    {selected && <span className="text-[10px]">Selected</span>}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
