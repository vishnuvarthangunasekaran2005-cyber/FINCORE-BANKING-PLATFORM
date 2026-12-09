import { useEffect, useState } from 'react'
import { Search, TrendingUp, TrendingDown } from 'lucide-react'
import { transactionService } from '../../services/transactionService'
import { accountService } from '../../services/accountService'
import Spinner from '../../components/ui/Spinner'

function fmt(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n)
}

const statusBadge = {
  COMPLETED: 'badge-green',
  FAILED: 'badge-red',
  PENDING: 'badge-yellow',
  REVERSED: 'badge-blue',
}

export default function Transactions() {
  const [txns, setTxns] = useState([])
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [filter, setFilter] = useState({ status: '', from: '', to: '' })

  const load = (p = 0) => {
    setLoading(true)
    const params = { page: p, size: 20 }
    if (filter.status) params.status = filter.status
    if (filter.from) params.from = filter.from + 'T00:00:00'
    if (filter.to) params.to = filter.to + 'T23:59:59'

    transactionService.getTransactions(params)
      .then(r => { setTxns(r.data.content); setTotalPages(r.data.totalPages) })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    accountService.getMyAccounts().then(r => setAccounts(r.data))
  }, [])

  useEffect(() => { load(page) }, [page])

  const myNumbers = accounts.map(a => a.accountNumber)

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold text-gray-900">Transaction History</h1>

      {/* Filters */}
      <div className="card flex flex-wrap gap-3">
        <select value={filter.status} onChange={e => setFilter({ ...filter, status: e.target.value })}
          className="input-field w-40">
          <option value="">All Status</option>
          <option value="COMPLETED">Completed</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
          <option value="REVERSED">Reversed</option>
        </select>
        <input type="date" value={filter.from} onChange={e => setFilter({ ...filter, from: e.target.value })} className="input-field w-40" />
        <input type="date" value={filter.to} onChange={e => setFilter({ ...filter, to: e.target.value })} className="input-field w-40" />
        <button onClick={() => { setPage(0); load(0) }} className="btn-primary flex items-center gap-1">
          <Search size={14} /> Apply
        </button>
        <button onClick={() => { setFilter({ status: '', from: '', to: '' }); setPage(0); load(0) }} className="btn-secondary">
          Reset
        </button>
      </div>

      {/* Table */}
      <div className="card overflow-x-auto p-0">
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : txns.length === 0 ? (
          <p className="text-sm text-muted text-center py-16">No transactions found</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['Reference', 'Date', 'From / To', 'Amount', 'Status'].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-muted px-6 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {txns.map(t => {
                const isDebit = myNumbers.includes(t.sourceAccountNumber)
                return (
                  <tr key={t.id} className="border-b border-border hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3 font-mono text-xs text-gray-600">{t.referenceNumber}</td>
                    <td className="px-6 py-3 text-muted">{new Date(t.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        {isDebit
                          ? <TrendingDown size={14} className="text-red-500" />
                          : <TrendingUp size={14} className="text-green-500" />
                        }
                        <span className="text-gray-900">
                          {isDebit ? t.destinationOwner : t.sourceOwner}
                        </span>
                      </div>
                    </td>
                    <td className={`px-6 py-3 font-semibold ${isDebit ? 'text-red-600' : 'text-green-600'}`}>
                      {isDebit ? '-' : '+'}{fmt(t.amount)}
                    </td>
                    <td className="px-6 py-3">
                      <span className={statusBadge[t.status] || 'badge-blue'}>{t.status}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex gap-2 justify-center">
          <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} className="btn-secondary text-xs px-3 py-1">Prev</button>
          <span className="text-sm text-muted self-center">Page {page + 1} of {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page === totalPages - 1} className="btn-secondary text-xs px-3 py-1">Next</button>
        </div>
      )}
    </div>
  )
}
