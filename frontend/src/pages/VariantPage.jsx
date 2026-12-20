import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ChevronRight, Sparkles } from 'lucide-react';
import { api } from '../api/client';

export default function VariantPage({ city }) {
  const { categorySlug, brandSlug, modelSlug } = useParams();
  const [model, setModel] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const isLaptop = categorySlug === 'sell-old-laptop';

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .getModelDetail(categorySlug, brandSlug, modelSlug)
      .then((data) => {
        setModel(data);
        if (data.variants?.length) setSelectedVariant(data.variants[0]);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [categorySlug, brandSlug, modelSlug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-72 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    );
  }

  if (error || !model) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-lg font-semibold text-rose-600">{error || 'Model not found'}</p>
        <Link to="/" className="mt-4 inline-block text-sm font-semibold text-indigo-600">
          ← Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
        <Link to="/" className="hover:text-indigo-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to={`/sell/${categorySlug}`} className="hover:text-indigo-600">
          {isLaptop ? 'Sell Laptop' : 'Sell Phone'}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to={`/sell/${categorySlug}/${brandSlug}`} className="hover:text-indigo-600">
          {model.brandName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-slate-900">{model.name}</span>
      </div>

      <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 md:grid-cols-12 md:items-center">
        <div className="flex flex-col items-center justify-center rounded-2xl bg-slate-50 p-6 md:col-span-5">
          {model.thumbnailUrl && (
            <img
              src={model.thumbnailUrl}
              alt={model.name}
              className="h-56 w-56 object-contain"
            />
          )}
          <span className="mt-3 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            {model.brandName} · {model.seriesName}
          </span>
        </div>

        <div className="space-y-6 md:col-span-7">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{model.name}</h1>
            <p className="mt-1 text-sm text-slate-500">
              Select your {isLaptop ? 'configuration' : 'storage variant'} to view the maximum
              buyback rate in {city}.
            </p>
          </div>

          <div>
            <label className="mb-2.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Choose Variant
            </label>
            <div className="flex flex-wrap gap-2.5">
              {model.variants.map((v) => {
                const active = selectedVariant?.slug === v.slug;
                return (
                  <button
                    key={v.slug}
                    onClick={() => setSelectedVariant(v)}
                    className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                      active
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                    }`}
                  >
                    {active && <CheckCircle2 className="h-4 w-4" />}
                    {v.label}
                  </button>
                );
              })}
            </div>
          </div>

          {selectedVariant && (
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                <Sparkles className="h-4 w-4" />
                Live Resale Estimate
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-sm font-medium text-slate-600">Get Upto</span>
                <span className="text-3xl font-extrabold text-slate-900">
                  ₹ {selectedVariant.baseMaxPrice.toLocaleString('en-IN')}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Final exact price depends on device condition, warranty, and accessories.
              </p>
            </div>
          )}

          <button
            disabled={!selectedVariant}
            onClick={() =>
              navigate(
                `/sell/${categorySlug}/${brandSlug}/${modelSlug}/evaluate?variant=${encodeURIComponent(
                  selectedVariant.slug
                )}`
              )
            }
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-indigo-600 disabled:opacity-50"
          >
            Check Exact Value
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
