const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
  console.warn('VITE_API_URL is not set — falling back to http://localhost:5000/api, which will not work in production.');
}

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, { ...options, headers: { ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Something went wrong.');
  return data;
}

export const productApi = {
  list: (params = {}) => { const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value)); return request(`/products?${query}`); },
  categories: () => request('/products/categories'),
  get: (id) => request(`/products/${id}`),
};

export const authApi = {
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  signup: (body) => request('/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
  sellerSignup: (body) => request('/auth/signup', { method: 'POST', body: JSON.stringify({ ...body, role: 'seller' }) }),
  me: (token) => request('/auth/me', { headers: { Authorization: `Bearer ${token}` } }),
  updateProfile: (token, body) => request('/auth/profile', { method: 'PATCH', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
};

export const orderApi = {
  create: (token, body) => request('/orders', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  list: (token) => request('/orders/my', { headers: { Authorization: `Bearer ${token}` } }),
  verifyPayment: (token, body) => request('/orders/verify-payment', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  cancel: (token, id) => request(`/orders/${id}/cancel`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } }),
  abandonPayment: (token, id) => request(`/orders/${id}/abandon-payment`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } }),
};

export const sellerApi = {
  dashboard: (token) => request('/seller/dashboard', { headers: { Authorization: `Bearer ${token}` } }),
  products: (token) => request('/seller/products', { headers: { Authorization: `Bearer ${token}` } }),
  uploadImage: (token, file) => { const form = new FormData(); form.append('image', file); return request('/products/upload-image', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form }); },
  createProduct: (token, body) => request('/products', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  updateProduct: (token,id,body) => request(`/products/${id}`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  deleteProduct: (token,id) => request(`/products/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
  orders: (token) => request('/seller/orders', { headers: { Authorization: `Bearer ${token}` } }),
  updateProfile: (token,body) => request('/seller/profile', { method:'PATCH', headers:{Authorization:`Bearer ${token}`}, body:JSON.stringify(body) }),
};

export const reviewsApi={ list:(id)=>request(`/reviews/product/${id}`), create:(token,id,body)=>request(`/reviews/product/${id}`,{method:'POST',headers:{Authorization:`Bearer ${token}`},body:JSON.stringify(body)}), helpful:(token,id)=>request(`/reviews/${id}/helpful`,{method:'PATCH',headers:{Authorization:`Bearer ${token}`}}) };
export const returnsApi={ mine:(token)=>request('/returns/my',{headers:{Authorization:`Bearer ${token}`}}), create:(token,body)=>request('/returns',{method:'POST',headers:{Authorization:`Bearer ${token}`},body:JSON.stringify(body)}) };
export const trackingApi={ get:(token,id)=>request(`/orders/${id}/track`,{headers:{Authorization:`Bearer ${token}`}}) };

export const recommendationApi={mine:(token)=>request('/recommendations/me',{headers:{Authorization:`Bearer ${token}`}})};
export const analyticsApi={seller:(token)=>request('/analytics/seller',{headers:{Authorization:`Bearer ${token}`}}),admin:(token)=>request('/admin/dashboard',{headers:{Authorization:`Bearer ${token}`}})};
export const notificationApi={mine:(token)=>request('/notifications',{headers:{Authorization:`Bearer ${token}`}}),read:(token,id)=>request(`/notifications/${id}/read`,{method:'PATCH',headers:{Authorization:`Bearer ${token}`}})};

export const couponApi={validate:(body)=>request('/coupons/validate',{method:'POST',body:JSON.stringify(body)})};

export const adminApi = {
  dashboard: (token) => request('/admin/dashboard', { headers: { Authorization: `Bearer ${token}` } }),
  analytics: (token) => request('/admin/analytics', { headers: { Authorization: `Bearer ${token}` } }),
  users: (token, params={}) => request(`/admin/users?${new URLSearchParams(params)}`, { headers: { Authorization: `Bearer ${token}` } }),
  userStatus: (token,id,isActive) => request(`/admin/users/${id}/status`, { method:'PATCH', headers:{Authorization:`Bearer ${token}`}, body:JSON.stringify({isActive}) }),
  userRole: (token,id,role) => request(`/admin/users/${id}/role`, { method:'PATCH', headers:{Authorization:`Bearer ${token}`}, body:JSON.stringify({role}) }),
  deleteUser: (token,id) => request(`/admin/users/${id}`, { method:'DELETE', headers:{Authorization:`Bearer ${token}`} }),
  sellers: (token,params={}) => request(`/admin/sellers?${new URLSearchParams(params)}`, { headers:{Authorization:`Bearer ${token}`} }),
  sellerStatus: (token,id,status) => request(`/admin/sellers/${id}/status`, { method:'PATCH', headers:{Authorization:`Bearer ${token}`}, body:JSON.stringify({status}) }),
  products: (token,params={}) => request(`/admin/products?${new URLSearchParams(params)}`, { headers:{Authorization:`Bearer ${token}`} }),
  productStatus: (token,id,isActive) => request(`/admin/products/${id}/status`, { method:'PATCH', headers:{Authorization:`Bearer ${token}`}, body:JSON.stringify({isActive}) }),
  productFeatured: (token,id,featured) => request(`/admin/products/${id}/featured`, { method:'PATCH', headers:{Authorization:`Bearer ${token}`}, body:JSON.stringify({featured}) }),
  deleteProduct: (token,id) => request(`/admin/products/${id}`, { method:'DELETE', headers:{Authorization:`Bearer ${token}`} }),
  orders: (token,params={}) => request(`/admin/orders?${new URLSearchParams(params)}`, { headers:{Authorization:`Bearer ${token}`} }),
  orderStatus: (token,id,status) => request(`/admin/orders/${id}/status`, { method:'PATCH', headers:{Authorization:`Bearer ${token}`}, body:JSON.stringify({status}) }),
  returns: (token,params={}) => request(`/admin/returns?${new URLSearchParams(params)}`, { headers:{Authorization:`Bearer ${token}`} }),
  returnStatus: (token,id,status,adminNote='') => request(`/admin/returns/${id}`, { method:'PATCH', headers:{Authorization:`Bearer ${token}`}, body:JSON.stringify({status,adminNote}) }),
  auditLogs: (token,params={}) => request(`/admin/audit-logs?${new URLSearchParams(params)}`, { headers:{Authorization:`Bearer ${token}`} }),
};
