import api from './api'

export const beneficiaryService = {
  getAll: () => api.get('/beneficiaries'),
  add: (data) => api.post('/beneficiaries', data),
  update: (id, data) => api.put(`/beneficiaries/${id}`, data),
  remove: (id) => api.delete(`/beneficiaries/${id}`),
}
