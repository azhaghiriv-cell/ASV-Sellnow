const apiOrigin = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');
const BASE = apiOrigin ? `${apiOrigin}/api` : '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getCategories: () => request('/catalog/categories'),
  getBrands: (category) => request(`/catalog/brands?category=${encodeURIComponent(category)}`),
  getModels: ({ category, brand, series, search }) => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (brand) params.set('brand', brand);
    if (series) params.set('series', series);
    if (search) params.set('search', search);
    return request(`/catalog/models?${params.toString()}`);
  },
  getModelDetail: (categorySlug, brandSlug, modelSlug) =>
    request(`/catalog/models/${categorySlug}/${brandSlug}/${modelSlug}`),
  searchCatalog: (q) => request(`/catalog/search?q=${encodeURIComponent(q)}`),
  getEvaluationRules: (categorySlug) => request(`/evaluation/rules/${categorySlug}`),
  calculateQuote: (payload) =>
    request('/evaluation/calculate', { method: 'POST', body: JSON.stringify(payload) }),
  sendOtp: (phone) =>
    request('/auth/send-otp', { method: 'POST', body: JSON.stringify({ phone }) }),
  verifyOtp: (phone, otp, name = '') =>
    request('/auth/verify-otp', { method: 'POST', body: JSON.stringify({ phone, otp, name }) }),
  createOrder: (payload) =>
    request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  getOrders: () => request('/orders'),
  adminGetOrders: () => request('/admin/orders'),
  adminUpdateOrderStatus: (orderCode, status) =>
    request(`/admin/orders/${encodeURIComponent(orderCode)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  adminDeleteOrder: (orderCode) =>
    request(`/admin/orders/${encodeURIComponent(orderCode)}`, {
      method: 'DELETE',
    }),
  adminVerifyPickupOtp: (orderCode, otp) =>
    request(`/admin/orders/${encodeURIComponent(orderCode)}/verify-pickup`, {
      method: 'POST',
      body: JSON.stringify({ otp }),
    }),
  adminGetEmployees: () => request('/admin/employees'),
  adminCreateEmployee: (payload) =>
    request('/admin/employees', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminDeleteEmployee: (id) =>
    request(`/admin/employees/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  adminAssignEmployee: (orderCode, employeeId) =>
    request(`/admin/orders/${encodeURIComponent(orderCode)}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ employeeId }),
    }),
  adminGetDevices: ({ category, brand, search, page = 1, limit = 24 }) => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (brand) params.set('brand', brand);
    if (search) params.set('search', search);
    params.set('page', String(page));
    params.set('limit', String(limit));
    return request(`/admin/devices?${params.toString()}`);
  },
  adminCreateDevice: (payload) =>
    request('/admin/devices', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminUpdateDevice: (id, payload) =>
    request(`/admin/devices/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  adminDeleteDevice: (id) =>
    request(`/admin/devices/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  adminUploadImage: (image) =>
    request('/admin/upload-image', {
      method: 'POST',
      body: JSON.stringify({ image }),
    }),
};
