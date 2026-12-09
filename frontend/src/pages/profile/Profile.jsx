import { useState } from 'react'
import { userService } from '../../services/userService'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/ui/Toast'
import Spinner from '../../components/ui/Spinner'

export default function Profile() {
  const { user, updateUser } = useAuth()
  const toast = useToast()

  const [profile, setProfile] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    address: user?.address || '',
  })
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' })
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPw, setSavingPw] = useState(false)

  const saveProfile = async (e) => {
    e.preventDefault()
    setSavingProfile(true)
    try {
      const { data } = await userService.updateProfile(profile)
      updateUser(data)
      toast('Profile updated', 'success')
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to update', 'error')
    } finally {
      setSavingProfile(false)
    }
  }

  const changePw = async (e) => {
    e.preventDefault()
    setSavingPw(true)
    try {
      await userService.changePassword(pwForm)
      toast('Password changed successfully', 'success')
      setPwForm({ currentPassword: '', newPassword: '' })
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to change password', 'error')
    } finally {
      setSavingPw(false)
    }
  }

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <h1 className="text-xl font-semibold text-gray-900">Profile & Settings</h1>

      {/* Profile */}
      <div className="card">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Personal Information</h2>
        <form onSubmit={saveProfile} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">First Name</label>
              <input value={profile.firstName} onChange={e => setProfile({ ...profile, firstName: e.target.value })} className="input-field" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Last Name</label>
              <input value={profile.lastName} onChange={e => setProfile({ ...profile, lastName: e.target.value })} className="input-field" required />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Email</label>
            <input value={user?.email} disabled className="input-field bg-gray-50 cursor-not-allowed" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Phone</label>
            <input value={profile.phone} onChange={e => setProfile({ ...profile, phone: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Address</label>
            <input value={profile.address} onChange={e => setProfile({ ...profile, address: e.target.value })} className="input-field" />
          </div>
          <button type="submit" className="btn-primary flex items-center gap-2" disabled={savingProfile}>
            {savingProfile && <Spinner size="sm" />}
            {savingProfile ? 'Saving…' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Password */}
      <div className="card">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Change Password</h2>
        <form onSubmit={changePw} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Current Password</label>
            <input type="password" value={pwForm.currentPassword}
              onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className="input-field" required />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">New Password</label>
            <input type="password" value={pwForm.newPassword}
              onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })}
              className="input-field" required />
            <p className="text-xs text-muted mt-1">Min 8 characters, include uppercase, lowercase, and a digit.</p>
          </div>
          <button type="submit" className="btn-primary flex items-center gap-2" disabled={savingPw}>
            {savingPw && <Spinner size="sm" />}
            {savingPw ? 'Updating…' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  )
}
