import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  HelpCircle,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  PackageCheck,
  PlayCircle,
  Search,
  ShieldCheck,
  Tag,
  User,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const CITIES = ['Chennai', 'Coimbatore', 'Madurai', 'Bengaluru', 'Hyderabad', 'Mumbai', 'Delhi'];

export default function Navbar({ city, setCity }) {
  const { user, isAuthenticated, logout } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const boxRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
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
        setOpen(true);
      } catch {
        setResults([]);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-lg font-extrabold text-white shadow-sm">
            A
          </span>
          <div className="leading-tight">
            <span className="block text-lg font-extrabold tracking-tight text-slate-900">
              ASV <span className="text-blue-600">Mobiles</span>
            </span>
            <span className="block text-[10px] font-medium text-slate-400">
              Sell · Reuse · Recycle
            </span>
          </div>
        </Link>

        {/* Center Nav Links */}
        <nav className="hidden items-center gap-2 lg:flex">
          <Link
            to="/sell/sell-old-phone"
            className="flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
          >
            <Tag className="h-4 w-4" />
            Sell a Device
          </Link>
          <a
            href="/#how-it-works"
            className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <PlayCircle className="h-4 w-4 text-slate-500" />
            How It Works
          </a>
          <Link
            to="/orders"
            className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <PackageCheck className="h-4 w-4 text-slate-500" />
            Track Order
          </Link>
          <Link
            to="/admin"
            className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50"
          >
            <ShieldCheck className="h-4 w-4" />
            Admin Panel
          </Link>
          <a
            href="/#popular-brands"
            className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <HelpCircle className="h-4 w-4 text-slate-500" />
            Popular Brands
          </a>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {/* Expandable Search */}
          <div ref={boxRef} className="relative">
            {searchOpen ? (
              <div className="flex items-center rounded-xl border border-blue-200 bg-slate-50 px-2.5 py-1.5">
                <Search className="h-4 w-4 text-blue-600" />
                <input
                  autoFocus
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => results.length > 0 && setOpen(true)}
                  placeholder="Search iPhone, Vivo, MacBook..."
                  className="w-40 bg-transparent px-2 text-sm text-slate-900 outline-none sm:w-56"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setQuery('');
                    setOpen(false);
                  }}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                title="Search models"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-blue-300 hover:text-blue-600"
              >
                <Search className="h-4 w-4" />
              </button>
            )}

            {open && results.length > 0 && (
              <div className="absolute right-0 top-full z-50 mt-2 max-h-80 w-72 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl sm:w-80">
                {results.map((item) => (
                  <button
                    key={`${item.categorySlug}-${item.brandSlug}-${item.slug}`}
                    onClick={() => {
                      setOpen(false);
                      setSearchOpen(false);
                      setQuery('');
                      navigate(`/sell/${item.categorySlug}/${item.brandSlug}/${item.slug}`);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-blue-50"
                  >
                    {item.thumbnailUrl ? (
                      <img
                        src={item.thumbnailUrl}
                        alt={item.name}
                        className="h-9 w-9 rounded-lg bg-slate-100 object-contain p-1"
                      />
                    ) : (
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-500">
                        {item.brandName?.slice(0, 2)}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        {item.brandName} ·{' '}
                        {item.categorySlug === 'sell-old-laptop' ? 'Laptop' : 'Phone'}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* City Selector */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5">
            <MapPin className="h-4 w-4 text-slate-500" />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-700 outline-none sm:text-sm"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Track / Auth CTA */}
          <Link
            to="/orders"
            className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:inline-flex"
          >
            <PackageCheck className="h-4 w-4 text-slate-500" />
            My Orders
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 sm:inline-flex">
                <User className="h-3.5 w-3.5" />
                {user.name || `+91 ${user.phone}`}
              </span>
              <button
                type="button"
                onClick={logout}
                title="Logout"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <LogIn className="h-4 w-4" />
              Login
            </Link>
          )}

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1.5">
            <Link
              to="/sell/sell-old-phone"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 rounded-xl bg-blue-50 px-3.5 py-2.5 text-sm font-semibold text-blue-700"
            >
              <Tag className="h-4 w-4" />
              Sell a Device
            </Link>
            <a
              href="/#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <PlayCircle className="h-4 w-4 text-slate-500" />
              How It Works
            </a>
            <Link
              to="/orders"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <PackageCheck className="h-4 w-4 text-slate-500" />
              My Orders
            </Link>
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Panel
            </Link>
            <a
              href="/#popular-brands"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <HelpCircle className="h-4 w-4 text-slate-500" />
              Popular Brands
            </a>
            {isAuthenticated && (
              <div className="mt-1 flex items-center justify-between border-t border-slate-100 pt-2">
                <span className="flex items-center gap-1.5 px-2 text-xs font-bold text-blue-700">
                  <User className="h-3.5 w-3.5" />
                  {user.name || `+91 ${user.phone}`}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
