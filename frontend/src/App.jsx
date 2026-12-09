import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import AppLayout from './layouts/AppLayout'

// Auth pages
import Login       from './pages/auth/Login'
import Register    from './pages/auth/Register'

// App pages
import Dashboard     from './pages/dashboard/Dashboard'
import Notifications from './pages/dashboard/Notifications'
import Accounts      from './pages/accounts/Accounts'
import Transfer      from './pages/transfers/Transfer'
import Transactions  from './pages/transactions/Transactions'
import Beneficiaries from './pages/beneficiaries/Beneficiaries'
import Profile       from './pages/profile/Profile'

// Admin
import AdminDashboard from './pages/admin/AdminDashboard'

function AdminRoute({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'ADMIN') return <Navigate to="/dashboard" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected */}
      <Route element={<AppLayout />}>
        <Route path="/dashboard"     element={<Dashboard />} />
        <Route path="/accounts"      element={<Accounts />} />
        <Route path="/transfers"     element={<Transfer />} />
        <Route path="/transactions"  element={<Transactions />} />
        <Route path="/beneficiaries" element={<Beneficiaries />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/profile"       element={<Profile />} />

        <Route path="/admin" element={
          <AdminRoute><AdminDashboard /></AdminRoute>
        } />
      </Route>

      {/* Default */}
      <Route path="/"  element={<Navigate to="/dashboard" replace />} />
      <Route path="*"  element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
