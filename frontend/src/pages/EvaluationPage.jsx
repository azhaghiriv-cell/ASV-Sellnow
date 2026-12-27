import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BatteryWarning,
  Box,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Cpu,
  FileText,
  Lock,
  LogIn,
  Plug,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Volume2,
  Wifi,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const ISSUE_ICON_MAP = {
  battery: BatteryWarning,
  frontCamera: Camera,
  backCamera: Camera,
  speakerMic: Volume2,
  audioCam: Volume2,
  chargingPort: Plug,
  ports: Plug,
  wifiNetwork: Wifi,
  wifi: Wifi,
  biometric: Lock,
  keyboard: Cpu,
  trackpad: Cpu,
  buttons: Smartphone,
};

const PHYSICAL_FA_ICONS = {
  screenSpot: ['fa-solid fa-circle-check', 'fa-solid fa-circle-exclamation', 'fa-solid fa-triangle-exclamation'],
  touchGlass: ['fa-solid fa-shield-halved', 'fa-solid fa-circle-dot', 'fa-solid fa-burst'],
  bodyFrame: ['fa-solid fa-mobile-screen-button', 'fa-solid fa-screwdriver-wrench', 'fa-solid fa-circle-xmark'],
  screenHinge: ['fa-solid fa-laptop', 'fa-solid fa-triangle-exclamation', 'fa-solid fa-circle-xmark'],
  bodyPalmrest: ['fa-solid fa-laptop-code', 'fa-solid fa-screwdriver-wrench', 'fa-solid fa-circle-xmark'],
};

const ACCESSORY_ICON_MAP = {
  charger: Plug,
  adapter: Plug,
  box: Box,
  bill: FileText,
};

export default function EvaluationPage({ city }) {
  const { categorySlug, brandSlug, modelSlug } = useParams();
  const [searchParams] = useSearchParams();
  const variantSlug = searchParams.get('variant');
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, savedLocations, defaultLocation } = useAuth();
  const draftKey = `eval_draft_${categorySlug}_${brandSlug}_${modelSlug}_${variantSlug || 'default'}`;

  const [model, setModel] = useState(null);
  const [rules, setRules] = useState(null);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);

  // Answers state
  const [screening, setScreening] = useState({});
  const [warrantyTier, setWarrantyTier] = useState('out_of_warranty');
  const [physical, setPhysical] = useState({});
  const [hardwareIssues, setHardwareIssues] = useState([]);
  const [accessories, setAccessories] = useState([]);

  // Quote, OTP & Pickup state
  const [quoteResult, setQuoteResult] = useState(null);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [unlocked, setUnlocked] = useState(false);

  // Pickup form
  const [customerName, setCustomerName] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [pickupCity, setPickupCity] = useState(city || 'Chennai');
  const [selectedLocationId, setSelectedLocationId] = useState('');
  const [pickupSlot, setPickupSlot] = useState('Tomorrow, 10:00 AM - 1:00 PM');
  const [payoutMethod, setPayoutMethod] = useState('UPI');
  const [payoutAccount, setPayoutAccount] = useState('');
  const [imei, setImei] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [orderCreated, setOrderCreated] = useState(null);
  const [orderError, setOrderError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getModelDetail(categorySlug, brandSlug, modelSlug),
      api.getEvaluationRules(categorySlug),
    ])
      .then(([m, r]) => {
        setModel(m);
        setRules(r);
        const defaultScreening = {};
        r.screening.forEach((q) => {
          defaultScreening[q.id] = true;
        });
        setScreening(defaultScreening);

        const defaultPhysical = {};
        r.physical.forEach((g) => {
          defaultPhysical[g.id] = g.options[0].id;
        });
        setPhysical(defaultPhysical);

        try {
          const savedRaw = sessionStorage.getItem(draftKey);
          if (savedRaw) {
            const saved = JSON.parse(savedRaw);
            if (saved.screening) setScreening(saved.screening);
            if (saved.warrantyTier) setWarrantyTier(saved.warrantyTier);
            if (saved.physical) setPhysical(saved.physical);
            if (saved.hardwareIssues) setHardwareIssues(saved.hardwareIssues);
            if (saved.accessories) setAccessories(saved.accessories);
            if (saved.quoteResult) setQuoteResult(saved.quoteResult);
          }
        } catch {
          // Ignore malformed draft
        }
      })
      .finally(() => setLoading(false));
  }, [categorySlug, brandSlug, modelSlug, draftKey]);

  useEffect(() => {
    if (isAuthenticated && user) {
      setPhone(user.phone);
      setOtpToken(user.otpToken);
      setUnlocked(true);
      if (user.name && !customerName) {
        setCustomerName(user.name);
      }
      if (defaultLocation && !address && !pincode) {
        setAddress(defaultLocation.address || '');
        setPincode(defaultLocation.pincode || '');
        setPickupCity(defaultLocation.city || city || 'Chennai');
        setSelectedLocationId(defaultLocation.id);
      }
    } else {
      setOtpToken('');
      setUnlocked(false);
    }
  }, [isAuthenticated, user, defaultLocation]);

  if (loading || !model || !rules) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    );
  }

  const activeVariant =
    model.variants.find((v) => v.slug === variantSlug) || model.variants[0];

  const toggleHardware = (id) => {
    setHardwareIssues((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleAccessory = (id) => {
    setAccessories((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCalculateQuote = async () => {
    setSubmitting(true);
    try {
      const res = await api.calculateQuote({
        categorySlug,
        brandSlug,
        modelSlug,
        variantSlug: activeVariant.slug,
        screening,
        warrantyTier,
        physical,
        hardwareIssues,
        accessories,
      });
      setQuoteResult(res);
      if (isAuthenticated) {
        setUnlocked(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleProceedToLogin = () => {
    try {
      sessionStorage.setItem(
        draftKey,
        JSON.stringify({
          screening,
          warrantyTier,
          physical,
          hardwareIssues,
          accessories,
          quoteResult,
        })
      );
    } catch {
      // Ignore storage errors
    }
    navigate('/login', { state: { from: location } });
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setOtpError('');
    try {
      const res = await api.sendOtp(phone);
      setGeneratedOtp(res.generatedOtp || '');
      setOtp('');
      setOtpSent(true);
    } catch (err) {
      setOtpError(err.message);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setOtpError('');
    try {
      const res = await api.verifyOtp(phone, otp);
      setOtpToken(res.otpToken);
      setUnlocked(true);
      setShowOtpModal(false);
    } catch (err) {
      setOtpError(err.message);
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleBookPickup = async (e) => {
    e.preventDefault();
    setOrderError('');
    setSubmitting(true);
    try {
      const order = await api.createOrder({
        categorySlug,
        brandSlug,
        modelSlug,
        variantSlug: activeVariant.slug,
        city: pickupCity || city,
        otpToken,
        evaluation: {
          screening,
          warrantyTier,
          physical,
          hardwareIssues,
          accessories,
        },
        customer: {
          name: customerName,
          phone,
          address,
          pincode,
          pickupSlot,
          payoutMethod,
          payoutAccount: payoutAccount.trim(),
        },
        deviceDetails: {
          imei,
          photoUrl,
        },
      });
      setOrderCreated(order);
      try {
        sessionStorage.removeItem(draftKey);
      } catch {
        // Ignore storage errors
      }
    } catch (err) {
      setOrderError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (orderCreated) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 text-center">
        <div className="rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            OTP Verified
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-emerald-700">
            Order Received Success!
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Order Code: <span className="font-bold text-indigo-600">{orderCreated.orderCode}</span>
          </p>
          <div className="mt-6 rounded-2xl bg-slate-50 p-5 text-left text-sm">
            <p className="font-bold text-slate-900">
              {orderCreated.modelName} ({orderCreated.variantLabel})
            </p>
            <p className="mt-1 text-slate-600">
              Locked Offer:{' '}
              <span className="font-extrabold text-emerald-600">
                ₹ {orderCreated.pricing.finalPrice.toLocaleString('en-IN')}
              </span>{' '}
              via {orderCreated.customer.payoutMethod}
            </p>
            <p className="mt-1 text-slate-600">Slot: {orderCreated.customer.pickupSlot}</p>
            <p className="mt-1 text-slate-600">
              Address: {orderCreated.customer.address}, {orderCreated.city} -{' '}
              {orderCreated.customer.pincode}
            </p>
          </div>
          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={() => navigate('/orders')}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-500"
            >
              View My Pickups
            </button>
            <Link
              to="/"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Breadcrumb */}
      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
        <Link to="/" className="hover:text-indigo-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to={`/sell/${categorySlug}/${brandSlug}`} className="hover:text-indigo-600">
          {model.brandName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          to={`/sell/${categorySlug}/${brandSlug}/${modelSlug}`}
          className="hover:text-indigo-600"
        >
          {model.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-slate-900">Condition Diagnostic</span>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Main Wizard / Final Quote */}
        <div className="space-y-6 lg:col-span-8">
          {quoteResult ? (
            <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                    <Sparkles className="h-3.5 w-3.5" /> Exact Price Calculated
                  </span>
                  <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                    ₹ {quoteResult.pricing.finalPrice.toLocaleString('en-IN')}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Valid for {model.name} ({activeVariant.label}) in {city}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setQuoteResult(null);
                    try {
                      sessionStorage.removeItem(draftKey);
                    } catch {
                      // Ignore storage errors
                    }
                  }}
                  className="text-xs font-semibold text-indigo-600 hover:underline"
                >
                  Re-evaluate Device
                </button>
              </div>

              {/* Transparent Depreciation Breakdown */}
              <div className="rounded-2xl bg-slate-50 p-5">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Depreciation & Pricing Breakdown
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Base Maximum Value</span>
                    <span className="font-bold text-slate-900">
                      ₹ {quoteResult.pricing.baseMaxPrice.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-rose-600">
                    <span>Age / Warranty Depreciation</span>
                    <span>- ₹ {quoteResult.pricing.warrantyDeduction.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-rose-600">
                    <span>Screen & Body Condition</span>
                    <span>- ₹ {quoteResult.pricing.conditionDeduction.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-rose-600">
                    <span>Hardware Repair Deductions</span>
                    <span>- ₹ {quoteResult.pricing.hardwareDeduction.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-rose-600">
                    <span>Missing Accessories</span>
                    <span>- ₹ {quoteResult.pricing.accessoryDeduction.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-emerald-700">
                    <span>Final Resale Offer</span>
                    <span>₹ {quoteResult.pricing.finalPrice.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              {/* Pickup Booking Form or Login Gate */}
              {isAuthenticated ? (
                <form onSubmit={handleBookPickup} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-slate-900">
                      Schedule Free Doorstep Pickup
                    </h3>
                    <Link
                      to="/profile"
                      className="text-xs font-bold text-[#557722] hover:underline"
                    >
                      {savedLocations.length > 0 ? 'Manage Saved Locations →' : '+ Save Location in Profile'}
                    </Link>
                  </div>

                  {savedLocations.length > 0 && (
                    <div className="space-y-2 rounded-2xl border border-[#CBE0A5] bg-[#F2F8E9] p-3">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#3D5718]">
                        Saved Locations (tap to use or edit below)
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {savedLocations.map((loc) => {
                          const active = selectedLocationId === loc.id;
                          return (
                            <button
                              key={loc.id}
                              type="button"
                              onClick={() => {
                                setSelectedLocationId(loc.id);
                                setAddress(loc.address || '');
                                setPincode(loc.pincode || '');
                                setPickupCity(loc.city || city || 'Chennai');
                              }}
                              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                                active
                                  ? 'bg-[#141816] text-[#97C353]'
                                  : 'border border-[#CBE0A5] bg-white text-[#141816] hover:border-[#97C353]'
                              }`}
                            >
                              <MapPin className="h-3.5 w-3.5" />
                              {loc.label} · {loc.city}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      required
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full Name"
                      className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                    />
                    <input
                      required
                      type="text"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="6-digit Pincode"
                      className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House No, Street, Landmark..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <select
                      value={pickupSlot}
                      onChange={(e) => setPickupSlot(e.target.value)}
                      className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                    >
                      <option>Tomorrow, 10:00 AM - 1:00 PM</option>
                      <option>Tomorrow, 2:00 PM - 5:00 PM</option>
                      <option>Tomorrow, 5:00 PM - 8:00 PM</option>
                    </select>
                    <select
                      value={payoutMethod}
                      onChange={(e) => setPayoutMethod(e.target.value)}
                      className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                    >
                      <option value="UPI">Instant UPI Transfer</option>
                      <option value="Bank Transfer">IMPS / Bank Transfer</option>
                    </select>
                  </div>
                  <input
                    required
                    type="text"
                    value={payoutAccount}
                    onChange={(e) => setPayoutAccount(e.target.value)}
                    placeholder={
                      payoutMethod === 'UPI'
                        ? 'Enter UPI ID (e.g. yourname@okicici)'
                        : 'Enter Bank Account No & IFSC (e.g. 1234567890 / SBIN0001234)'
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      type="text"
                      maxLength={20}
                      value={imei}
                      onChange={(e) => setImei(e.target.value.replace(/[^a-zA-Z0-9]/g, ''))}
                      placeholder="IMEI / Serial Number (Optional)"
                      className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                    />
                    <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:border-indigo-400 hover:bg-indigo-50/40">
                      <span className="flex items-center gap-2 truncate">
                        <Camera className="h-4 w-4 shrink-0 text-indigo-600" />
                        {photoUrl ? 'Device Photo Attached' : 'Upload Device Photo (Optional)'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                  {photoUrl && (
                    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                      <img
                        src={photoUrl}
                        alt="Device preview"
                        className="h-14 w-14 rounded-lg object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setPhotoUrl('')}
                        className="text-xs font-semibold text-rose-600 hover:underline"
                      >
                        Remove photo
                      </button>
                    </div>
                  )}
                  {orderError && (
                    <p className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-600">
                      {orderError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-500 disabled:opacity-50"
                  >
                    {submitting ? 'Confirming Order...' : 'Confirm & Place Order'}
                  </button>
                </form>
              ) : (
                <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-6 text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white">
                    <LogIn className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    Login / Sign Up to Book Pickup
                  </h3>
                  <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
                    Your quote is locked! Sign in or create an account with your mobile number to
                    schedule your free doorstep pickup.
                  </p>
                  <button
                    type="button"
                    onClick={handleProceedToLogin}
                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
                  >
                    <LogIn className="h-4 w-4" />
                    Login / Sign Up to Continue
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              {/* Custom Step Indicator */}
              <div className="mb-8 flex items-center justify-between gap-2">
                {[1, 2, 3, 4].map((s) => (
                  <button
                    key={s}
                    onClick={() => setStep(s)}
                    className={`flex flex-1 flex-col items-start rounded-xl border p-2.5 text-left transition ${
                      step === s
                        ? 'border-indigo-600 bg-indigo-50/70'
                        : step > s
                        ? 'border-emerald-200 bg-emerald-50/40'
                        : 'border-slate-200 bg-slate-50/50'
                    }`}
                  >
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Step {s}
                    </span>
                    <span className="text-xs font-bold text-slate-800">
                      {s === 1
                        ? 'Core & Age'
                        : s === 2
                        ? 'Display & Body'
                        : s === 3
                        ? 'Hardware'
                        : 'Accessories'}
                    </span>
                  </button>
                ))}
              </div>

              {/* Step 1: Screening + Warranty */}
              {step === 1 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">
                      Core Functionality & Warranty
                    </h2>
                    <p className="text-sm text-slate-500">
                      Answer honestly for an accurate doorstep valuation.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {rules.screening.map((q) => (
                      <div
                        key={q.id}
                        className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-900">{q.question}</p>
                          <p className="text-xs text-slate-500">{q.hint}</p>
                        </div>
                        <div className="flex shrink-0 gap-2">
                          {[true, false].map((val) => {
                            const active = screening[q.id] === val;
                            return (
                              <button
                                key={String(val)}
                                type="button"
                                onClick={() => setScreening((p) => ({ ...p, [q.id]: val }))}
                                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                                  active
                                    ? val
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-rose-600 text-white'
                                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                                }`}
                              >
                                {val ? 'Yes' : 'No'}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div>
                    <h3 className="mb-3 text-sm font-bold text-slate-900">
                      How old is the device? (Brand Warranty Status)
                    </h3>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {rules.warrantyTiers.map((w) => {
                        const active = warrantyTier === w.id;
                        return (
                          <button
                            key={w.id}
                            type="button"
                            onClick={() => setWarrantyTier(w.id)}
                            className={`flex items-center justify-between rounded-2xl border p-3.5 text-left text-sm font-semibold transition ${
                              active
                                ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                            }`}
                          >
                            <span>{w.label}</span>
                            {active && <CheckCircle2 className="h-4 w-4 text-indigo-600" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Physical Condition */}
              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">
                      Screen & Physical Condition
                    </h2>
                    <p className="text-sm text-slate-500">
                      Select the card that best matches your device&apos;s current appearance.
                    </p>
                  </div>

                  {rules.physical.map((group) => (
                    <div key={group.id} className="space-y-2.5">
                      <h3 className="text-sm font-bold text-slate-800">{group.title}</h3>
                      <div className="grid gap-3 sm:grid-cols-3">
                        {group.options.map((opt, idx) => {
                          const active = physical[group.id] === opt.id;
                          const badgeClass =
                            idx === 0
                              ? 'bg-emerald-100 text-emerald-600'
                              : idx === 1
                              ? 'bg-amber-100 text-amber-600'
                              : 'bg-rose-100 text-rose-600';
                          const faIcon =
                            PHYSICAL_FA_ICONS[group.id]?.[idx] ||
                            (idx === 0
                              ? 'fa-solid fa-circle-check'
                              : idx === 1
                              ? 'fa-solid fa-circle-exclamation'
                              : 'fa-solid fa-circle-xmark');
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                setPhysical((p) => ({ ...p, [group.id]: opt.id }))
                              }
                              className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                                active
                                  ? 'border-indigo-600 bg-indigo-50/80 ring-2 ring-indigo-100'
                                  : 'border-slate-200 bg-white hover:border-indigo-300'
                              }`}
                            >
                              <span
                                className={`mb-2.5 flex h-8 w-8 items-center justify-center rounded-xl text-sm ${badgeClass}`}
                              >
                                <i className={faIcon} aria-hidden="true" />
                              </span>
                              <span className="text-sm font-bold text-slate-900">{opt.label}</span>
                              <span className="mt-1 text-xs text-slate-500">
                                {opt.description}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Step 3: Hardware & Battery Diagnostics */}
              {step === 3 && (
                <div className="space-y-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        Hardware & Battery Diagnostics
                      </h2>
                      <p className="text-sm text-slate-500">
                        Select any faulty components (leave unselected if everything works fine).
                      </p>
                    </div>
                    {hardwareIssues.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setHardwareIssues([])}
                        className="shrink-0 text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        Clear All
                      </button>
                    )}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {rules.hardwareIssues.map((issue) => {
                      const active = hardwareIssues.includes(issue.id);
                      const Icon = ISSUE_ICON_MAP[issue.id] || AlertTriangle;
                      return (
                        <button
                          key={issue.id}
                          type="button"
                          onClick={() => toggleHardware(issue.id)}
                          className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition ${
                            active
                              ? 'border-rose-500 bg-rose-50 text-rose-900'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                              active
                                ? 'bg-rose-500 text-white'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-bold">{issue.label}</p>
                            <p className="text-xs opacity-75">
                              {active ? 'Marked as faulty' : 'Tap if faulty'}
                            </p>
                          </div>
                          {active && <Check className="h-4 w-4 text-rose-600" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 4: Accessories */}
              {step === 4 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">
                      Original Accessories Available
                    </h2>
                    <p className="text-sm text-slate-500">
                      Having original accessories boosts your final resale offer.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    {rules.accessories.map((acc) => {
                      const active = accessories.includes(acc.id);
                      const Icon = ACCESSORY_ICON_MAP[acc.id] || ShieldCheck;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => toggleAccessory(acc.id)}
                          className={`flex flex-col items-start rounded-2xl border p-5 text-left transition ${
                            active
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                          }`}
                        >
                          <div
                            className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${
                              active
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <span className="text-sm font-bold">{acc.label}</span>
                          <span className="mt-1 text-xs opacity-75">
                            {active ? 'Included' : 'Not available'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
                <button
                  type="button"
                  disabled={step === 1}
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" /> Previous
                </button>

                {step < 4 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.min(4, s + 1))}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-500"
                  >
                    Next Step <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleCalculateQuote}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-500"
                  >
                    {submitting ? 'Calculating...' : 'Unlock Exact Price'}
                    <Sparkles className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Sticky Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
              {model.thumbnailUrl && (
                <img
                  src={model.thumbnailUrl}
                  alt={model.name}
                  className="h-16 w-16 rounded-xl bg-slate-50 object-contain p-1"
                />
              )}
              <div>
                <p className="text-xs font-semibold text-indigo-600">{model.brandName}</p>
                <h3 className="text-base font-bold text-slate-900">{model.name}</h3>
                <p className="text-xs text-slate-500">Variant: {activeVariant.label}</p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Max Resale Value</span>
                <span className="font-bold text-slate-900">
                  ₹ {activeVariant.baseMaxPrice.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Hardware Issues Selected</span>
                <span className="font-bold text-slate-900">{hardwareIssues.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Accessories Included</span>
                <span className="font-bold text-slate-900">{accessories.length}</span>
              </div>
            </div>

            <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-center">
              <p className="text-xs font-medium text-slate-500">
                {quoteResult ? 'Your Exact Offer' : 'Exact Offer'}
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {quoteResult
                  ? `₹ ${quoteResult.pricing.finalPrice.toLocaleString('en-IN')}`
                  : '₹ XX,XXX'}
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* OTP Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <h3 className="text-xl font-extrabold text-slate-900">Unlock Your Exact Quote</h3>
            <p className="mt-1 text-sm text-slate-500">
              Verify your mobile number to view your final valuation & schedule free pickup.
            </p>

            {!otpSent ? (
              <form onSubmit={handleSendOtp} className="mt-5 space-y-4">
                <div className="flex items-center rounded-xl border border-slate-200 px-3 py-2.5">
                  <span className="mr-2 text-sm font-bold text-slate-500">+91</span>
                  <input
                    required
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="10-digit mobile number"
                    className="w-full text-sm outline-none"
                  />
                </div>
                {otpError && <p className="text-xs font-medium text-rose-600">{otpError}</p>}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-500"
                >
                  Get OTP
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4">
                <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-center">
                  <p className="text-xs font-medium text-indigo-700">
                    Site OTP generated for +91 {phone}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold tracking-[0.35em] text-indigo-900">
                    {generatedOtp}
                  </p>
                </div>
                <input
                  required
                  type="text"
                  maxLength={4}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 4-digit OTP"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-center text-lg font-bold tracking-widest outline-none focus:border-indigo-500"
                />
                {otpError && <p className="text-xs font-medium text-rose-600">{otpError}</p>}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-500"
                >
                  Verify OTP & Reveal Price
                </button>
                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="font-semibold text-indigo-600 hover:underline"
                  >
                    Regenerate OTP
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtp('');
                      setOtpError('');
                    }}
                    className="font-semibold text-slate-500 hover:underline"
                  >
                    Change Number
                  </button>
                </div>
              </form>
            )}

            <button
              type="button"
              onClick={() => setShowOtpModal(false)}
              className="mt-4 w-full text-center text-xs font-semibold text-slate-400 hover:text-slate-600"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
