import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Check,
  CheckCircle2,
  Home,
  Laptop,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Moon,
  PackageCheck,
  Pencil,
  Phone,
  Plus,
  Smartphone,
  Star,
  Sun,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import LocationPicker from '../components/LocationPicker';

const LABEL_OPTIONS = [
  { id: 'Home', icon: Home },
  { id: 'Work', icon: Briefcase },
  { id: 'Other', icon: MapPin },
];

export default function ProfilePage({ city, setCity }) {
  const navigate = useNavigate();
  const {
    user,
    isAuthenticated,
    logout,
    updateProfile,
    savedLocations,
    saveLocation,
    deleteLocation,
    setDefaultLocation,
  } = useAuth();
  const { theme, setTheme, accent, setAccent, accentOptions } = useTheme();

  // Personal info edit state
  const [editingInfo, setEditingInfo] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [infoError, setInfoError] = useState('');
  const [infoSuccess, setInfoSuccess] = useState('');

  // Saved location form state
  const [showLocationForm, setShowLocationForm] = useState(false);
  const [editingLocId, setEditingLocId] = useState(null);
  const [locLabel, setLocLabel] = useState('Home');
  const [locCity, setLocCity] = useState(city || 'Chennai');
  const [locAddress, setLocAddress] = useState('');
  const [locPincode, setLocPincode] = useState('');
  const [locDefault, setLocDefault] = useState(false);
  const [locError, setLocError] = useState('');
  const [locSuccess, setLocSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setNameInput(user.name || '');
      setPhoneInput(user.phone || '');
      setEmailInput(user.email || '');
    }
  }, [user]);

  const handleSaveInfo = (e) => {
    e.preventDefault();
    setInfoError('');
    setInfoSuccess('');

    const trimmedName = nameInput.trim();
    const trimmedPhone = phoneInput.replace(/\D/g, '').trim();
    const trimmedEmail = emailInput.trim();

    if (!/^\d{10}$/.test(trimmedPhone)) {
      setInfoError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setInfoError('Please enter a valid email address.');
      return;
    }

    updateProfile({
      name: trimmedName,
      phone: trimmedPhone,
      email: trimmedEmail,
    });
    setEditingInfo(false);
    setInfoSuccess('Profile details updated successfully.');
    setTimeout(() => setInfoSuccess(''), 3000);
  };

  const openAddLocation = () => {
    setEditingLocId(null);
    setLocLabel('Home');
    setLocCity(city || 'Chennai');
    setLocAddress('');
    setLocPincode('');
    setLocDefault(savedLocations.length === 0);
    setLocError('');
    setShowLocationForm(true);
  };

  const openEditLocation = (loc) => {
    setEditingLocId(loc.id);
    setLocLabel(loc.label || 'Home');
    setLocCity(loc.city || city || 'Chennai');
    setLocAddress(loc.address || '');
    setLocPincode(loc.pincode || '');
    setLocDefault(Boolean(loc.isDefault));
    setLocError('');
    setShowLocationForm(true);
  };

  const handleSaveLocation = (e) => {
    e.preventDefault();
    setLocError('');
    setLocSuccess('');

    const trimmedAddress = locAddress.trim();
    const trimmedPincode = locPincode.replace(/\D/g, '').trim();

    if (trimmedAddress.length < 5) {
      setLocError('Please enter your full street address / landmark.');
      return;
    }
    if (!/^\d{6}$/.test(trimmedPincode)) {
      setLocError('Please enter a valid 6-digit pincode.');
      return;
    }

    saveLocation({
      id: editingLocId || undefined,
      label: locLabel,
      city: locCity,
      address: trimmedAddress,
      pincode: trimmedPincode,
      isDefault: locDefault,
    });

    if (locDefault || savedLocations.length === 0) {
      setCity(locCity);
    }

    setShowLocationForm(false);
    setEditingLocId(null);
    setLocSuccess(editingLocId ? 'Location updated.' : 'New location saved.');
    setTimeout(() => setLocSuccess(''), 3000);
  };

  const handleSetDefault = (loc) => {
    setDefaultLocation(loc.id);
    setCity(loc.city);
    setLocSuccess(`${loc.label} (${loc.city}) set as default pickup location.`);
    setTimeout(() => setLocSuccess(''), 3000);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const displayName = user?.name || (user?.phone ? `+91 ${user.phone}` : 'Guest User');
  const avatarLetter = (user?.name?.trim()?.[0] || 'U').toUpperCase();

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      {/* Charcoal Signature Profile Header */}
      <div className="relative overflow-hidden rounded-3xl border border-[#2A332D] bg-[#141816] p-6 text-white shadow-xl sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#97C353]/15 blur-2xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#97C353] text-2xl font-extrabold text-[#141816] shadow-md">
              {isAuthenticated ? avatarLetter : <User className="h-7 w-7" />}
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-2xl font-extrabold tracking-tight text-white">
                {isAuthenticated ? displayName : 'Your Account'}
              </h1>
              {isAuthenticated ? (
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#C8D8B2] sm:text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#97C353]" />
                    +91 {user.phone}
                  </span>
                  {user.email && (
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-[#97C353]" />
                      {user.email}
                    </span>
                  )}
                </div>
              ) : (
                <p className="mt-1 text-sm text-[#B7C7A3]">
                  Login to manage your profile details &amp; saved pickup locations.
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isAuthenticated ? (
              <>
                <Link
                  to="/orders"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#97C353] px-4 py-2 text-xs font-bold text-[#141816] transition hover:bg-[#A4CF5E] sm:text-sm"
                >
                  <PackageCheck className="h-4 w-4" />
                  My Orders
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-500/20 hover:text-rose-200 sm:text-sm"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                state={{ from: '/profile' }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#97C353] px-5 py-2.5 text-sm font-bold text-[#141816] transition hover:bg-[#A4CF5E]"
              >
                <LogIn className="h-4 w-4" />
                Login with OTP
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Appearance / Light & Dark Mode Toggle */}
      <section className="rounded-3xl border border-[#CBE0A5] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#141816]">Appearance &amp; Theme</h2>
            <p className="text-xs text-[#586355] sm:text-sm">
              Choose between Light Mode and Dark Mode across the entire app.
            </p>
          </div>
          <span className="shrink-0 whitespace-nowrap rounded-full bg-[#E5F0D2] px-3 py-1 text-xs font-bold text-[#3D5718]">
            {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${
              theme === 'light'
                ? 'border-[#97C353] bg-[#F2F8E9] ring-2 ring-[#97C353]/40'
                : 'border-slate-200 bg-slate-50 hover:border-[#97C353]/60'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#97C353] text-[#141816]">
                <Sun className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-[#141816]">Light Mode</p>
                <p className="text-xs text-[#586355]">
                  Soft Cream &amp; {accentOptions.find((o) => o.id === accent)?.label || 'Lime'}
                </p>
              </div>
            </div>
            {theme === 'light' && (
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#141816] text-[#97C353]">
                <Check className="h-3.5 w-3.5" />
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${
              theme === 'dark'
                ? 'border-[#97C353] bg-[#141816] text-white ring-2 ring-[#97C353]/50'
                : 'border-slate-200 bg-slate-50 hover:border-[#97C353]/60'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1F2722] text-[#97C353]">
                <Moon className="h-5 w-5" />
              </span>
              <div>
                <p
                  className={`text-sm font-bold ${
                    theme === 'dark' ? 'text-white' : 'text-[#141816]'
                  }`}
                >
                  Dark Mode
                </p>
                <p
                  className={`text-xs ${
                    theme === 'dark' ? 'text-[#B7C7A3]' : 'text-[#586355]'
                  }`}
                >
                  Dark {accentOptions.find((o) => o.id === accent)?.label || 'Lime'} Theme
                </p>
              </div>
            </div>
            {theme === 'dark' && (
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#97C353] text-[#141816]">
                <Check className="h-3.5 w-3.5" />
              </span>
            )}
          </button>
        </div>

        {/* Accent Color Theme Selector */}
        <div className="mt-5 border-t border-[#CBE0A5]/70 pt-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#141816]">App Accent Color</h3>
              <p className="text-xs text-[#586355]">
                Pick your favorite color — saved automatically in your browser.
              </p>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-[#E5F0D2] px-2.5 py-1 text-[11px] font-bold capitalize text-[#3D5718]">
              {accent}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {accentOptions.map((opt) => {
              const active = accent === opt.id;
              const checkColor =
                opt.id === 'blue' || opt.id === 'orange' ? '#FFFFFF' : '#141816';
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAccent(opt.id)}
                  className={`flex items-center gap-2.5 rounded-2xl border p-3 text-left transition ${
                    active
                      ? 'border-[#97C353] bg-[#F2F8E9] ring-2 ring-[#97C353]/40'
                      : 'border-slate-200 bg-slate-50 hover:border-[#97C353]/60'
                  }`}
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-sm"
                    style={{ backgroundColor: opt.swatch }}
                  >
                    {active && (
                      <Check className="h-4 w-4" style={{ color: checkColor }} strokeWidth={3} />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-[#141816]">{opt.label}</p>
                    <p className="truncate text-[10px] text-[#586355]">{opt.hint}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {isAuthenticated && (
        <>
          {/* Personal Information (Editable Name, Mobile Number, Email) */}
          <section className="rounded-3xl border border-[#CBE0A5] bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#141816]">Personal Information</h2>
                <p className="text-xs text-[#586355] sm:text-sm">
                  Edit your name, mobile number, or email address anytime.
                </p>
              </div>

              {!editingInfo && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingInfo(true);
                    setInfoError('');
                    setInfoSuccess('');
                  }}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#141816] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#242B26]"
                >
                  <Pencil className="h-3.5 w-3.5 text-[#97C353]" />
                  Edit Info
                </button>
              )}
            </div>

            {infoSuccess && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#97C353]/50 bg-[#E5F0D2] px-3.5 py-2.5 text-xs font-semibold text-[#3D5718]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {infoSuccess}
              </div>
            )}

            {infoError && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {infoError}
              </div>
            )}

            {editingInfo ? (
              <form onSubmit={handleSaveInfo} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#141816]">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#97C353]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#141816]">
                      Mobile Number
                    </label>
                    <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 focus-within:border-[#97C353]">
                      <span className="mr-2 text-sm font-bold text-[#586355]">+91</span>
                      <input
                        required
                        type="tel"
                        maxLength={10}
                        value={phoneInput}
                        onChange={(e) =>
                          setPhoneInput(e.target.value.replace(/\D/g, '').slice(0, 10))
                        }
                        placeholder="10-digit mobile number"
                        className="w-full bg-transparent py-2.5 text-sm outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#141816]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#97C353]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#97C353] px-5 py-2.5 text-sm font-bold text-[#141816] transition hover:bg-[#A4CF5E]"
                  >
                    <Check className="h-4 w-4" />
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingInfo(false);
                      setNameInput(user.name || '');
                      setPhoneInput(user.phone || '');
                      setEmailInput(user.email || '');
                      setInfoError('');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-[#586355] hover:bg-slate-100"
                  >
                    <X className="h-4 w-4" />
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#DFECC7] bg-[#F6FAF0] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#586355]">
                    Full Name
                  </p>
                  <p className="mt-1 truncate text-sm font-bold text-[#141816]">
                    {user.name || 'Not added yet'}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#DFECC7] bg-[#F6FAF0] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#586355]">
                    Mobile Number
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#141816]">+91 {user.phone}</p>
                </div>
                <div className="rounded-2xl border border-[#DFECC7] bg-[#F6FAF0] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#586355]">
                    Email Address
                  </p>
                  <p className="mt-1 truncate text-sm font-bold text-[#141816]">
                    {user.email || 'Not added yet'}
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Saved Pickup Locations */}
          <section className="rounded-3xl border border-[#CBE0A5] bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#141816]">Saved Pickup Locations</h2>
                <p className="text-xs text-[#586355] sm:text-sm">
                  Save your address here to auto-fill when booking a pickup order.
                </p>
              </div>
              {!showLocationForm && (
                <button
                  type="button"
                  onClick={openAddLocation}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#97C353] px-4 py-2 text-xs font-bold text-[#141816] transition hover:bg-[#A4CF5E] sm:text-sm"
                >
                  <Plus className="h-4 w-4" />
                  Add Location
                </button>
              )}
            </div>

            {locSuccess && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#97C353]/50 bg-[#E5F0D2] px-3.5 py-2.5 text-xs font-semibold text-[#3D5718]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {locSuccess}
              </div>
            )}

            {showLocationForm && (
              <form
                onSubmit={handleSaveLocation}
                className="mb-5 space-y-4 rounded-2xl border border-[#CBE0A5] bg-[#F6FAF0] p-4 sm:p-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#141816]">
                    {editingLocId ? 'Edit Saved Location' : 'Add New Pickup Location'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowLocationForm(false)}
                    className="rounded-lg p-1 text-[#586355] hover:bg-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {locError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                    {locError}
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#141816]">
                    Address Label
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {LABEL_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const active = locLabel === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setLocLabel(opt.id)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                            active
                              ? 'bg-[#141816] text-[#97C353]'
                              : 'border border-slate-200 bg-white text-[#586355] hover:border-[#97C353]'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {opt.id}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#141816]">
                      City (Tamil Nadu)
                    </label>
                    <LocationPicker city={locCity} setCity={setLocCity} variant="full" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#141816]">
                      6-Digit Pincode
                    </label>
                    <input
                      required
                      type="text"
                      maxLength={6}
                      value={locPincode}
                      onChange={(e) =>
                        setLocPincode(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      placeholder="e.g. 600001"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#97C353]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#141816]">
                    Full Address &amp; Landmark
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={locAddress}
                    onChange={(e) => setLocAddress(e.target.value)}
                    placeholder="House / Flat No, Street Name, Area, Landmark..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#97C353]"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#141816]">
                  <input
                    type="checkbox"
                    checked={locDefault}
                    onChange={(e) => setLocDefault(e.target.checked)}
                    className="h-4 w-4 accent-[#6B942D]"
                  />
                  Set as default pickup location for orders
                </label>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#141816] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#232925]"
                  >
                    <Check className="h-4 w-4 text-[#97C353]" />
                    {editingLocId ? 'Update Location' : 'Save Location'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowLocationForm(false)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#586355] hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {savedLocations.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#CBE0A5] bg-[#F6FAF0] p-6 text-center">
                <MapPin className="mx-auto mb-2 h-8 w-8 text-[#6B942D]" />
                <p className="text-sm font-bold text-[#141816]">No saved locations yet</p>
                <p className="mt-1 text-xs text-[#586355]">
                  Add your Home or Work address to make pickup checkout super fast.
                </p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {savedLocations.map((loc) => (
                  <div
                    key={loc.id}
                    className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                      loc.isDefault
                        ? 'border-[#97C353] bg-[#F2F8E9]'
                        : 'border-[#DFECC7] bg-[#F6FAF0]'
                    }`}
                  >
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#141816]">
                          <MapPin className="h-4 w-4 text-[#6B942D]" />
                          {loc.label}
                        </span>
                        {loc.isDefault && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#97C353] px-2.5 py-0.5 text-[10px] font-bold text-[#141816]">
                            <Star className="h-3 w-3 fill-[#141816]" />
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed text-[#586355] sm:text-sm">
                        {loc.address}
                      </p>
                      <p className="mt-1 text-xs font-bold text-[#141816]">
                        {loc.city} — {loc.pincode}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#CBE0A5]/60 pt-3">
                      {!loc.isDefault && (
                        <button
                          type="button"
                          onClick={() => handleSetDefault(loc)}
                          className="rounded-lg bg-[#141816] px-2.5 py-1.5 text-[11px] font-bold text-[#97C353] transition hover:bg-[#232925]"
                        >
                          Use as Default
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditLocation(loc)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#141816] hover:border-[#97C353]"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteLocation(loc.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {/* Quick Actions */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Link
          to="/sell/sell-old-phone"
          className="flex items-center gap-3 rounded-2xl border border-[#CBE0A5] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#97C353]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#141816] text-[#97C353]">
            <Smartphone className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-[#141816]">Sell Phone</p>
            <p className="text-xs text-[#586355]">Instant quote</p>
          </div>
        </Link>

        <Link
          to="/sell/sell-old-laptop"
          className="flex items-center gap-3 rounded-2xl border border-[#CBE0A5] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#97C353]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#97C353] text-[#141816]">
            <Laptop className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-[#141816]">Sell Laptop</p>
            <p className="text-xs text-[#586355]">Same-day pickup</p>
          </div>
        </Link>

        <Link
          to="/orders"
          className="flex items-center gap-3 rounded-2xl border border-[#CBE0A5] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#97C353]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5F0D2] text-[#3D5718]">
            <PackageCheck className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-[#141816]">My Orders</p>
            <p className="text-xs text-[#586355]">Track pickups</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
