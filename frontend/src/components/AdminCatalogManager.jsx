import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Laptop,
  Pencil,
  Plus,
  Search,
  Smartphone,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { api } from '../api/client';

export default function AdminCatalogManager({ categorySlug }) {
  const isLaptop = categorySlug === 'sell-old-laptop';
  const label = isLaptop ? 'Laptop' : 'Mobile';

  const [devices, setDevices] = useState([]);
  const [brands, setBrands] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [brandFilter, setBrandFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Add / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState(null);
  const [formName, setFormName] = useState('');
  const [formBrandSlug, setFormBrandSlug] = useState('');
  const [formSeriesName, setFormSeriesName] = useState('');
  const [formThumbnailUrl, setFormThumbnailUrl] = useState('');
  const [formVariants, setFormVariants] = useState([]);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const loadDevices = async (targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const data = await api.adminGetDevices({
        category: categorySlug,
        brand: brandFilter,
        search,
        page: targetPage,
        limit: 24,
      });
      setDevices(data.devices || []);
      setBrands(data.brands || []);
      setTotal(data.total || 0);
      setPage(data.page || 1);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    setBrandFilter('');
    setSearch('');
  }, [categorySlug]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadDevices(page);
    }, 180);
    return () => clearTimeout(timer);
  }, [categorySlug, brandFilter, search, page]);

  const openCreateModal = () => {
    setEditingDevice(null);
    setFormName('');
    setFormBrandSlug(brands[0]?.slug || '');
    setFormSeriesName('Other');
    setFormThumbnailUrl('');
    setFormVariants([
      {
        label: isLaptop ? 'Standard Config' : '128 GB',
        baseMaxPrice: isLaptop ? 28000 : 18000,
      },
    ]);
    setModalOpen(true);
  };

  const openEditModal = (device) => {
    setEditingDevice(device);
    setFormName(device.name || '');
    setFormBrandSlug(device.brandSlug || '');
    setFormSeriesName(device.seriesName || 'Other');
    setFormThumbnailUrl(device.thumbnailUrl || '');
    setFormVariants(
      device.variants?.length
        ? device.variants.map((v) => ({
            label: v.label,
            baseMaxPrice: v.baseMaxPrice,
            externalId: v.externalId,
            slug: v.slug,
          }))
        : [
            {
              label: isLaptop ? 'Standard Config' : '128 GB',
              baseMaxPrice: isLaptop ? 28000 : 18000,
            },
          ]
    );
    setModalOpen(true);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== 'string') return;
      setUploadingImage(true);
      setError('');
      try {
        const { url } = await api.adminUploadImage(reader.result);
        setFormThumbnailUrl(url);
      } catch (err) {
        setError(`Image upload failed: ${err.message}`);
      } finally {
        setUploadingImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const selectedBrand = brands.find((b) => b.slug === formBrandSlug);
      const payload = {
        categorySlug,
        name: formName,
        brandSlug: formBrandSlug || selectedBrand?.slug || 'other',
        brandName: selectedBrand?.name || formBrandSlug || 'Other',
        seriesName: formSeriesName || 'Other',
        thumbnailUrl: formThumbnailUrl,
        variants: formVariants,
      };

      if (editingDevice) {
        const updated = await api.adminUpdateDevice(editingDevice.id, payload);
        setDevices((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
        setNotice(`Updated "${updated.name}" in MongoDB.`);
      } else {
        const created = await api.adminCreateDevice(payload);
        setDevices((prev) => [created, ...prev]);
        setTotal((t) => t + 1);
        setNotice(`Added "${created.name}" to MongoDB.`);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (device) => {
    if (!window.confirm(`Delete "${device.name}" from MongoDB?`)) return;
    setError('');
    setNotice('');
    try {
      await api.adminDeleteDevice(device.id);
      setDevices((prev) => prev.filter((d) => d.id !== device.id));
      setTotal((t) => Math.max(0, t - 1));
      setNotice(`Deleted "${device.name}".`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      {/* Top Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              placeholder={`Search ${label.toLowerCase()} models...`}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:bg-white"
            />
          </div>
          <select
            value={brandFilter}
            onChange={(e) => {
              setPage(1);
              setBrandFilter(e.target.value);
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="">All Brands ({brands.length})</option>
            {brands.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>
          <span className="text-xs font-semibold text-slate-500">
            {total.toLocaleString('en-IN')} {label.toLowerCase()}s
          </span>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-indigo-500"
        >
          <Plus className="h-4 w-4" />
          Add {label}
        </button>
      </div>

      {notice && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          {notice}
        </div>
      )}
      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Devices Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : devices.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          {isLaptop ? (
            <Laptop className="mx-auto h-10 w-10 text-slate-400" />
          ) : (
            <Smartphone className="mx-auto h-10 w-10 text-slate-400" />
          )}
          <p className="mt-3 text-sm font-bold text-slate-700">
            No {label.toLowerCase()}s found.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {devices.map((d) => (
            <div
              key={d.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-indigo-200"
            >
              <div className="flex items-start gap-3.5">
                {d.thumbnailUrl ? (
                  <img
                    src={d.thumbnailUrl}
                    alt={d.name}
                    className="h-16 w-16 shrink-0 rounded-xl bg-slate-50 object-contain p-1"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                    {isLaptop ? <Laptop className="h-6 w-6" /> : <Smartphone className="h-6 w-6" />}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                    {d.brandName} · {d.seriesName || 'Other'}
                  </span>
                  <h3 className="truncate text-sm font-extrabold text-slate-900">{d.name}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {d.variants?.length
                      ? d.variants
                          .slice(0, 2)
                          .map((v) => `${v.label}: ₹${v.baseMaxPrice?.toLocaleString('en-IN')}`)
                          .join(' · ')
                      : 'Variants synced on view'}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => openEditModal(d)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(d)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" /> Prev
          </button>
          <span className="text-xs font-semibold text-slate-600">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                {editingDevice ? `Edit ${label}` : `Add New ${label}`}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">Model Name</label>
                <input
                  required
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder={`e.g. ${isLaptop ? 'Apple MacBook Air M3' : 'Apple iPhone 16 Pro'}`}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">Brand</label>
                  <select
                    value={formBrandSlug}
                    onChange={(e) => setFormBrandSlug(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  >
                    {brands.map((b) => (
                      <option key={b.slug} value={b.slug}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">Series</label>
                  <input
                    type="text"
                    value={formSeriesName}
                    onChange={(e) => setFormSeriesName(e.target.value)}
                    placeholder="e.g. 16 Series / Other"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">
                  Image (URL or Upload to Cloudinary)
                </label>
                <div className="flex items-center gap-3">
                  {formThumbnailUrl && (
                    <img
                      src={formThumbnailUrl}
                      alt="Preview"
                      className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 bg-slate-50 object-contain p-1"
                    />
                  )}
                  <input
                    type="text"
                    value={formThumbnailUrl}
                    onChange={(e) => setFormThumbnailUrl(e.target.value)}
                    placeholder="https://... or upload image"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                  <label
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 ${
                      uploadingImage ? 'pointer-events-none opacity-60' : ''
                    }`}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingImage ? 'Uploading...' : 'Upload'}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingImage}
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Variants */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-600">
                    Variants &amp; Max Resale Price (₹)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setFormVariants((prev) => [...prev, { label: '', baseMaxPrice: 0 }])
                    }
                    className="text-xs font-bold text-indigo-600 hover:underline"
                  >
                    + Add Variant
                  </button>
                </div>
                <div className="space-y-2">
                  {formVariants.map((v, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        required
                        type="text"
                        value={v.label}
                        onChange={(e) =>
                          setFormVariants((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, label: e.target.value } : item
                            )
                          )
                        }
                        placeholder="e.g. 128 GB / 16GB RAM"
                        className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
                      />
                      <input
                        required
                        type="number"
                        min={0}
                        value={v.baseMaxPrice}
                        onChange={(e) =>
                          setFormVariants((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, baseMaxPrice: Number(e.target.value) }
                                : item
                            )
                          )
                        }
                        placeholder="Price"
                        className="w-28 rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
                      />
                      {formVariants.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setFormVariants((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-rose-500 hover:text-rose-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingDevice ? 'Save Changes' : `Create ${label}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
