import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  HelpCircle,
  LogIn,
  LogOut,
  Menu,
  Moon,
  PackageCheck,
  PlayCircle,
  Search,
  Sun,
  Tag,
  User,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import LocationPicker from './LocationPicker';

export default function Navbar({ city, setCity }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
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
    <>
      <header className="fixed inset-x-0 top-0 z-40 rounded-b-3xl border-b border-[#CBE0A5]/70 bg-[#F7FBF1]/80 shadow-[0_8px_28px_rgba(20,24,22,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6">
          {/* Brand */}
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#141816] text-lg font-extrabold text-[#97C353] shadow-sm">
              A
            </span>
            <div className="leading-tight">
              <span className="block text-lg font-extrabold tracking-tight text-[#141816]">
                ASV <span className="text-[#6B942D]">Mobiles</span>
              </span>
              <span className="block text-[10px] font-medium text-[#586355]">
                Sell · Reuse · Recycle
              </span>
            </div>
          </Link>

          {/* Center Nav Links — Clean Plain Text */}
          <nav className="hidden items-center gap-6 lg:flex">
            <Link
              to="/sell/sell-old-phone"
              className="whitespace-nowrap text-sm font-semibold text-blue-600 transition hover:text-blue-700"
            >
              Sell a Device
            </Link>
            <a
              href="/#how-it-works"
              className="whitespace-nowrap text-sm font-medium text-slate-700 transition hover:text-blue-600"
            >
              How It Works
            </a>
            <Link
              to="/orders"
              className="whitespace-nowrap text-sm font-medium text-slate-700 transition hover:text-blue-600"
            >
              Track Order
            </Link>
            <a
              href="/#popular-brands"
              className="whitespace-nowrap text-sm font-medium text-slate-700 transition hover:text-blue-600"
            >
              Popular Brands
            </a>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Expandable Search (Desktop / Laptop only) */}
            <div ref={boxRef} className="relative hidden lg:block">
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

            {/* Tamil Nadu Searchable Location Selector + Use Current Location */}
            <LocationPicker city={city} setCity={setCity} variant="compact" />

            {/* Track / Auth CTA */}
            <Link
              to="/orders"
              className="hidden whitespace-nowrap text-sm font-semibold text-slate-700 transition hover:text-blue-600 sm:inline-flex"
            >
              My Orders
            </Link>

            {/* Light / Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#CBE0A5] bg-white/80 text-[#141816] transition hover:border-[#97C353] dark:border-[#97C353]/30 dark:bg-[#1A211D] dark:text-[#97C353]"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/profile"
                  title="Open Profile"
                  className="hidden items-center gap-1.5 whitespace-nowrap rounded-xl bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 transition hover:bg-[#97C353] hover:text-[#141816] sm:inline-flex"
                >
                  <User className="h-3.5 w-3.5" />
                  {user.name || `+91 ${user.phone}`}
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  title="Logout"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#141816] px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#262D28] sm:px-4 sm:text-sm"
              >
                <LogIn className="h-4 w-4 shrink-0 text-[#97C353]" />
                Login
              </Link>
            )}

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Toggle navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Smooth 50% Right-Side Liquid Glass Drawer (Mobile) */}
      <div
        className={`fixed inset-0 z-[60] lg:hidden transition-opacity duration-300 ease-out ${
          mobileMenuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {/* Backdrop */}
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="absolute inset-0 bg-slate-900/35 backdrop-blur-xs"
        />

        {/* Sliding 50% Side Panel */}
        <aside
          className={`absolute inset-y-0 right-0 flex w-1/2 min-w-[230px] max-w-xs flex-col justify-between rounded-l-3xl border-l border-white/85 bg-white/80 p-4 shadow-[-12px_0_40px_rgba(15,23,42,0.18),inset_1px_0_1px_rgba(255,255,255,0.95)] backdrop-blur-2xl transition-transform duration-300 ease-out ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div>
            <div className="mb-4 flex items-center justify-between border-b border-slate-200/70 pb-3">
              <span className="text-sm font-extrabold text-slate-900">Menu</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/80 text-slate-600 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="flex flex-col gap-1.5">
              <Link
                to="/sell/sell-old-phone"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-xl bg-blue-50/90 px-3 py-2.5 text-sm font-semibold text-blue-700"
              >
                <Tag className="h-4 w-4 shrink-0" />
                Sell a Device
              </Link>
              <a
                href="/#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/70"
              >
                <PlayCircle className="h-4 w-4 shrink-0 text-slate-500" />
                How It Works
              </a>
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/70"
              >
                <User className="h-4 w-4 shrink-0 text-slate-500" />
                My Profile &amp; Theme
              </Link>
              <Link
                to="/orders"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/70"
              >
                <PackageCheck className="h-4 w-4 shrink-0 text-slate-500" />
                My Orders
              </Link>
              <a
                href="/#popular-brands"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/70"
              >
                <HelpCircle className="h-4 w-4 shrink-0 text-slate-500" />
                Popular Brands
              </a>
            </nav>
          </div>

          {isAuthenticated && (
            <div className="border-t border-slate-200/70 pt-3">
              <p className="mb-2 flex items-center gap-1.5 truncate text-xs font-bold text-blue-700">
                <User className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{user.name || `+91 ${user.phone}`}</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
