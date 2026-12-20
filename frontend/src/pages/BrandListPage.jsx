import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, Laptop, Search, Smartphone } from 'lucide-react';
import { api } from '../api/client';

export default function BrandListPage() {
  const { categorySlug } = useParams();
  const [brands, setBrands] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const isLaptop = categorySlug === 'sell-old-laptop';

  useEffect(() => {
    setLoading(true);
    api
      .getBrands(categorySlug)
      .then(setBrands)
      .finally(() => setLoading(false));
  }, [categorySlug]);

  const filtered = brands.filter((b) =>
    b.name.toLowerCase().includes(filter.trim().toLowerCase())
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <Link to="/" className="hover:text-indigo-600">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-slate-900">{isLaptop ? 'Sell Laptop' : 'Sell Phone'}</span>
        </div>

        {/* Mobile / Laptop Switcher */}
        <div className="inline-flex rounded-2xl border border-white/85 bg-white/65 p-1 shadow-[0_6px_20px_rgba(37,99,235,0.08),inset_0_1px_1px_rgba(255,255,255,0.9)] backdrop-blur-xl">
          <Link
            to="/sell/sell-old-phone"
            onClick={() => setFilter('')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              !isLaptop
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-700 hover:bg-white/70 hover:text-blue-600'
            }`}
          >
            <Smartphone className="h-4 w-4" />
            Mobile Phone
          </Link>
          <Link
            to="/sell/sell-old-laptop"
            onClick={() => setFilter('')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              isLaptop
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-700 hover:bg-white/70 hover:text-blue-600'
            }`}
          >
            <Laptop className="h-4 w-4" />
            Laptop
          </Link>
        </div>
      </div>

      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Select Your {isLaptop ? 'Laptop' : 'Phone'} Brand
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {brands.length} brands available for instant buyback quote
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={`Search ${isLaptop ? 'laptop' : 'phone'} brand...`}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {filtered.map((brand) => (
            <Link
              key={brand.slug}
              to={`/sell/${categorySlug}/${brand.slug}`}
              className="group flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md"
            >
              {brand.thumbnailUrl ? (
                <div className="flex h-16 w-28 items-center justify-center">
                  <img
                    src={brand.thumbnailUrl}
                    alt={brand.name}
                    className="max-h-14 w-full object-contain transition group-hover:scale-105"
                  />
                </div>
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-indigo-50 text-lg font-bold text-indigo-600">
                  {brand.name.slice(0, 2)}
                </div>
              )}
              <span className="mt-3 text-sm font-bold text-slate-800">{brand.name}</span>
              <span className="text-xs text-slate-400">{brand.modelCount} models</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
