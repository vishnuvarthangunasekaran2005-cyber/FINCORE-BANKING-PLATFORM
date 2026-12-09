import { useEffect, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import { userService } from '../../services/userService'
import { useToast } from '../../components/ui/Toast'
import Spinner from '../../components/ui/Spinner'

const typeBadge = {
  TRANSACTION: 'badge-blue',
  SECURITY:    'badge-red',
  SYSTEM:      'badge-yellow',
  ACCOUNT:     'badge-green',
}

export default function Notifications() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const toast = useToast()

  const load = (p = 0) => {
    setLoading(true)
    userService.getNotifications({ page: p, size: 20 })
      .then(r => { setItems(r.data.content); setTotalPages(r.data.totalPages) })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load(page) }, [page])

  const markAll = async () => {
    await userService.markAllRead()
    toast('All notifications marked as read', 'success')
    load(0)
  }

  return (
    <div className="p-6 max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Notifications</h1>
        <button onClick={markAll} className="btn-secondary flex items-center gap-2 text-xs">
          <CheckCheck size={14} /> Mark all read
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : items.length === 0 ? (
        <div className="card text-center py-16">
          <Bell size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-muted">No notifications yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(n => (
            <div key={n.id} className={`card flex items-start gap-4 py-4 ${!n.read ? 'border-l-4 border-l-primary' : ''}`}>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={typeBadge[n.type] || 'badge-blue'}>{n.type}</span>
                  {!n.read && <span className="w-2 h-2 rounded-full bg-primary inline-block" />}
                </div>
                <p className="text-sm font-medium text-gray-900">{n.title}</p>
                <p className="text-xs text-muted mt-0.5">{n.message}</p>
                <p className="text-xs text-muted mt-1">{new Date(n.createdAt).toLocaleString('en-IN')}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex gap-2 justify-center pt-2">
          <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} className="btn-secondary text-xs px-3 py-1">Prev</button>
          <span className="text-sm text-muted self-center">Page {page + 1} of {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page === totalPages - 1} className="btn-secondary text-xs px-3 py-1">Next</button>
        </div>
      )}
    </div>
  )
}
