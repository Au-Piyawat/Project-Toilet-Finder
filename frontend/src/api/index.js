// รวม API ทุกตัวที่คุยกับ backend ไว้ที่เดียว
import { api } from './client';

const itemsOf = (response) => response?.items || [];

export { ApiError } from './client';

export const authApi = {
  login: (username, password) => api.post('/api/login', { username, password }),
  signup: (username, password) => api.post('/api/signup', { username, password }),
  listUsers: () => api.get('/api/users').then(itemsOf),
};

export const facultiesApi = {
  list: () => api.get('/api/faculties').then(itemsOf),
  create: (name) => api.post('/api/faculties', { name }),
  rename: (id, name) => api.patch(`/api/faculties/${id}`, { name }),
  remove: (id) => api.delete(`/api/faculties/${id}`),
};

export const buildingsApi = {
  list: (facultyId) =>
    api
      .get(`/api/buildings${facultyId ? `?faculty_id=${encodeURIComponent(facultyId)}` : ''}`)
      .then(itemsOf),
  create: (data) => api.post('/api/buildings', data),
  update: (id, data) => api.patch(`/api/buildings/${id}`, data),
  remove: (id) => api.delete(`/api/buildings/${id}`),
};

export const toiletsApi = {
  listAll: () => api.get('/api/all-toilets').then(itemsOf),
  get: (id) => api.get(`/api/toilets/${id}`),
  create: (data) => api.post('/api/toilets', data),
  update: (id, data) => api.patch(`/api/toilets/${id}`, data),
  remove: (id) => api.delete(`/api/toilets/${id}`),
  setManualStatus: (id, manualStatus) => api.patch(`/api/toilets/${id}`, { manualStatus }),

  // อัปโหลดรูปขึ้น Cloudinary ผ่าน backend แล้วคืนค่า URL
  async uploadImage(asset) {
    const form = new FormData();
    form.append('image', {
      uri: asset.uri,
      name: asset.fileName || 'toilet.jpg',
      type: asset.mimeType || 'image/jpeg',
    });
    const response = await api.post('/api/toilets/upload', form);
    return response.imageUrl;
  },
};

export const reportsApi = {
  list: () => api.get('/api/reports').then(itemsOf),
  create: (data) => api.post('/api/reports', data),
};
