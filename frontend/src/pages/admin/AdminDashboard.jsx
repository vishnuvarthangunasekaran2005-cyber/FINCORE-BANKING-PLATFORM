import { useEffect, useState } from 'react'
import { Users, CreditCard, ArrowLeftRight, TrendingUp } from 'lucide-react'
import { adminService } from '../../services/userService'
import StatCard from '../../components/ui/StatCard'
import Spinner from '../../components/ui/Spinner'
import { useToast } from '../../components/ui/Toast'

function fmt(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0)
}

const statusBadge = {
  ACTIVE: 'badge-green', INACTIVE: 'badge-yellow', SUSPENDED: 'badge-red'
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [txns, setTxns] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const toast = useToast()

  const load = () => {
    Promise.all([
      adminService.getStats(),
      adminService.getUsers({ page: 0, size: 10 }),
      adminService.getTransactions({ page: 0, size: 10 }),
    ]).then(([s, u, t]) => {
      setStats(s.data)
      setUsers(u.data.content)
      setTxns(t.data.content)
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const searchUsers = () => {
    adminService.getUsers({ query, page: 0, size: 20 })
      .then(r => setUsers(r.data.content))
  }

  const toggleUserStatus = async (id, current) => {
    const next = current === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    try {
      await adminService.updateUserStatus(id, next)
      toast(`User ${next === 'ACTIVE' ? 'activated' : 'deactivated'}`, 'success')
      load()
    } catch {
      toast('Failed to update status', 'error')
    }
  }

  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-xl font-semibold text-gray-900">Admin Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Customers" value={stats?.totalCustomers || 0} icon={Users} />
        <StatCard title="Active Accounts" value={stats?.activeAccounts || 0} icon={CreditCard}
          iconColor="text-purple-600" iconBg="bg-purple-50" />
        <StatCard title="Transactions" value={stats?.totalTransactions || 0} icon={ArrowLeftRight}
          iconColor="text-green-600" iconBg="bg-green-50" />
        <StatCard title="Total Volume" value={fmt(stats?.totalTransactionVolume)} icon={TrendingUp}
          iconColor="text-orange-600" iconBg="bg-orange-50" />
      </div>

      {/* Customer Management */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-900">Customer Management</h2>
          <div className="flex gap-2">
            <input value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Search by name or email" className="input-field w-56 text-xs" />
            <button onClick={searchUsers} className="btn-primary text-xs px-3">Search</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['Name', 'Email', 'Role', 'Status', 'Joined', ''].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-muted px-4 py-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="border-b border-border hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{u.firstName} {u.lastName}</td>
                  <td className="px-4 py-3 text-muted text-xs">{u.email}</td>
                  <td className="px-4 py-3"><span className="badge-blue">{u.role}</span></td>
                  <td className="px-4 py-3"><span className={statusBadge[u.status]}>{u.status}</span></td>
                  <td className="px-4 py-3 text-muted text-xs">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleUserStatus(u.id, u.status)}
                      className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-colors ${
                        u.status === 'ACTIVE'
                          ? 'border-red-200 text-red-600 hover:bg-red-50'
                          : 'border-green-200 text-green-600 hover:bg-green-50'
                      }`}>
                      {u.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Recent Transactions</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['Reference', 'From', 'To', 'Amount', 'Status', 'Date'].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-muted px-4 py-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {txns.map(t => (
                <tr key={t.id} className="border-b border-border hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs">{t.referenceNumber}</td>
                  <td className="px-4 py-3 text-xs">{t.sourceOwner}</td>
                  <td className="px-4 py-3 text-xs">{t.destinationOwner}</td>
                  <td className="px-4 py-3 font-semibold">{fmt(t.amount)}</td>
                  <td className="px-4 py-3"><span className={t.status === 'COMPLETED' ? 'badge-green' : 'badge-red'}>{t.status}</span></td>
                  <td className="px-4 py-3 text-muted text-xs">{new Date(t.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
