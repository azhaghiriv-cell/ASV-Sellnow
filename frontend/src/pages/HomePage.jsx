import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronRight,
  Laptop,
  ShieldCheck,
  Smartphone,
  Tag,
  Truck,
  Zap,
} from 'lucide-react';
import { api } from '../api/client';

const POPULAR_PHONE_SLUGS = [
  'apple',
  'samsung',
  'oneplus',
  'vivo',
  'oppo',
  'xiaomi',
  'realme',
  'google',
];

export default function HomePage({ city }) {
  const [phoneBrands, setPhoneBrands] = useState([]);
  const [laptopBrands, setLaptopBrands] = useState([]);
  const [loadError, setLoadError] = useState('');

  const loadBrands = () => {
    setLoadError('');
    Promise.all([
      api.getBrands('sell-old-phone'),
      api.getBrands('sell-old-laptop'),
    ])
      .then(([phones, laptops]) => {
        setPhoneBrands(phones);
        setLaptopBrands(laptops);
      })
      .catch((err) => {
        setLoadError(err.message || 'Unable to connect to backend server');
      });
  };

  useEffect(() => {
    loadBrands();
  }, []);

  const featuredPhones = phoneBrands.filter((b) => POPULAR_PHONE_SLUGS.includes(b.slug));
  const featuredLaptops = laptopBrands.slice(0, 6);
  const scrollingBrands = [
    ...featuredPhones.map((b) => ({ ...b, tag: 'Phone' })),
    ...featuredLaptops.map((b) => ({ ...b, tag: 'Laptop' })),
  ];

  return (
    <div className="space-y-12 bg-white pb-16">
      {/* Hero Section (Clean Soft Sky-Blue Aesthetic) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F4F8FF] via-[#EBF3FF] to-[#DCEAFF] py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
              Turn your old device into{' '}
              <span className="relative inline-block text-blue-600">
                instant cash
                <svg
                  viewBox="0 0 220 14"
                  fill="none"
                  className="absolute -bottom-2 left-0 w-full"
                >
                  <path
                    d="M3 10C65 3 155 2 217 9"
                    stroke="#2563EB"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="max-w-lg text-base text-slate-600 sm:text-lg">
              Sell your phone or laptop at the best price in {city} with free doorstep pickup and
              fast payment.
            </p>

            <div className="pt-1">
              <a
                href="#choose-device"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700"
              >
                Sell Your Device
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs font-semibold text-slate-700 sm:text-sm">
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-blue-600" />
                Best Market Price
              </span>
              <span className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-blue-600" />
                Free Pickup
              </span>
              <span className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-blue-600" />
                Fast Payment
              </span>
            </div>
          </div>

          {/* Right Visual Showcase (Layered Laptop & Phone Mockup) */}
          <div className="relative flex items-center justify-center overflow-hidden lg:col-span-6">
            <div className="relative flex origin-center scale-[0.86] items-end justify-center gap-4 sm:scale-100">
              {/* Sleek Phone Mockup */}
              <div className="relative z-10 -mr-10 mb-1 flex h-56 w-28 flex-col justify-between rounded-3xl border-[4px] border-slate-800 bg-gradient-to-br from-indigo-500 via-blue-600 to-violet-600 p-2.5 shadow-2xl sm:h-64 sm:w-32">
                <div className="mx-auto h-2 w-10 rounded-full bg-slate-900/80" />
                <div className="rounded-xl bg-white/15 p-2 text-white backdrop-blur-xs">
                  <p className="text-[10px] font-medium opacity-80">Phone Value</p>
                  <p className="text-xs font-extrabold">Up to ₹44,790</p>
                </div>
              </div>

              {/* Sleek Laptop Mockup */}
              <div className="flex flex-col items-center">
                <div className="flex h-44 w-64 flex-col justify-between rounded-t-2xl border-[6px] border-slate-800 bg-gradient-to-br from-sky-400 via-blue-600 to-indigo-700 p-4 shadow-2xl sm:h-52 sm:w-80">
                  <div className="flex items-center justify-between text-white/80">
                    <span className="text-[10px] font-bold tracking-wider uppercase">
                      ASV Mobiles
                    </span>
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  </div>
                  <div className="rounded-xl bg-white/15 p-3 text-white backdrop-blur-xs">
                    <p className="text-xs font-medium opacity-85">Instant Laptop Quote</p>
                    <p className="text-base font-extrabold">Same-day UPI Payout</p>
                  </div>
                </div>
                <div className="h-3 w-72 rounded-b-xl bg-slate-300 shadow-md sm:w-96" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Backend Error Banner */}
      {loadError && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <span>
              Backend connection error: {loadError} (Make sure backend is running on port 5055)
            </span>
            <button
              onClick={loadBrands}
              className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-500"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Choose a Device to Sell (Sell Now -> Phone & Laptop Containers) */}
      <section id="choose-device" className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 text-center">
          <h2 className="inline-flex items-center gap-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Choose a Device to Sell
            <span className="text-blue-600">✦</span>
          </h2>
          <p className="mt-1 text-sm text-slate-500">Sell Now — Pick your device category</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Sell Phone Card */}
          <Link
            to="/sell/sell-old-phone"
            className="group flex items-center justify-between rounded-2xl border border-blue-100 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
          >
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-600">
                <Smartphone className="h-10 w-10" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">Sell Phone</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Get the best value for your smartphone ({phoneBrands.length || 22} brands).
                </p>
              </div>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          {/* Sell Laptop Card */}
          <Link
            to="/sell/sell-old-laptop"
            className="group flex items-center justify-between rounded-2xl border border-blue-100 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
          >
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-50 to-blue-100 text-blue-600">
                <Laptop className="h-10 w-10" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">Sell Laptop</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Turn your laptop into instant cash ({laptopBrands.length || 16} brands).
                </p>
              </div>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>

      {/* How It Works Strip */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-6 rounded-3xl border border-blue-100 bg-[#F3F8FF] p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <h2 className="text-xl font-extrabold text-slate-900">How It Works?</h2>
            <p className="mt-1 text-sm text-slate-500">Sell your device in 3 simple steps.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-9">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-xs">
                <Smartphone className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-900">1. Choose Device</p>
                <p className="text-xs text-slate-500">Select Phone or Laptop.</p>
              </div>
              <ChevronRight className="hidden h-4 w-4 text-slate-400 sm:block" />
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-xs">
                <Tag className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-900">2. Get a Price</p>
                <p className="text-xs text-slate-500">Receive a fair price instantly.</p>
              </div>
              <ChevronRight className="hidden h-4 w-4 text-slate-400 sm:block" />
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-xs">
                <Truck className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-900">3. Free Pickup & Payment</p>
                <p className="text-xs text-slate-500">Doorstep pickup & instant cash.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Auto-Scrolling Popular Brands (Left-to-Right, Pause on Hover) */}
      <section id="popular-brands" className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Popular Brands</h2>
            <p className="text-sm text-slate-500">
              Top Phone & Laptop brands — hover to pause, click to view models
            </p>
          </div>
          <div className="flex gap-4 text-sm font-semibold">
            <Link to="/sell/sell-old-phone" className="text-blue-600 hover:underline">
              All {phoneBrands.length} Phone Brands →
            </Link>
            <Link to="/sell/sell-old-laptop" className="text-blue-600 hover:underline">
              All {laptopBrands.length} Laptop Brands →
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white py-5 shadow-xs">
          {scrollingBrands.length === 0 ? (
            <div className="px-6 py-4 text-center text-sm text-slate-400">
              Loading popular brands...
            </div>
          ) : (
            <div className="animate-marquee gap-4 px-4">
              {[...scrollingBrands, ...scrollingBrands].map((brand, idx) => (
                <Link
                  key={`${brand.categorySlug}-${brand.slug}-${idx}`}
                  to={`/sell/${brand.categorySlug}/${brand.slug}`}
                  className="flex w-44 shrink-0 flex-col items-center rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-center transition hover:-translate-y-0.5 hover:border-blue-400 hover:bg-white hover:shadow-md"
                >
                  <div className="flex h-16 w-32 items-center justify-center">
                    <img
                      src={brand.thumbnailUrl}
                      alt={brand.name}
                      className="max-h-14 w-full object-contain"
                    />
                  </div>
                  <span className="mt-2 text-sm font-bold text-slate-800">{brand.name}</span>
                  <span
                    className={`mt-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      brand.tag === 'Laptop'
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {brand.tag} · {brand.modelCount}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
