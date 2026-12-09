import { useEffect, useState } from 'react'
import { Plus, CreditCard } from 'lucide-react'
import { accountService } from '../../services/accountService'
import { useToast } from '../../components/ui/Toast'
import Spinner from '../../components/ui/Spinner'

function fmt(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n)
}

const statusBadge = {
  ACTIVE: 'badge-green', INACTIVE: 'badge-yellow', FROZEN: 'badge-red'
}

export default function Accounts() {
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ accountType: 'SAVINGS', currency: 'INR' })
  const [showForm, setShowForm] = useState(false)
  const toast = useToast()

  const load = () => {
    setLoading(true)
    accountService.getMyAccounts()
      .then(r => setAccounts(r.data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const create = async (e) => {
    e.preventDefault()
    setCreating(true)
    try {
      await accountService.createAccount(form)
      toast('Account created successfully', 'success')
      setShowForm(false)
      load()
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to create account', 'error')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">My Accounts</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> New Account
        </button>
      </div>

      {showForm && (
        <div className="card max-w-sm">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Open New Account</h3>
          <form onSubmit={create} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Account Type</label>
              <select value={form.accountType} onChange={e => setForm({ ...form, accountType: e.target.value })} className="input-field">
                <option value="SAVINGS">Savings</option>
                <option value="CURRENT">Current</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Currency</label>
              <select value={form.currency} onChange={e => setForm({ ...form, currency: e.target.value })} className="input-field">
                <option value="INR">INR — Indian Rupee</option>
                <option value="USD">USD — US Dollar</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2" disabled={creating}>
                {creating && <Spinner size="sm" />}
                {creating ? 'Creating…' : 'Create Account'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : accounts.length === 0 ? (
        <div className="card text-center py-16">
          <CreditCard size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-muted">No accounts yet. Create your first account.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map(acc => (
            <div key={acc.id} className="card">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-primary/10 p-2.5 rounded-lg">
                  <CreditCard size={18} className="text-primary" />
                </div>
                <span className={statusBadge[acc.status]}>{acc.status}</span>
              </div>
              <p className="font-mono text-sm text-gray-700 mb-1">{acc.accountNumber}</p>
              <p className="text-2xl font-bold text-gray-900">{fmt(acc.balance)}</p>
              <div className="flex justify-between mt-3 text-xs text-muted">
                <span>{acc.accountType}</span>
                <span>{acc.currency}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
