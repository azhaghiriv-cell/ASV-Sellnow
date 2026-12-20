import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, KeyRound, Phone, ShieldCheck, Smartphone, User } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import LocationPicker from '../components/LocationPicker';

export default function LoginPage({ city = 'Chennai', setCity }) {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo =
    (location.state?.from?.pathname || '') + (location.state?.from?.search || '') || '/';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.sendOtp(phone.trim());
      setGeneratedOtp(res.generatedOtp || '');
      setOtp('');
      setOtpSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const cleanPhone = phone.trim();
      const cleanName = name.trim();
      const res = await api.verifyOtp(cleanPhone, otp.trim(), cleanName);
      login({
        phone: res.user?.phone || cleanPhone,
        name: res.user?.name || cleanName,
        otpToken: res.otpToken,
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Smartphone className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Login / Sign Up</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {location.state?.from
              ? 'Please login or sign up with your mobile number to evaluate and sell your device.'
              : 'Login or sign up with your mobile number to sell devices and manage your pickups.'}
          </p>
        </div>

        {!otpSent ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Your Name
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 focus-within:border-blue-500 focus-within:bg-white">
                <User className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full bg-transparent text-sm text-slate-900 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Mobile Number
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 focus-within:border-blue-500 focus-within:bg-white">
                <Phone className="h-4 w-4 text-slate-400" />
                <span className="text-sm font-semibold text-slate-500">+91</span>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  pattern="\d{10}"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit mobile number"
                  className="w-full bg-transparent text-sm text-slate-900 outline-none"
                />
              </div>
            </div>

            {setCity && (
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Your Location (Tamil Nadu)
                </label>
                <LocationPicker city={city} setCity={setCity} variant="full" />
              </div>
            )}

            {error && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || phone.length !== 10}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? 'Sending OTP...' : 'Send OTP'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="rounded-2xl bg-blue-50 p-3.5 text-xs text-blue-800">
              <p className="font-semibold">OTP sent to +91 {phone}</p>
              {generatedOtp && (
                <p className="mt-1">
                  Demo OTP:{' '}
                  <span className="rounded bg-white px-2 py-0.5 font-mono font-bold text-blue-700">
                    {generatedOtp}
                  </span>
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Enter 4-Digit OTP
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 focus-within:border-blue-500 focus-within:bg-white">
                <KeyRound className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  maxLength={4}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="4-digit OTP"
                  className="w-full bg-transparent font-mono text-sm tracking-widest text-slate-900 outline-none"
                />
              </div>
            </div>

            {setCity && (
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Your Location (Tamil Nadu)
                </label>
                <LocationPicker city={city} setCity={setCity} variant="full" />
              </div>
            )}

            {error && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || otp.length !== 4}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4" />
              {submitting ? 'Verifying...' : 'Verify & Continue'}
            </button>

            <button
              type="button"
              onClick={() => {
                setOtpSent(false);
                setOtp('');
                setError('');
              }}
              className="w-full text-center text-xs font-semibold text-slate-500 hover:text-slate-700"
            >
              Change mobile number
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <Link to="/" className="text-xs font-semibold text-slate-500 hover:text-blue-600">
            ← Continue browsing devices
          </Link>
        </div>
      </div>
    </div>
  );
}
