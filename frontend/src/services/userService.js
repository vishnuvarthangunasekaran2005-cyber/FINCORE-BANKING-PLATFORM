import api from './api'

export const userService = {
  getProfile: () => api.get('/users/me'),
  updateProfile: (data) => api.put('/users/me', data),
  changePassword: (data) => api.patch('/users/me/password', data),
  getNotifications: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAllRead: () => api.patch('/notifications/mark-all-read'),
}

export const adminService = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUserStatus: (id, status) => api.patch(`/admin/users/${id}/status`, null, { params: { status } }),
  updateAccountStatus: (id, status) => api.patch(`/admin/accounts/${id}/status`, null, { params: { status } }),
  getTransactions: (params) => api.get('/admin/transactions', { params }),
}
