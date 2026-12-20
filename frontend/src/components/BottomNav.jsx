import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, PackageCheck, Search, Smartphone, User, X } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function BottomNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const containerRef = useRef(null);
  const topSearchRef = useRef(null);

  const navItems = [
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
      label: isAuthenticated ? 'Account' : 'Login',
      to: isAuthenticated ? '/orders' : '/login',
      icon: User,
      match: (path) => path.startsWith('/login'),
    },
  ];

  useEffect(() => {
    const handler = (e) => {
      const inBottom = containerRef.current && containerRef.current.contains(e.target);
      const inTopSearch = topSearchRef.current && topSearchRef.current.contains(e.target);
      if (!inBottom && !inTopSearch) {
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
    <>
      {/* Top Floating Light Liquid Glass Search Popover (under Navbar) */}
      {searchOpen && (
        <div
          ref={topSearchRef}
          className="fixed inset-x-3 top-20 z-50 mx-auto w-auto max-w-md rounded-3xl border border-white/85 bg-white/85 p-3 text-slate-900 shadow-[0_16px_40px_rgba(37,99,235,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-2xl sm:inset-x-0 sm:max-w-lg"
        >
          <div className="flex items-center gap-2 rounded-2xl border border-blue-200/80 bg-white/90 px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-blue-600" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search iPhone, Vivo, MacBook..."
              className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setSearchOpen(false);
                setQuery('');
                setResults([]);
              }}
              className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {results.length > 0 && (
            <div className="mt-2 max-h-60 space-y-1 overflow-y-auto pr-1">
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
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition hover:bg-blue-50/80"
                >
                  {item.thumbnailUrl ? (
                    <img
                      src={item.thumbnailUrl}
                      alt={item.name}
                      className="h-8 w-8 rounded-lg bg-slate-100 object-contain p-0.5"
                    />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-700">
                      {item.brandName?.slice(0, 2)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{item.name}</p>
                    <p className="text-[11px] text-slate-500">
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

      <div
        ref={containerRef}
        className="fixed inset-x-3 bottom-4 z-50 mx-auto flex max-w-md flex-col items-center gap-2.5 sm:inset-x-0 sm:bottom-6 sm:max-w-lg"
      >

      {/* Light Blue-Tinted Liquid Glass Pill Bar + Separate Search Orb */}
      <div className="flex w-full items-center justify-center gap-2 sm:gap-3">
        <nav
          aria-label="Bottom navigation"
          className="flex min-w-0 flex-1 items-center justify-between rounded-full border border-white/90 bg-white/78 p-1 shadow-[0_12px_36px_rgba(15,23,42,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-2xl sm:p-1.5"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.match(pathname);
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-2 text-[10px] font-semibold transition-all duration-200 sm:py-2.5 sm:text-xs ${
                  active
                    ? 'border border-white/95 bg-blue-600/15 text-blue-700 shadow-[0_4px_14px_rgba(37,99,235,0.16),inset_0_1px_2px_rgba(255,255,255,0.95)]'
                    : 'text-slate-800 hover:bg-white/70 hover:text-blue-600'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" strokeWidth={active ? 2.3 : 1.9} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Separate Circular Glass Search Button */}
        <button
          type="button"
          onClick={() => setSearchOpen((v) => !v)}
          aria-label="Search devices"
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/90 shadow-[0_12px_36px_rgba(15,23,42,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-2xl transition-all duration-200 sm:h-14 sm:w-14 ${
            searchOpen
              ? 'scale-105 bg-blue-600 text-white'
              : 'bg-white/80 text-blue-600 hover:bg-white'
          }`}
        >
          {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
        </button>
      </div>
      </div>
    </>
  );
}
