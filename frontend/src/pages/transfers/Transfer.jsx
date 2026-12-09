import { useState, useEffect } from 'react'
import { CheckCircle, Search } from 'lucide-react'
import { accountService } from '../../services/accountService'
import { transactionService } from '../../services/transactionService'
import { beneficiaryService } from '../../services/beneficiaryService'
import { useToast } from '../../components/ui/Toast'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import Spinner from '../../components/ui/Spinner'

function fmt(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n)
}

export default function Transfer() {
  const [accounts, setAccounts] = useState([])
  const [beneficiaries, setBeneficiaries] = useState([])
  const [form, setForm] = useState({ sourceAccountNumber: '', destinationAccountNumber: '', amount: '', description: '' })
  const [verifiedDest, setVerifiedDest] = useState(null)
  const [verifying, setVerifying] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [receipt, setReceipt] = useState(null)
  const toast = useToast()

  useEffect(() => {
    accountService.getMyAccounts().then(r => setAccounts(r.data))
    beneficiaryService.getAll().then(r => setBeneficiaries(r.data))
  }, [])

  const verifyDest = async () => {
    if (!form.destinationAccountNumber) return
    setVerifying(true)
    try {
      const { data } = await accountService.verifyAccount(form.destinationAccountNumber)
      setVerifiedDest(data)
    } catch {
      toast('Account not found', 'error')
      setVerifiedDest(null)
    } finally {
      setVerifying(false)
    }
  }

  const doTransfer = async () => {
    setLoading(true)
    try {
      const { data } = await transactionService.transfer({
        ...form,
        amount: parseFloat(form.amount),
        idempotencyKey: `${form.sourceAccountNumber}-${form.destinationAccountNumber}-${Date.now()}`,
      })
      setReceipt(data)
      setConfirm(false)
      toast('Transfer successful', 'success')
    } catch (err) {
      toast(err.response?.data?.message || 'Transfer failed', 'error')
      setConfirm(false)
    } finally {
      setLoading(false)
    }
  }

  if (receipt) {
    return (
      <div className="p-6 max-w-md mx-auto">
        <div className="card text-center">
          <CheckCircle size={48} className="text-green-500 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-900">Transfer Successful</h2>
          <p className="text-sm text-muted mt-1 mb-6">Your money has been sent.</p>
          <div className="text-left space-y-3 bg-gray-50 rounded-xl p-4 text-sm mb-6">
            <div className="flex justify-between"><span className="text-muted">Reference</span><span className="font-mono font-medium text-xs">{receipt.referenceNumber}</span></div>
            <div className="flex justify-between"><span className="text-muted">Amount</span><span className="font-semibold text-gray-900">{fmt(receipt.amount)}</span></div>
            <div className="flex justify-between"><span className="text-muted">To</span><span>{receipt.destinationOwner}</span></div>
            <div className="flex justify-between"><span className="text-muted">Date</span><span>{new Date(receipt.createdAt).toLocaleString('en-IN')}</span></div>
          </div>
          <button className="btn-primary w-full" onClick={() => { setReceipt(null); setForm({ sourceAccountNumber: '', destinationAccountNumber: '', amount: '', description: '' }); setVerifiedDest(null) }}>
            New Transfer
          </button>
        </div>
      </div>
    )
  }

  const sourceAcc = accounts.find(a => a.accountNumber === form.sourceAccountNumber)

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Transfer Money</h1>

      <div className="card space-y-5">
        {/* Source */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">From Account</label>
          <select
            value={form.sourceAccountNumber}
            onChange={e => setForm({ ...form, sourceAccountNumber: e.target.value })}
            className="input-field"
          >
            <option value="">Select account</option>
            {accounts.map(a => (
              <option key={a.id} value={a.accountNumber}>
                {a.accountNumber} — {a.accountType} — {fmt(a.balance)}
              </option>
            ))}
          </select>
          {sourceAcc && (
            <p className="text-xs text-muted mt-1">Available: <span className="font-medium text-gray-900">{fmt(sourceAcc.balance)}</span></p>
          )}
        </div>

        {/* Destination */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">To Account Number</label>
          <div className="flex gap-2">
            <input
              value={form.destinationAccountNumber}
              onChange={e => { setForm({ ...form, destinationAccountNumber: e.target.value }); setVerifiedDest(null) }}
              className="input-field"
              placeholder="Enter account number"
            />
            <button onClick={verifyDest} className="btn-secondary flex items-center gap-1 whitespace-nowrap" disabled={verifying}>
              {verifying ? <Spinner size="sm" /> : <Search size={14} />}
              Verify
            </button>
          </div>
          {verifiedDest && (
            <div className="mt-2 p-3 bg-green-50 rounded-lg border border-green-100 flex items-center gap-2">
              <CheckCircle size={14} className="text-green-500" />
              <span className="text-xs text-green-700 font-medium">{verifiedDest.ownerName} · {verifiedDest.accountType}</span>
            </div>
          )}
          {beneficiaries.length > 0 && (
            <div className="mt-2">
              <p className="text-xs text-muted mb-1">Saved beneficiaries</p>
              <div className="flex flex-wrap gap-2">
                {beneficiaries.map(b => (
                  <button key={b.id} onClick={() => setForm({ ...form, destinationAccountNumber: b.accountNumber })}
                    className="text-xs border border-border rounded-lg px-2.5 py-1 hover:bg-gray-50">
                    {b.nickname || b.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Amount */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Amount (INR)</label>
          <input
            type="number" min="0.01" step="0.01"
            value={form.amount}
            onChange={e => setForm({ ...form, amount: e.target.value })}
            className="input-field" placeholder="0.00"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Description (optional)</label>
          <input
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            className="input-field" placeholder="e.g. Rent payment"
          />
        </div>

        <button
          onClick={() => setConfirm(true)}
          disabled={!form.sourceAccountNumber || !verifiedDest || !form.amount}
          className="btn-primary w-full py-2.5"
        >
          Review Transfer
        </button>
      </div>

      <ConfirmDialog
        open={confirm}
        title="Confirm Transfer"
        message={`Send ${fmt(form.amount || 0)} to ${verifiedDest?.ownerName || ''}? This action cannot be undone.`}
        onConfirm={doTransfer}
        onCancel={() => setConfirm(false)}
        loading={loading}
      />
    </div>
  )
}
