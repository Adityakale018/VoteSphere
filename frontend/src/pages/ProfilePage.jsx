import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  FiUser, FiPhone, FiMapPin, FiShield, FiCheckCircle, FiClock,
  FiEye, FiEyeOff, FiLock, FiSave,
} from 'react-icons/fi'
import { MdBadge } from 'react-icons/md'
import { toast } from 'react-toastify'
import { authService } from '../services/authService'
import { maskAadhar, getErrorMessage } from '../utils/helpers'
import { useAuth } from '../hooks/useAuth'
import LoadingSpinner from '../components/common/LoadingSpinner'

export default function ProfilePage() {
  const { userProfile, refreshProfile } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [pwForm, setPwForm] = useState({ currentpassword: '', newpassword: '', confirm: '' })
  const [showPw, setShowPw] = useState({ current: false, new: false })
  const [pwLoading, setPwLoading] = useState(false)
  const [pwErrors, setPwErrors] = useState({})

  useEffect(() => {
    authService.getProfile()
      .then((data) => setProfile(data?.User || data))
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false))
  }, [])

  const validatePw = () => {
    const errs = {}
    if (!pwForm.currentpassword) errs.currentpassword = 'Current password is required'
    if (!pwForm.newpassword || pwForm.newpassword.length < 6) errs.newpassword = 'New password must be at least 6 chars'
    if (pwForm.newpassword !== pwForm.confirm) errs.confirm = 'Passwords do not match'
    setPwErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handlePwChange = (e) => {
    const { name, value } = e.target
    setPwForm((prev) => ({ ...prev, [name]: value }))
    if (pwErrors[name]) setPwErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handlePasswordUpdate = async (e) => {
    e.preventDefault()
    if (!validatePw()) return
    setPwLoading(true)
    try {
      await authService.updatePassword(pwForm.currentpassword, pwForm.newpassword)
      toast.success('Password updated successfully! 🔒')
      setPwForm({ currentpassword: '', newpassword: '', confirm: '' })
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setPwLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center pt-16">
        <LoadingSpinner size="lg" text="Loading profile..." />
      </div>
    )
  }

  const infoRows = [
    { icon: <FiUser size={15} />, label: 'Full Name', value: profile?.name || '—' },
    { icon: <MdBadge size={15} />, label: 'Aadhar Number', value: maskAadhar(profile?.aadharNumber) },
    { icon: <FiPhone size={15} />, label: 'Mobile', value: profile?.mobile || '—' },
    { icon: <FiMapPin size={15} />, label: 'Address', value: profile?.address || '—' },
  ]

  return (
    <div className="page-container">
      <div className="absolute -top-32 -right-32 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-3xl mx-auto relative z-10">
        {/* Page header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-4xl font-black text-white">My <span className="gradient-text">Profile</span></h1>
          <p className="text-white/45 mt-2">Manage your account information and security settings.</p>
        </motion.div>

        <div className="space-y-6">
          {/* Profile card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6">
            {/* Avatar row */}
            <div className="flex items-center gap-5 mb-6 pb-6 border-b border-white/10">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-3xl font-black text-white shadow-xl shadow-violet-500/25">
                {profile?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div>
                <h2 className="text-2xl font-black text-white">{profile?.name || 'Unknown'}</h2>
                <p className="text-white/45 text-sm mt-0.5">{profile?.email || 'No email provided'}</p>
                <div className="flex items-center gap-2 mt-2">
                  {profile?.role === 'admin' ? (
                    <span className="badge-admin"><FiShield size={10} /> Administrator</span>
                  ) : (
                    <span className="badge bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      <FiUser size={10} /> Voter
                    </span>
                  )}
                  {profile?.isvoted ? (
                    <span className="badge-voted"><FiCheckCircle size={10} /> Voted</span>
                  ) : profile?.role !== 'admin' ? (
                    <span className="badge-pending"><FiClock size={10} /> Not Voted</span>
                  ) : null}
                  {profile?.age && (
                    <span className="text-white/30 text-xs">Age: {profile.age}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Info grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {infoRows.map((row) => (
                <div key={row.label} className="p-4 rounded-xl bg-white/[0.04] border border-white/[0.07]">
                  <div className="flex items-center gap-2 text-white/40 text-xs mb-1.5">
                    {row.icon} {row.label}
                  </div>
                  <p className="text-white font-medium text-sm">{row.value}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Change Password */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center">
                <FiLock size={18} className="text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Change Password</h3>
                <p className="text-white/40 text-xs">Update your account password</p>
              </div>
            </div>

            <form onSubmit={handlePasswordUpdate} className="space-y-4" noValidate>
              {/* Current Password */}
              <div>
                <label className="label">Current Password</label>
                <div className="relative">
                  <input name="currentpassword" type={showPw.current ? 'text' : 'password'}
                    value={pwForm.currentpassword} onChange={handlePwChange}
                    placeholder="Enter current password"
                    className={`input-field pr-10 ${pwErrors.currentpassword ? 'border-red-500/60' : ''}`} />
                  <button type="button" onClick={() => setShowPw(p => ({ ...p, current: !p.current }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70">
                    {showPw.current ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                  </button>
                </div>
                {pwErrors.currentpassword && <p className="text-red-400 text-xs mt-1.5">{pwErrors.currentpassword}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* New Password */}
                <div>
                  <label className="label">New Password</label>
                  <div className="relative">
                    <input name="newpassword" type={showPw.new ? 'text' : 'password'}
                      value={pwForm.newpassword} onChange={handlePwChange}
                      placeholder="Min. 6 characters"
                      className={`input-field pr-10 ${pwErrors.newpassword ? 'border-red-500/60' : ''}`} />
                    <button type="button" onClick={() => setShowPw(p => ({ ...p, new: !p.new }))}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70">
                      {showPw.new ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                    </button>
                  </div>
                  {pwErrors.newpassword && <p className="text-red-400 text-xs mt-1.5">{pwErrors.newpassword}</p>}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="label">Confirm New Password</label>
                  <input name="confirm" type={showPw.new ? 'text' : 'password'}
                    value={pwForm.confirm} onChange={handlePwChange}
                    placeholder="Repeat new password"
                    className={`input-field ${pwErrors.confirm ? 'border-red-500/60' : ''}`} />
                  {pwErrors.confirm && <p className="text-red-400 text-xs mt-1.5">{pwErrors.confirm}</p>}
                </div>
              </div>

              <button type="submit" disabled={pwLoading}
                className="btn-success flex items-center gap-2 px-6">
                {pwLoading ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Updating…</>
                ) : (
                  <><FiSave size={15} /> Update Password</>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
