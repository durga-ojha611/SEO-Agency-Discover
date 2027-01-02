import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

export function getApiError(err, fallback = 'Something went wrong. Please try again.') {
  const details = err?.response?.data?.errors;
  if (Array.isArray(details) && details.length > 0) {
    return details.map((d) => d.message).join(' • ');
  }
  return err?.response?.data?.message || err?.message || fallback;
}

export const publicApi = {
  getSettings: () => api.get('/settings/public').then((r) => r.data.data),
  getPage: (slug) => api.get(`/pages/${slug}`).then((r) => r.data.data),
  getServices: (params) => api.get('/services', { params }).then((r) => r.data.data),
  getService: (slug) => api.get(`/services/${slug}`).then((r) => r.data.data),
  getPosts: (params) => api.get('/posts', { params }).then((r) => r.data),
  getPost: (slug) => api.get(`/posts/${slug}`).then((r) => r.data.data),
  getCategories: () => api.get('/categories').then((r) => r.data.data),
  getPricing: () => api.get('/pricing').then((r) => r.data.data),
  getCaseStudies: (params) => api.get('/case-studies', { params }).then((r) => r.data.data),
  getCaseStudy: (slug) => api.get(`/case-studies/${slug}`).then((r) => r.data.data),
  getTestimonials: () => api.get('/testimonials').then((r) => r.data.data),
  getTeam: () => api.get('/team').then((r) => r.data.data),
  getLocations: () => api.get('/locations').then((r) => r.data.data),
  getLocation: (slug) => api.get(`/locations/${slug}`).then((r) => r.data.data),
  getLocationServicePage: (serviceSlug, locationSlug) =>
    api.get(`/location-service-pages/${serviceSlug}/${locationSlug}`).then((r) => r.data.data),
  getFaqs: (page = 'home') => api.get('/faqs', { params: { page } }).then((r) => r.data.data),
  submitLead: (payload) => api.post('/leads', payload).then((r) => r.data),
};

export const adminApi = {
  login: (payload) => api.post('/admin/auth/login', payload).then((r) => r.data.data),
  logout: () => api.post('/admin/auth/logout').then((r) => r.data),
  me: () => api.get('/admin/auth/me').then((r) => r.data.data),
  changePassword: (payload) => api.post('/admin/auth/change-password', payload).then((r) => r.data),
  changeEmail: (payload) => api.post('/admin/auth/change-email', payload).then((r) => r.data),
  dashboard: () => api.get('/admin/dashboard').then((r) => r.data.data),

  listLeads: (params) => api.get('/admin/leads', { params }).then((r) => r.data.data),
  getLead: (id) => api.get(`/admin/leads/${id}`).then((r) => r.data.data),
  updateLead: (id, payload) => api.patch(`/admin/leads/${id}`, payload).then((r) => r.data.data),
  addLeadNote: (id, note) => api.post(`/admin/leads/${id}/activities`, { note }).then((r) => r.data.data),

  listPages: () => api.get('/admin/pages').then((r) => r.data.data),
  updatePage: (id, payload) => api.patch(`/admin/pages/${id}`, payload).then((r) => r.data.data),

  list: (resource, params) => api.get(`/admin/${resource}`, { params }).then((r) => r.data.data),
  create: (resource, payload) => api.post(`/admin/${resource}`, payload).then((r) => r.data.data),
  update: (resource, id, payload) => api.patch(`/admin/${resource}/${id}`, payload).then((r) => r.data.data),
  remove: (resource, id) => api.delete(`/admin/${resource}/${id}`).then((r) => r.data),

  listLocationServicePages: () =>
    api.get('/admin/location-service-pages').then((r) => r.data.data),
  saveLocationServicePage: (serviceSlug, locationSlug, payload) =>
    api.put(`/admin/location-service-pages/${serviceSlug}/${locationSlug}`, payload).then((r) => r.data.data),
  resetLocationServicePage: (serviceSlug, locationSlug) =>
    api.delete(`/admin/location-service-pages/${serviceSlug}/${locationSlug}`).then((r) => r.data),

  getSettings: () => api.get('/admin/settings').then((r) => r.data.data),
  updateSettings: (payload) => api.patch('/admin/settings', payload).then((r) => r.data.data),

  uploadMedia: (file, alt = '') => {
    const fd = new FormData();
    fd.append('file', file);
    if (alt) fd.append('alt', alt);
    return api.post('/admin/media', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data.data);
  },

  uploadVideo: (file, alt = '', onProgress) => {
    const fd = new FormData();
    fd.append('file', file);
    if (alt) fd.append('alt', alt);
    return api.post('/admin/media/video', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (evt) => {
        if (onProgress && evt.total) {
          onProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      },
    }).then((r) => r.data.data);
  },
};
