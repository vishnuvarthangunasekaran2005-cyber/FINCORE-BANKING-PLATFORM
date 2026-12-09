import api from './api'

export const transactionService = {
  getTransactions: (params) => api.get('/transactions', { params }),
  getTransaction: (reference) => api.get(`/transactions/${reference}`),
  transfer: (data) => api.post('/transfers', data),
}
