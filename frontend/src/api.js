import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export const Projects = {
  list: () => api.get('/projects').then(r => r.data),
  get: (id) => api.get(`/projects/${id}`).then(r => r.data),
  create: (data) => api.post('/projects', data).then(r => r.data),
  documents: (id) => api.get(`/projects/${id}/documents`).then(r => r.data),
  quotations: (id) => api.get(`/projects/${id}/quotations`).then(r => r.data),
}

export const Vendors = {
  list: () => api.get('/vendors').then(r => r.data),
  create: (data) => api.post('/vendors', data).then(r => r.data),
  history: (id) => api.get(`/vendors/${id}/history`).then(r => r.data),
}

export const Documents = {
  upload: (formData) => api.post('/upload-document', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data),
}

export const Analysis = {
  run: (projectId) => api.post(`/analyze/${projectId}`).then(r => r.data),
}

export const PurchaseOrders = {
  generate: (quotationId) => api.post('/generate-po', { quotation_id: quotationId }).then(r => r.data),
  list: (projectId) => api.get('/purchase-orders', { params: projectId ? { project_id: projectId } : {} }).then(r => r.data),
  approve: (id) => api.post(`/purchase-orders/${id}/approve`).then(r => r.data),
  downloadUrl: (id) => `/api/purchase-orders/${id}/download`,
}

export const Invoices = {
  verify: (formData) => api.post('/verify-invoice', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data),
  list: (projectId) => api.get('/invoices', { params: projectId ? { project_id: projectId } : {} }).then(r => r.data),
}

export const Dashboard = {
  get: () => api.get('/dashboard').then(r => r.data),
}

export default api
