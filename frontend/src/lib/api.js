import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

export const brandAPI = {
  create: (data) => api.post('/brand/', data),
  list: () => api.get('/brand/'),
  get: (id) => api.get(`/brand/${id}`),
  createCampaign: (data) => api.post('/brand/campaign', data),
  getCampaigns: (brandId) => api.get(`/brand/campaigns/${brandId}`),
}

export const contentAPI = {
  generate: (data) => api.post('/content/generate', data),
  refine: (data) => api.post('/content/refine', data),
  regenerate: (data) => api.post('/content/regenerate', data),
}

export const repurposeAPI = {
  repurpose: (data) => api.post('/repurpose/', data),
}

export const adcopyAPI = {
  generate: (data) => api.post('/adcopy/generate', data),
  getHistory: (brandId) => api.get('/adcopy/history', { params: { brand_id: brandId } }),
}

export const sentimentAPI = {
  analyze: (data) => api.post('/sentiment/analyze', data),
  getHistory: (brandId) => api.get('/sentiment/history', { params: { brand_id: brandId } }),
}

export const calendarAPI = {
  get: (params) => api.get('/calendar/', { params }),
  getUnscheduled: (brandId) => api.get('/calendar/unscheduled', { params: { brand_id: brandId } }),
  schedule: (data) => api.put('/calendar/schedule', data),
  updateStatus: (data) => api.put('/calendar/status', data),
  aiSchedule: (data) => api.post('/calendar/ai-schedule', data),
  export: (brandId) => api.get('/calendar/export', { params: { brand_id: brandId } }),
}

export default api
