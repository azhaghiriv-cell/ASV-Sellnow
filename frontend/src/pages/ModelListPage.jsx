import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, Search } from 'lucide-react';
import { api } from '../api/client';

export default function ModelListPage() {
  const { categorySlug, brandSlug } = useParams();
  const [models, setModels] = useState([]);
  const [selectedSeries, setSelectedSeries] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const isLaptop = categorySlug === 'sell-old-laptop';

  useEffect(() => {
    setLoading(true);
    setSelectedSeries('All');
    api
      .getModels({ category: categorySlug, brand: brandSlug })
      .then(setModels)
      .finally(() => setLoading(false));
  }, [categorySlug, brandSlug]);

  const seriesList = useMemo(() => {
    const unique = new Set(models.map((m) => m.seriesName).filter(Boolean));
    return ['All', ...Array.from(unique)];
  }, [models]);

  const filtered = useMemo(() => {
    return models.filter((m) => {
      if (selectedSeries !== 'All' && m.seriesName !== selectedSeries) return false;
      if (search && !m.name.toLowerCase().includes(search.trim().toLowerCase())) return false;
      return true;
    });
  }, [models, selectedSeries, search]);

  const brandName = models[0]?.brandName || brandSlug.toUpperCase();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
        <Link to="/" className="hover:text-indigo-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to={`/sell/${categorySlug}`} className="hover:text-indigo-600">
          {isLaptop ? 'Sell Laptop' : 'Sell Phone'}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-slate-900">{brandName}</span>
      </div>

      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Sell Old {brandName} {isLaptop ? 'Laptops' : 'Phones'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {filtered.length} models shown out of {models.length}
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${brandName} model...`}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      </div>

      {/* Series Filter Pills */}
      {seriesList.length > 2 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {seriesList.map((s) => (
            <button
              key={s}
              onClick={() => setSelectedSeries(s)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedSeries === s
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm font-medium text-slate-600">No models match your filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filtered.map((model) => (
            <Link
              key={model.slug}
              to={`/sell/${categorySlug}/${brandSlug}/${model.slug}`}
              className="group flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md"
            >
              {model.thumbnailUrl ? (
                <img
                  src={model.thumbnailUrl}
                  alt={model.name}
                  loading="lazy"
                  className="h-28 w-28 object-contain transition group-hover:scale-105"
                />
              ) : (
                <div className="flex h-28 w-28 items-center justify-center rounded-xl bg-slate-100 text-sm font-bold text-slate-400">
                  {brandName}
                </div>
              )}
              <span className="mt-3 line-clamp-2 text-sm font-semibold text-slate-800">
                {model.name}
              </span>
              <span className="mt-1 text-xs text-slate-400">{model.seriesName}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
