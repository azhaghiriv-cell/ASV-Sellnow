import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  IndianRupee,
  KeyRound,
  Laptop,
  Lock,
  LogOut,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import AdminCatalogManager from '../components/AdminCatalogManager';

const STATUS_SELECT_OPTIONS = [
  { value: 'Order Received', label: 'Order Received' },
  { value: 'Pickup Scheduled', label: 'Pickup Scheduled' },
  { value: 'Picked Up', label: 'I Pick Up (Send OTP)' },
  { value: 'Cancelled', label: 'Cancelled' },
];

const STATUS_BADGE = {
  'Order Received': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Pickup Scheduled': 'bg-blue-50 text-blue-700 border-blue-200',
  Scheduled: 'bg-blue-50 text-blue-700 border-blue-200',
  'Pickup Pending OTP': 'bg-amber-50 text-amber-800 border-amber-300',
  'Pickup Successful': 'bg-emerald-100 text-emerald-800 border-emerald-300',
  Completed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function AdminPage() {
  const { isAdminAuthenticated, admin, adminLogin, adminLogout } = useAuth();
  const [adminUser, setAdminUser] = useState('admin');
  const [adminPass, setAdminPass] = useState('');
  const [adminAuthError, setAdminAuthError] = useState('');
  const [adminLoggingIn, setAdminLoggingIn] = useState(false);

  const [orders, setOrders] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    orderReceived: 0,
    scheduled: 0,
    completed: 0,
    totalValue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [updatingCode, setUpdatingCode] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Employee creation form
  const [empName, setEmpName] = useState('');
  const [empPhone, setEmpPhone] = useState('');
  const [empSaving, setEmpSaving] = useState(false);

  // Per-order pickup OTP inputs
  const [pickupOtps, setPickupOtps] = useState({});
  const location = useLocation();
  const isProductsPage = location.pathname.startsWith('/admin/products');
  const [productCategory, setProductCategory] = useState('sell-old-phone');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [orderData, empList] = await Promise.all([
        api.adminGetOrders(),
        api.adminGetEmployees(),
      ]);
      setOrders(orderData.orders || []);
      if (orderData.stats) setStats(orderData.stats);
      setEmployees(empList || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdminAuthenticated) {
      loadData();
    }
  }, [isAdminAuthenticated]);

  const handleAdminLoginSubmit = async (e) => {
    e.preventDefault();
    setAdminAuthError('');
    setAdminLoggingIn(true);
    try {
      const res = await api.adminLogin(adminUser, adminPass);
      adminLogin({ username: res.admin?.username || adminUser, token: res.token });
      setAdminPass('');
    } catch (err) {
      setAdminAuthError(err.message);
    } finally {
      setAdminLoggingIn(false);
    }
  };

  const handleCreateEmployee = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setEmpSaving(true);
    try {
      const created = await api.adminCreateEmployee({ name: empName, phone: empPhone });
      setEmployees((prev) => [created, ...prev]);
      setEmpName('');
      setEmpPhone('');
      setNotice(`Employee "${created.name}" (+91 ${created.phone}) added.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setEmpSaving(false);
    }
  };

  const handleDeleteEmployee = async (id) => {
    setError('');
    try {
      await api.adminDeleteEmployee(id);
      setEmployees((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAssignEmployee = async (orderCode, employeeId) => {
    setUpdatingCode(orderCode);
    setError('');
    setNotice('');
    try {
      const updated = await api.adminAssignEmployee(orderCode, employeeId || null);
      setOrders((prev) =>
        prev.map((o) => (o.orderCode === orderCode ? updated : o))
      );
      if (updated.assignedEmployee?.name) {
        setNotice(
          `Assigned ${updated.assignedEmployee.name} (+91 ${updated.assignedEmployee.phone}) to ${orderCode}.`
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingCode('');
    }
  };

  const handleStatusChange = async (orderCode, newStatus) => {
    setUpdatingCode(orderCode);
    setError('');
    setNotice('');
    try {
      const updated = await api.adminUpdateOrderStatus(orderCode, newStatus);
      setOrders((prev) =>
        prev.map((o) => (o.orderCode === orderCode ? updated : o))
      );
      if (updated.pickupOtpSent) {
        setNotice(
          `Pickup OTP sent to user for ${orderCode}. Ask the user for the OTP shown on their Orders page.`
        );
      }
      loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingCode('');
    }
  };

  const handleVerifyPickupOtp = async (e, orderCode) => {
    e.preventDefault();
    const otp = pickupOtps[orderCode] || '';
    setUpdatingCode(orderCode);
    setError('');
    setNotice('');
    try {
      const res = await api.adminVerifyPickupOtp(orderCode, otp);
      setOrders((prev) =>
        prev.map((o) => (o.orderCode === orderCode ? res.order : o))
      );
      setPickupOtps((prev) => ({ ...prev, [orderCode]: '' }));
      setNotice(`${orderCode}: Pickup Successful!`);
      loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingCode('');
    }
  };

  const handleDelete = async (orderCode) => {
    setUpdatingCode(orderCode);
    try {
      await api.adminDeleteOrder(orderCode);
      setOrders((prev) => prev.filter((o) => o.orderCode !== orderCode));
      if (selectedOrder?.orderCode === orderCode) {
        setSelectedOrder(null);
      }
      loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingCode('');
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = statusFilter === 'ALL' || o.status === statusFilter;
    const q = search.trim().toLowerCase();
    if (!q) return matchesStatus;
    const handleExportCsv = () => {
    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Order Code',
      'Status',
      'Brand',
      'Model',
      'Variant',
      'IMEI',
      'Customer Name',
      'Phone',
      'City',
      'Pincode',
      'Pickup Slot',
      'Payout Method',
      'Payout Account',
      'Offer Price',
      'Assigned Employee',
      'Created At',
    ];
    const rows = filteredOrders.map((o) => [
      o.orderCode,
      o.status,
      o.brandName,
      o.modelName,
      o.variantLabel,
      o.deviceDetails?.imei || '',
      o.customer?.name || '',
      o.customer?.phone || '',
      o.city || '',
      o.customer?.pincode || '',
      o.customer?.pickupSlot || '',
      o.customer?.payoutMethod || '',
      o.customer?.payoutAccount || '',
      o.pricing?.finalPrice || 0,
      o.assignedEmployee?.name || '',
      o.createdAt || '',
    ]);
    const csv = [headers, ...rows].map((r) => r.map(escapeCell).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `asv-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isAdminAuthenticated) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-8">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Admin Panel Login</h1>
            <p className="mt-1 text-sm text-slate-500">
              Sign in with your admin credentials to manage orders, employees, and catalog.
            </p>
          </div>
          <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Username
              </label>
              <input
                type="text"
                required
                value={adminUser}
                onChange={(e) => setAdminUser(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Password
              </label>
              <input
                type="password"
                required
                value={adminPass}
                onChange={(e) => setAdminPass(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
            {adminAuthError && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                {adminAuthError}
              </p>
            )}
            <button
              type="submit"
              disabled={adminLoggingIn}
              className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {adminLoggingIn ? 'Signing in...' : 'Sign In to Admin Panel'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
      matchesStatus &&
      (o.orderCode?.toLowerCase().includes(q) ||
        o.modelName?.toLowerCase().includes(q) ||
        o.brandName?.toLowerCase().includes(q) ||
        o.customer?.name?.toLowerCase().includes(q) ||
        o.customer?.phone?.includes(q) ||
        o.assignedEmployee?.name?.toLowerCase().includes(q) ||
        o.city?.toLowerCase().includes(q))
    );
  });

  const handleExportCsv = () => {
    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Order Code',
      'Status',
      'Brand',
      'Model',
      'Variant',
      'IMEI',
      'Customer Name',
      'Phone',
      'City',
      'Pincode',
      'Pickup Slot',
      'Payout Method',
      'Payout Account',
      'Offer Price',
      'Assigned Employee',
      'Created At',
    ];
    const rows = filteredOrders.map((o) => [
      o.orderCode,
      o.status,
      o.brandName,
      o.modelName,
      o.variantLabel,
      o.deviceDetails?.imei || '',
      o.customer?.name || '',
      o.customer?.phone || '',
      o.city || '',
      o.customer?.pincode || '',
      o.customer?.pickupSlot || '',
      o.customer?.payoutMethod || '',
      o.customer?.payoutAccount || '',
      o.pricing?.finalPrice || 0,
      o.assignedEmployee?.name || '',
      o.createdAt || '',
    ]);
    const csv = [headers, ...rows].map((r) => r.map(escapeCell).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `asv-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isAdminAuthenticated) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-8">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Admin Panel Login</h1>
            <p className="mt-1 text-sm text-slate-500">
              Sign in with your admin credentials to manage orders, employees, and catalog.
            </p>
          </div>
          <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Username
              </label>
              <input
                type="text"
                required
                value={adminUser}
                onChange={(e) => setAdminUser(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Password
              </label>
              <input
                type="password"
                required
                value={adminPass}
                onChange={(e) => setAdminPass(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
            {adminAuthError && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                {adminAuthError}
              </p>
            )}
            <button
              type="submit"
              disabled={adminLoggingIn}
              className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {adminLoggingIn ? 'Signing in...' : 'Sign In to Admin Panel'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Dedicated Admin Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <Link to="/admin/orders" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-extrabold leading-tight text-slate-900">ASV Mobiles</p>
                <p className="text-[11px] font-semibold text-indigo-600">Admin Panel</p>
              </div>
            </Link>

            <nav className="flex items-center gap-1.5">
              <NavLink
                to="/admin/orders"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    isActive || location.pathname === '/admin'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                <Package className="h-4 w-4" />
                Orders
              </NavLink>
              <NavLink
                to="/admin/products"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                <Smartphone className="h-4 w-4" />
                Add / Edit Products
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Store
            </Link>
            <button
              type="button"
              onClick={adminLogout}
              title={`Logged in as ${admin?.username || 'admin'}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {isProductsPage ? (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  Products &amp; Catalog Management
                </h1>
                <p className="text-sm text-slate-500">
                  Add new devices, edit pricing variants, upload photos, or delete models.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setProductCategory('sell-old-phone')}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    productCategory === 'sell-old-phone'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Smartphone className="h-4 w-4" />
                  Mobiles
                </button>
                <button
                  type="button"
                  onClick={() => setProductCategory('sell-old-laptop')}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    productCategory === 'sell-old-laptop'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Laptop className="h-4 w-4" />
                  Laptops
                </button>
              </div>
            </div>
            <AdminCatalogManager categorySlug={productCategory} />
          </>
        ) : (
          <>
            {/* Orders Header */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  Orders, Employees &amp; Pickup OTP
                </h1>
                <p className="text-sm text-slate-500">
                  Create pickup employees, assign them to orders, trigger pickup OTP, and verify pickup completion.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={filteredOrders.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 shadow-xs transition hover:bg-emerald-100 disabled:opacity-40"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={loadData}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
                <Link
                  to="/sell/sell-old-phone"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-blue-700"
                >
                  + Place Test Order
                </Link>
              </div>
            </div>

            {/* Summary Stats */}
            <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Total Orders</span>
                  <Package className="h-4 w-4 text-blue-600" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">{stats.totalOrders}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Order Received</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-emerald-600">{stats.orderReceived}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Pickup Successful</span>
                  <Clock className="h-4 w-4 text-indigo-600" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-indigo-600">{stats.completed}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Total Payout Value</span>
                  <IndianRupee className="h-4 w-4 text-amber-600" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">
                  ₹ {stats.totalValue.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

      {/* Employee Management Section */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-extrabold text-slate-900">
              Pickup Employees ({employees.length})
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Add pickup executives here and assign them to orders below.
          </p>
        </div>

        <form onSubmit={handleCreateEmployee} className="grid gap-3 sm:grid-cols-3">
          <input
            required
            type="text"
            value={empName}
            onChange={(e) => setEmpName(e.target.value)}
            placeholder="Employee Name (e.g. Karthik R)"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
          />
          <input
            required
            type="tel"
            maxLength={10}
            value={empPhone}
            onChange={(e) => setEmpPhone(e.target.value.replace(/\D/g, ''))}
            placeholder="10-digit Phone Number"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
          />
          <button
            type="submit"
            disabled={empSaving}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-indigo-500 disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" />
            {empSaving ? 'Adding...' : 'Create Employee'}
          </button>
        </form>

        {employees.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2.5">
            {employees.map((emp) => (
              <div
                key={emp.id}
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
              >
                <span className="font-bold text-slate-800">{emp.name}</span>
                <span className="text-slate-500">+91 {emp.phone}</span>
                <button
                  type="button"
                  onClick={() => handleDeleteEmployee(emp.id)}
                  title="Remove employee"
                  className="text-rose-500 hover:text-rose-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order code, customer, employee, phone, model, or city..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:bg-white"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="Order Received">Order Received</option>
            <option value="Pickup Scheduled">Pickup Scheduled</option>
            <option value="Pickup Pending OTP">Pickup Pending OTP</option>
            <option value="Pickup Successful">Pickup Successful</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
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

      {/* Orders List */}
      {loading ? (
        <div className="space-y-3">
          <div className="h-24 animate-pulse rounded-2xl bg-slate-200" />
          <div className="h-24 animate-pulse rounded-2xl bg-slate-200" />
          <div className="h-24 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Smartphone className="mx-auto h-10 w-10 text-slate-400" />
          <p className="mt-3 text-sm font-bold text-slate-700">No mobile orders found.</p>
          <p className="mt-1 text-xs text-slate-500">
            Orders placed by users after OTP verification will appear here immediately.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Order</th>
                  <th className="px-4 py-3.5">Mobile / Device</th>
                  <th className="px-4 py-3.5">Customer &amp; Pickup</th>
                  <th className="px-4 py-3.5">Assigned Employee</th>
                  <th className="px-4 py-3.5">Offer</th>
                  <th className="px-4 py-3.5">Status &amp; Pickup OTP</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((o) => (
                  <tr key={o.orderCode} className="transition hover:bg-slate-50/70">
                    <td className="px-4 py-4 align-top">
                      <span className="inline-block rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
                        {o.orderCode}
                      </span>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {o.createdAt ? new Date(o.createdAt).toLocaleString('en-IN') : ''}
                      </p>
                      {o.otpVerified !== false && (
                        <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                          <CheckCircle2 className="h-3 w-3" /> Order OTP Verified
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 align-top">
                      <p className="font-bold text-slate-900">
                        {o.brandName} {o.modelName}
                      </p>
                      <p className="text-xs text-slate-500">Variant: {o.variantLabel}</p>
                      {o.deviceDetails?.imei && (
                        <p className="mt-0.5 text-[11px] font-medium text-slate-600">
                          IMEI: {o.deviceDetails.imei}
                        </p>
                      )}
                      {o.deviceDetails?.photoUrl && (
                        <a
                          href={o.deviceDetails.photoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1.5 inline-block"
                        >
                          <img
                            src={o.deviceDetails.photoUrl}
                            alt={o.modelName}
                            className="h-12 w-12 rounded-lg border border-slate-200 object-cover"
                          />
                        </a>
                      )}
                    </td>
                    <td className="px-4 py-4 align-top">
                      <p className="font-semibold text-slate-800">{o.customer?.name}</p>
                      <p className="flex items-center gap-1 text-xs text-slate-600">
                        <Phone className="h-3 w-3" /> +91 {o.customer?.phone}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {o.customer?.address}, {o.city} - {o.customer?.pincode}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Slot: {o.customer?.pickupSlot}
                      </p>
                      {o.customer?.payoutAccount && (
                        <p className="mt-0.5 text-[11px] font-medium text-indigo-600">
                          {o.customer.payoutMethod}: {o.customer.payoutAccount}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-4 align-top">
                      <select
                        disabled={updatingCode === o.orderCode}
                        value={o.assignedEmployee?.id || ''}
                        onChange={(e) => handleAssignEmployee(o.orderCode, e.target.value)}
                        className="w-44 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-blue-500"
                      >
                        <option value="">-- Assign Employee --</option>
                        {employees.map((emp) => (
                          <option key={emp.id} value={emp.id}>
                            {emp.name} ({emp.phone})
                          </option>
                        ))}
                      </select>
                      {o.assignedEmployee?.name && (
                        <p className="mt-1 text-[11px] font-medium text-blue-700">
                          {o.assignedEmployee.name} · +91 {o.assignedEmployee.phone}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-4 align-top">
                      <p className="text-base font-extrabold text-emerald-600">
                        ₹ {o.pricing?.finalPrice?.toLocaleString('en-IN')}
                      </p>
                      <p className="text-xs text-slate-500">{o.customer?.payoutMethod}</p>
                    </td>
                    <td className="px-4 py-4 align-top">
                      {o.status === 'Pickup Successful' ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Pickup Successful
                        </span>
                      ) : o.status === 'Pickup Pending OTP' ? (
                        <div className="space-y-2">
                          <span
                            className={`inline-block rounded-lg border px-2.5 py-1 text-xs font-bold ${
                              STATUS_BADGE[o.status]
                            }`}
                          >
                            Pickup Pending OTP
                          </span>
                          <form
                            onSubmit={(e) => handleVerifyPickupOtp(e, o.orderCode)}
                            className="flex items-center gap-1.5"
                          >
                            <input
                              required
                              type="text"
                              maxLength={4}
                              value={pickupOtps[o.orderCode] || ''}
                              onChange={(e) =>
                                setPickupOtps((prev) => ({
                                  ...prev,
                                  [o.orderCode]: e.target.value.replace(/\D/g, ''),
                                }))
                              }
                              placeholder="User OTP"
                              className="w-24 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-center text-xs font-bold tracking-widest outline-none focus:border-amber-500"
                            />
                            <button
                              type="submit"
                              disabled={updatingCode === o.orderCode}
                              className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
                            >
                              Verify
                            </button>
                          </form>
                          <button
                            type="button"
                            disabled={updatingCode === o.orderCode}
                            onClick={() => handleStatusChange(o.orderCode, 'Picked Up')}
                            className="text-[11px] font-semibold text-indigo-600 hover:underline"
                          >
                            Resend Pickup OTP
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <select
                            disabled={updatingCode === o.orderCode}
                            value={o.status}
                            onChange={(e) => handleStatusChange(o.orderCode, e.target.value)}
                            className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold outline-none ${
                              STATUS_BADGE[o.status] ||
                              'border-slate-200 bg-slate-50 text-slate-700'
                            }`}
                          >
                            {STATUS_SELECT_OPTIONS.map((opt) => (
                              <option
                                key={opt.value}
                                value={opt.value}
                                className="bg-white text-slate-800"
                              >
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={updatingCode === o.orderCode}
                            onClick={() => handleStatusChange(o.orderCode, 'Picked Up')}
                            className="flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-600 disabled:opacity-50"
                          >
                            <KeyRound className="h-3 w-3" />I Pick Up (Send OTP)
                          </button>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 text-right align-top">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedOrder(
                              selectedOrder?.orderCode === o.orderCode ? null : o
                            )
                          }
                          className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          {selectedOrder?.orderCode === o.orderCode ? 'Hide' : 'Details'}
                        </button>
                        <button
                          type="button"
                          disabled={updatingCode === o.orderCode}
                          onClick={() => handleDelete(o.orderCode)}
                          title="Delete order"
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Selected Order Evaluation Details */}
      {selectedOrder && (
        <div className="mt-6 rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Order Details · {selectedOrder.orderCode}
              </h2>
              <p className="text-xs text-slate-500">
                {selectedOrder.brandName} {selectedOrder.modelName} ({selectedOrder.variantLabel})
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="text-xs font-bold text-slate-500 hover:text-slate-800"
            >
              Close
            </button>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2 rounded-xl bg-slate-50 p-4 text-xs">
              <p className="font-bold uppercase tracking-wider text-slate-500">Pricing Breakdown</p>
              <div className="flex justify-between">
                <span>Base Max Price</span>
                <span className="font-bold">
                  ₹ {selectedOrder.pricing?.baseMaxPrice?.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-rose-600">
                <span>Warranty Deduction</span>
                <span>- ₹ {selectedOrder.pricing?.warrantyDeduction?.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-rose-600">
                <span>Condition Deduction</span>
                <span>- ₹ {selectedOrder.pricing?.conditionDeduction?.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-rose-600">
                <span>Hardware Deduction</span>
                <span>- ₹ {selectedOrder.pricing?.hardwareDeduction?.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-rose-600">
                <span>Accessory Deduction</span>
                <span>- ₹ {selectedOrder.pricing?.accessoryDeduction?.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-emerald-700">
                <span>Final Offer</span>
                <span>₹ {selectedOrder.pricing?.finalPrice?.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="space-y-2 rounded-xl bg-slate-50 p-4 text-xs">
              <p className="font-bold uppercase tracking-wider text-slate-500">
                Device &amp; Pickup Summary
              </p>
              <p>
                <span className="font-semibold text-slate-700">Assigned Employee:</span>{' '}
                {selectedOrder.assignedEmployee?.name
                  ? `${selectedOrder.assignedEmployee.name} (+91 ${selectedOrder.assignedEmployee.phone})`
                  : 'Not assigned'}
              </p>
              <p>
                <span className="font-semibold text-slate-700">Warranty Tier:</span>{' '}
                {selectedOrder.evaluation?.warrantyTier}
              </p>
              <p>
                <span className="font-semibold text-slate-700">Hardware Issues:</span>{' '}
                {selectedOrder.evaluation?.hardwareIssues?.length
                  ? selectedOrder.evaluation.hardwareIssues.join(', ')
                  : 'None'}
              </p>
              <p>
                <span className="font-semibold text-slate-700">Accessories Included:</span>{' '}
                {selectedOrder.evaluation?.accessories?.length
                  ? selectedOrder.evaluation.accessories.join(', ')
                  : 'None'}
              </p>
            </div>
          </div>
        </div>
      )}
        </>
      )}
      </div>
    </div>
  );
}
