import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Wallet, TrendingUp, TrendingDown, ArrowLeftRight, CreditCard, Users, Bell } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useAuth } from '../../context/AuthContext'
import { accountService } from '../../services/accountService'
import StatCard from '../../components/ui/StatCard'
import Spinner from '../../components/ui/Spinner'

const mockChart = [
  { month: 'Jan', income: 42000, expenses: 31000 },
  { month: 'Feb', income: 38000, expenses: 28000 },
  { month: 'Mar', income: 51000, expenses: 35000 },
  { month: 'Apr', income: 46000, expenses: 32000 },
  { month: 'May', income: 55000, expenses: 40000 },
  { month: 'Jun', income: 60000, expenses: 38000 },
]

function fmt(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)
}

function TxnRow({ txn, userId, accounts }) {
  const myAccountNumbers = accounts.map(a => a.accountNumber)
  const isDebit = myAccountNumbers.includes(txn.sourceAccountNumber)
  return (
    <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDebit ? 'bg-red-50' : 'bg-green-50'}`}>
          {isDebit
            ? <TrendingDown size={15} className="text-red-500" />
            : <TrendingUp size={15} className="text-green-500" />
          }
        </div>
        <div>
          <p className="text-sm font-medium text-gray-900 truncate max-w-[180px]">
            {txn.description || (isDebit ? `To ${txn.destinationOwner}` : `From ${txn.sourceOwner}`)}
          </p>
          <p className="text-xs text-muted">{new Date(txn.createdAt).toLocaleDateString('en-IN')}</p>
        </div>
      </div>
      <span className={`text-sm font-semibold ${isDebit ? 'text-red-600' : 'text-green-600'}`}>
        {isDebit ? '-' : '+'}{fmt(txn.amount)}
      </span>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    accountService.getDashboard()
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-gray-900">
          Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {user?.firstName}
        </h1>
        <p className="text-sm text-muted mt-0.5">Here's your financial overview for today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Balance" value={fmt(data?.totalBalance || 0)} icon={Wallet} />
        <StatCard title="Total Accounts" value={data?.totalAccounts || 0} icon={CreditCard} iconColor="text-purple-600" iconBg="bg-purple-50" />
        <StatCard title="Notifications" value={data?.unreadNotifications || 0} icon={Bell} iconColor="text-yellow-600" iconBg="bg-yellow-50" />
        <StatCard title="Total Income" value={fmt(data?.totalIncome || 0)} icon={TrendingUp} iconColor="text-green-600" iconBg="bg-green-50" />
      </div>

      {/* Chart + Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Chart */}
        <div className="card lg:col-span-2">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Monthly Overview</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={mockChart}>
              <defs>
                <linearGradient id="inc" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="exp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.1} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v/1000}k`} />
              <Tooltip formatter={(v) => fmt(v)} />
              <Area type="monotone" dataKey="income" stroke="#2563EB" fill="url(#inc)" strokeWidth={2} />
              <Area type="monotone" dataKey="expenses" stroke="#EF4444" fill="url(#exp)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Recent transactions */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-900">Recent Transactions</h2>
            <button onClick={() => navigate('/transactions')} className="text-xs text-primary hover:underline">View all</button>
          </div>
          {data?.recentTransactions?.length > 0 ? (
            data.recentTransactions.slice(0, 6).map(t => (
              <TxnRow key={t.id} txn={t} accounts={data.accounts || []} />
            ))
          ) : (
            <p className="text-sm text-muted py-8 text-center">No transactions yet</p>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Transfer Money', icon: ArrowLeftRight, to: '/transfers', color: 'bg-blue-50 text-primary' },
            { label: 'View Transactions', icon: TrendingUp, to: '/transactions', color: 'bg-green-50 text-green-700' },
            { label: 'Manage Accounts', icon: CreditCard, to: '/accounts', color: 'bg-purple-50 text-purple-700' },
            { label: 'Beneficiaries', icon: Users, to: '/beneficiaries', color: 'bg-orange-50 text-orange-700' },
          ].map(({ label, icon: Icon, to, color }) => (
            <button key={to} onClick={() => navigate(to)}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border hover:bg-gray-50 transition-colors">
              <div className={`${color} p-2.5 rounded-lg`}><Icon size={18} /></div>
              <span className="text-xs font-medium text-gray-700">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
