import api from './api'

export const accountService = {
  getMyAccounts: () => api.get('/accounts'),
  createAccount: (data) => api.post('/accounts', data),
  getAccount: (id) => api.get(`/accounts/${id}`),
  verifyAccount: (number) => api.get(`/accounts/verify/${number}`),
  getDashboard: () => api.get('/users/me/dashboard'),
}
