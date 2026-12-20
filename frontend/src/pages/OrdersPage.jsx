import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Download,
  KeyRound,
  LogIn,
  MapPin,
  PackageCheck,
  Phone,
  RefreshCw,
  Smartphone,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const STATUS_STYLE = {
  'Order Received': 'bg-emerald-50 text-emerald-700',
  'Pickup Scheduled': 'bg-blue-50 text-blue-700',
  'Pickup Pending OTP': 'bg-amber-50 text-amber-800',
  'Pickup Successful': 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-rose-50 text-rose-700',
};

const PICKUP_SLOTS = [
  'Tomorrow, 10:00 AM - 1:00 PM',
  'Tomorrow, 2:00 PM - 5:00 PM',
  'Tomorrow, 5:00 PM - 8:00 PM',
];

const NON_EDITABLE_STATUSES = ['Pickup Successful', 'Completed', 'Cancelled'];

export default function OrdersPage() {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reschedulingCode, setReschedulingCode] = useState('');
  const [newSlot, setNewSlot] = useState(PICKUP_SLOTS[0]);
  const [busyCode, setBusyCode] = useState('');

  const fetchOrders = (showLoader = false) => {
    if (!isAuthenticated) return;
    if (showLoader) setLoading(true);
    setError('');
    api
      .getOrders()
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const handleDownloadReceipt = (order) => {
    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>ASV Mobiles Receipt - ${order.orderCode}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; padding: 32px; max-width: 680px; margin: auto; }
    h1 { font-size: 22px; margin: 0 0 4px; color: #1d4ed8; }
    .meta { color: #64748b; font-size: 13px; margin-bottom: 24px; }
    .card { border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; margin-bottom: 16px; }
    .row { display: flex; justify-content: space-between; font-size: 14px; padding: 6px 0; border-bottom: 1px solid #f1f5f9; }
    .row:last-child { border-bottom: none; }
    .total { font-size: 18px; font-weight: 800; color: #047857; }
  </style>
</head>
<body>
  <h1>ASV Mobiles — Pickup Order Receipt</h1>
  <div class="meta">Order Code: <strong>${order.orderCode}</strong> · Status: <strong>${order.status}</strong> · Date: ${order.createdAt ? new Date(order.createdAt).toLocaleString('en-IN') : ''}</div>
  <div class="card">
    <div class="row"><span>Device</span><strong>${order.brandName || ''} ${order.modelName} (${order.variantLabel})</strong></div>
    ${order.deviceDetails?.imei ? `<div class="row"><span>IMEI / Serial</span><strong>${order.deviceDetails.imei}</strong></div>` : ''}
    <div class="row"><span>Customer</span><strong>${order.customer?.name || ''} (+91 ${order.customer?.phone || ''})</strong></div>
    <div class="row"><span>Pickup Address</span><span>${order.customer?.address || ''}, ${order.city || ''} - ${order.customer?.pincode || ''}</span></div>
    <div class="row"><span>Pickup Slot</span><span>${order.customer?.pickupSlot || ''}</span></div>
    <div class="row"><span>Payout Method</span><span>${order.customer?.payoutMethod || ''}${order.customer?.payoutAccount ? ` (${order.customer.payoutAccount})` : ''}</span></div>
  </div>
  <div class="card">
    <div class="row"><span>Base Maximum Value</span><span>₹ ${(order.pricing?.baseMaxPrice || 0).toLocaleString('en-IN')}</span></div>
    <div class="row"><span>Final Resale Offer</span><span class="total">₹ ${(order.pricing?.finalPrice || 0).toLocaleString('en-IN')}</span></div>
  </div>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ASV-Receipt-${order.orderCode}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isAuthenticated) {
      setOrders([]);
      return;
    }
    fetchOrders(true);
    const interval = setInterval(() => fetchOrders(false), 5000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const handleCancelOrder = async (orderCode) => {
    setBusyCode(orderCode);
    setError('');
    try {
      const updated = await api.cancelOrder(orderCode);
      setOrders((prev) => prev.map((o) => (o.orderCode === orderCode ? updated : o)));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyCode('');
    }
  };

  const handleRescheduleSubmit = async (e, orderCode) => {
    e.preventDefault();
    setBusyCode(orderCode);
    setError('');
    try {
      const updated = await api.rescheduleOrder(orderCode, newSlot);
      setOrders((prev) => prev.map((o) => (o.orderCode === orderCode ? updated : o)));
      setReschedulingCode('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyCode('');
    }
  };

  const handleDownloadReceipt = (order) => {
    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>ASV Mobiles Receipt - ${order.orderCode}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; padding: 32px; max-width: 680px; margin: auto; }
    h1 { font-size: 22px; margin: 0 0 4px; color: #1d4ed8; }
    .meta { color: #64748b; font-size: 13px; margin-bottom: 24px; }
    .card { border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; margin-bottom: 16px; }
    .row { display: flex; justify-content: space-between; font-size: 14px; padding: 6px 0; border-bottom: 1px solid #f1f5f9; }
    .row:last-child { border-bottom: none; }
    .total { font-size: 18px; font-weight: 800; color: #047857; }
  </style>
</head>
<body>
  <h1>ASV Mobiles — Pickup Order Receipt</h1>
  <div class="meta">Order Code: <strong>${order.orderCode}</strong> · Status: <strong>${order.status}</strong> · Date: ${order.createdAt ? new Date(order.createdAt).toLocaleString('en-IN') : ''}</div>
  <div class="card">
    <div class="row"><span>Device</span><strong>${order.brandName || ''} ${order.modelName} (${order.variantLabel})</strong></div>
    ${order.deviceDetails?.imei ? `<div class="row"><span>IMEI / Serial</span><strong>${order.deviceDetails.imei}</strong></div>` : ''}
    <div class="row"><span>Customer</span><strong>${order.customer?.name || ''} (+91 ${order.customer?.phone || ''})</strong></div>
    <div class="row"><span>Pickup Address</span><span>${order.customer?.address || ''}, ${order.city || ''} - ${order.customer?.pincode || ''}</span></div>
    <div class="row"><span>Pickup Slot</span><span>${order.customer?.pickupSlot || ''}</span></div>
    <div class="row"><span>Payout Method</span><span>${order.customer?.payoutMethod || ''}${order.customer?.payoutAccount ? ` (${order.customer.payoutAccount})` : ''}</span></div>
  </div>
  <div class="card">
    <div class="row"><span>Base Maximum Value</span><span>₹ ${(order.pricing?.baseMaxPrice || 0).toLocaleString('en-IN')}</span></div>
    <div class="row"><span>Final Resale Offer</span><span class="total">₹ ${(order.pricing?.finalPrice || 0).toLocaleString('en-IN')}</span></div>
  </div>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ASV-Receipt-${order.orderCode}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <LogIn className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Login to View Your Orders</h1>
          <p className="mt-2 text-sm text-slate-500">
            Sign in with your mobile number to view your scheduled doorstep pickups, cancel, or
            reschedule your orders.
          </p>
          <Link
            to="/login"
            state={{ from: location }}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
          >
            <LogIn className="h-4 w-4" />
            Login / Sign Up
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Doorstep Pickups</h1>
          <p className="text-sm text-slate-500">
            Showing orders for +91 {user?.phone} — track, reschedule, or cancel anytime
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fetchOrders(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <Link
            to="/"
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
          >
            + Sell Another Device
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          <div className="h-28 animate-pulse rounded-2xl bg-slate-200" />
          <div className="h-28 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <PackageCheck className="mx-auto h-10 w-10 text-slate-400" />
          <p className="mt-3 text-sm font-semibold text-slate-700">No pickups scheduled yet.</p>
          <p className="mt-1 text-xs text-slate-500">
            Evaluate a Phone or Laptop to lock in a quote and schedule a pickup.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => {
            const canEdit = !NON_EDITABLE_STATUSES.includes(o.status);
            return (
              <div
                key={o.orderCode}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-4">
                    {o.deviceDetails?.photoUrl && (
                      <img
                        src={o.deviceDetails.photoUrl}
                        alt={o.modelName}
                        className="h-16 w-16 shrink-0 rounded-xl border border-slate-200 object-cover"
                      />
                    )}
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
                          {o.orderCode}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            STATUS_STYLE[o.status] || 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {o.status}
                        </span>
                      </div>
                      <h2 className="text-base font-bold text-slate-900">
                        {o.modelName} ({o.variantLabel})
                      </h2>
                      <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {o.city} · {o.customer?.pincode}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {o.customer?.pickupSlot}
                        </span>
                        {o.deviceDetails?.imei && (
                          <span className="flex items-center gap-1">
                            <Smartphone className="h-3.5 w-3.5" />
                            IMEI: {o.deviceDetails.imei}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs text-slate-500">
                      Locked Offer ({o.customer?.payoutMethod}
                      {o.customer?.payoutAccount ? ` · ${o.customer.payoutAccount}` : ''})
                    </p>
                    <p className="text-2xl font-extrabold text-emerald-600">
                      ₹ {o.pricing?.finalPrice?.toLocaleString('en-IN')}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleDownloadReceipt(o)}
                      className="mt-1.5 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 transition hover:bg-slate-100"
                    >
                      <Download className="h-3 w-3" />
                      Download Receipt
                    </button>
                  </div>
                </div>

                {/* Cancel / Reschedule Actions */}
                {canEdit && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    {reschedulingCode === o.orderCode ? (
                      <form
                        onSubmit={(e) => handleRescheduleSubmit(e, o.orderCode)}
                        className="flex flex-wrap items-center gap-2"
                      >
                        <select
                          value={newSlot}
                          onChange={(e) => setNewSlot(e.target.value)}
                          className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-blue-500"
                        >
                          {PICKUP_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                        <button
                          type="submit"
                          disabled={busyCode === o.orderCode}
                          className="rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                          Save Slot
                        </button>
                        <button
                          type="button"
                          onClick={() => setReschedulingCode('')}
                          className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          Close
                        </button>
                      </form>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setReschedulingCode(o.orderCode);
                            setNewSlot(o.customer?.pickupSlot || PICKUP_SLOTS[0]);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <Calendar className="h-3.5 w-3.5" />
                          Reschedule Pickup
                        </button>
                        <button
                          type="button"
                          disabled={busyCode === o.orderCode}
                          onClick={() => handleCancelOrder(o.orderCode)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          {busyCode === o.orderCode ? 'Updating...' : 'Cancel Order'}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Assigned Pickup Employee */}
                {o.assignedEmployee?.name && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-2.5 text-xs">
                    <div className="flex items-center gap-2 font-semibold text-blue-900">
                      <UserCheck className="h-4 w-4 text-blue-600" />
                      <span>Pickup Executive: {o.assignedEmployee.name}</span>
                    </div>
                    <a
                      href={`tel:${o.assignedEmployee.phone}`}
                      className="inline-flex items-center gap-1 font-bold text-blue-700 hover:underline"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      +91 {o.assignedEmployee.phone}
                    </a>
                  </div>
                )}

                {/* Pickup Confirmation OTP Banner (when admin triggers pickup) */}
                {o.status === 'Pickup Pending OTP' && o.pickupOtp && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-200/70 text-amber-800">
                        <KeyRound className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-amber-900">
                          Pickup Confirmation OTP
                        </p>
                        <p className="text-[11px] text-amber-700">
                          Share this OTP with the pickup executive to complete your pickup
                        </p>
                      </div>
                    </div>
                    <span className="rounded-xl bg-white px-4 py-1.5 text-xl font-extrabold tracking-[0.3em] text-amber-900 shadow-xs">
                      {o.pickupOtp}
                    </span>
                  </div>
                )}

                {/* Pickup Successful Banner */}
                {o.status === 'Pickup Successful' && (
                  <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Pickup Successful! Your device has been picked up and verified.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
