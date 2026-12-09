import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Users } from 'lucide-react'
import { beneficiaryService } from '../../services/beneficiaryService'
import { useToast } from '../../components/ui/Toast'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import Spinner from '../../components/ui/Spinner'

const empty = { name: '', accountNumber: '', bankName: '', nickname: '', email: '' }

export default function Beneficiaries() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [saving, setSaving] = useState(false)
  const toast = useToast()

  const load = () => {
    setLoading(true)
    beneficiaryService.getAll()
      .then(r => setItems(r.data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await beneficiaryService.update(editing, form)
        toast('Beneficiary updated', 'success')
      } else {
        await beneficiaryService.add(form)
        toast('Beneficiary added', 'success')
      }
      setShowForm(false); setForm(empty); setEditing(null); load()
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to save', 'error')
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    try {
      await beneficiaryService.remove(deleting)
      toast('Beneficiary removed', 'success')
      setDeleting(null); load()
    } catch {
      toast('Failed to delete', 'error')
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Beneficiaries</h1>
        <button onClick={() => { setShowForm(true); setEditing(null); setForm(empty) }} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Beneficiary
        </button>
      </div>

      {showForm && (
        <div className="card max-w-md">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">
            {editing ? 'Edit Beneficiary' : 'Add Beneficiary'}
          </h3>
          <form onSubmit={save} className="space-y-3">
            {[
              { name: 'name', label: 'Full Name', required: true },
              { name: 'accountNumber', label: 'Account Number', required: true },
              { name: 'bankName', label: 'Bank Name' },
              { name: 'nickname', label: 'Nickname' },
              { name: 'email', label: 'Email', type: 'email' },
            ].map(f => (
              <div key={f.name}>
                <label className="block text-xs font-medium text-gray-700 mb-1">{f.label}</label>
                <input
                  name={f.name} type={f.type || 'text'} required={f.required}
                  value={form[f.name]} onChange={e => setForm({ ...form, [f.name]: e.target.value })}
                  className="input-field"
                />
              </div>
            ))}
            <div className="flex gap-2 pt-1">
              <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2" disabled={saving}>
                {saving && <Spinner size="sm" />}
                {saving ? 'Saving…' : 'Save'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : items.length === 0 ? (
        <div className="card text-center py-16">
          <Users size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-muted">No beneficiaries added yet.</p>
        </div>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['Name', 'Account Number', 'Bank', 'Nickname', ''].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-muted px-6 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map(b => (
                <tr key={b.id} className="border-b border-border hover:bg-gray-50">
                  <td className="px-6 py-3 font-medium text-gray-900">{b.name}</td>
                  <td className="px-6 py-3 font-mono text-xs text-gray-600">{b.accountNumber}</td>
                  <td className="px-6 py-3 text-muted">{b.bankName || '—'}</td>
                  <td className="px-6 py-3 text-muted">{b.nickname || '—'}</td>
                  <td className="px-6 py-3">
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => { setEditing(b.id); setForm(b); setShowForm(true) }}
                        className="p-1.5 text-muted hover:text-primary hover:bg-blue-50 rounded-lg">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => setDeleting(b.id)}
                        className="p-1.5 text-muted hover:text-red-600 hover:bg-red-50 rounded-lg">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!deleting}
        title="Remove Beneficiary"
        message="Are you sure you want to remove this beneficiary?"
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}
