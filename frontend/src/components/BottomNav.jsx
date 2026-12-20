import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, PackageCheck, Search, ShieldCheck, Smartphone, X } from 'lucide-react';
import { api } from '../api/client';

const NAV_ITEMS = [
  { label: 'Home', to: '/', icon: Home, match: (path) => path === '/' },
  {
    label: 'Sell',
    to: '/sell/sell-old-phone',
    icon: Smartphone,
    match: (path) => path.startsWith('/sell'),
  },
  {
    label: 'Orders',
    to: '/orders',
    icon: PackageCheck,
    match: (path) => path.startsWith('/orders'),
  },
  {
    label: 'Admin',
    to: '/admin',
    icon: ShieldCheck,
    match: (path) => path.startsWith('/admin'),
  },
];

export default function BottomNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const containerRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const data = await api.searchCatalog(q);
        setResults(data);
      } catch {
        setResults([]);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div
      ref={containerRef}
      className="fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 flex-col items-center gap-2.5 sm:bottom-6 sm:max-w-lg"
    >
      {/* Floating Glass Search Popover */}
      {searchOpen && (
        <div className="w-full rounded-3xl border border-white/60 bg-slate-900/75 p-3 text-white shadow-[0_16px_40px_rgba(15,23,42,0.35)] backdrop-blur-2xl">
          <div className="flex items-center gap-2 rounded-2xl border border-white/25 bg-white/15 px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-white/80" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search iPhone, Vivo, MacBook..."
              className="w-full bg-transparent text-sm text-white placeholder-white/60 outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setSearchOpen(false);
                setQuery('');
                setResults([]);
              }}
              className="rounded-full p-1 text-white/70 hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {results.length > 0 && (
            <div className="mt-2 max-h-56 space-y-1 overflow-y-auto pr-1">
              {results.map((item) => (
                <button
                  key={`${item.categorySlug}-${item.brandSlug}-${item.slug}`}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setQuery('');
                    setResults([]);
                    navigate(`/sell/${item.categorySlug}/${item.brandSlug}/${item.slug}`);
                  }}
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition hover:bg-white/15"
                >
                  {item.thumbnailUrl ? (
                    <img
                      src={item.thumbnailUrl}
                      alt={item.name}
                      className="h-8 w-8 rounded-lg bg-white/90 object-contain p-0.5"
                    />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20 text-xs font-bold">
                      {item.brandName?.slice(0, 2)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">{item.name}</p>
                    <p className="text-[11px] text-white/70">
                      {item.brandName} ·{' '}
                      {item.categorySlug === 'sell-old-laptop' ? 'Laptop' : 'Phone'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Liquid Glass Pill Bar + Separate Search Orb */}
      <div className="flex w-full items-center justify-center gap-2.5 sm:gap-3">
        <nav
          aria-label="Bottom navigation"
          className="flex flex-1 items-center justify-between rounded-full border border-white/70 bg-slate-700/45 p-1.5 shadow-[0_12px_32px_rgba(15,23,42,0.28),inset_0_1px_1px_rgba(255,255,255,0.65)] backdrop-blur-2xl"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.match(pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full py-2 text-[11px] font-semibold transition-all duration-200 sm:py-2.5 sm:text-xs ${
                  active
                    ? 'border border-white/75 bg-white/30 text-white shadow-[0_4px_14px_rgba(15,23,42,0.18),inset_0_1px_2px_rgba(255,255,255,0.85)]'
                    : 'text-white/85 hover:bg-white/15 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={active ? 2.3 : 1.9} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Separate Circular Glass Search Button */}
        <button
          type="button"
          onClick={() => setSearchOpen((v) => !v)}
          aria-label="Search devices"
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/70 shadow-[0_12px_32px_rgba(15,23,42,0.28),inset_0_1px_1px_rgba(255,255,255,0.75)] backdrop-blur-2xl transition-all duration-200 sm:h-16 sm:w-16 ${
            searchOpen
              ? 'bg-white/40 text-white scale-105'
              : 'bg-slate-700/45 text-white hover:bg-white/25'
          }`}
        >
          {searchOpen ? <X className="h-5 w-5 sm:h-6 sm:w-6" /> : <Search className="h-5 w-5 sm:h-6 sm:w-6" />}
        </button>
      </div>
    </div>
  );
}
