import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  KeyRound,
  MapPin,
  PackageCheck,
  Phone,
  RefreshCw,
  UserCheck,
} from 'lucide-react';
import { api } from '../api/client';

const STATUS_STYLE = {
  'Order Received': 'bg-emerald-50 text-emerald-700',
  'Pickup Scheduled': 'bg-blue-50 text-blue-700',
  'Pickup Pending OTP': 'bg-amber-50 text-amber-800',
  'Pickup Successful': 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-rose-50 text-rose-700',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = (showLoader = false) => {
    if (showLoader) setLoading(true);
    api
      .getOrders()
      .then(setOrders)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders(true);
    const interval = setInterval(() => fetchOrders(false), 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Scheduled Doorstep Pickups</h1>
          <p className="text-sm text-slate-500">
            Track your device sell orders, assigned pickup executive, and pickup OTP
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
          {orders.map((o) => (
            <div
              key={o.orderCode}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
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
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-xs text-slate-500">Locked Offer ({o.customer?.payoutMethod})</p>
                  <p className="text-2xl font-extrabold text-emerald-600">
                    ₹ {o.pricing?.finalPrice?.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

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
          ))}
        </div>
      )}
    </div>
  );
}
