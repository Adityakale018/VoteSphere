import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiEye, FiEyeOff, FiUserPlus, FiShield } from 'react-icons/fi'
import { MdHowToVote } from 'react-icons/md'
import { toast } from 'react-toastify'
import { authService } from '../services/authService'
import { getErrorMessage } from '../utils/helpers'

const initialForm = {
  name: '',
  age: '',
  email: '',
  mobile: '',
  address: '',
  voterId: '',
  password: '',
  confirmPassword: '',
}

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const errs = {}
    if (!form.name.trim()) errs.name = 'Full name is required'
    if (!form.age || isNaN(form.age) || Number(form.age) < 18)
      errs.age = 'Must be 18 or older'
    if (!form.mobile.trim() || !/^\d{10}$/.test(form.mobile))
      errs.mobile = 'Enter a valid 10-digit mobile number'
    if (!form.address.trim()) errs.address = 'Address is required'
    if (!form.voterId.trim() || !/^[A-Za-z0-9_-]{4,30}$/.test(form.voterId))
      errs.voterId = 'Enter a Voter ID of 4-30 letters, numbers, hyphens, or underscores'
    if (!form.password || form.password.length < 8)
      errs.password = 'Password must be at least 8 characters'
    if (form.password !== form.confirmPassword)
      errs.confirmPassword = 'Passwords do not match'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const { confirmPassword, ...payload } = form
      payload.age = Number(payload.age)
      await authService.signup(payload)
      toast.success('Account created successfully! Please sign in. 🎉')
      navigate('/login')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  const Field = ({ id, label, type = 'text', placeholder, required, half }) => (
    <div className={half ? '' : 'col-span-2'}>
      <label className="label">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={form[id]}
        onChange={handleChange}
        placeholder={placeholder}
        className={`input-field ${errors[id] ? 'border-red-500/60' : ''}`}
      />
      {errors[id] && <p className="text-red-400 text-xs mt-1.5">{errors[id]}</p>}
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4 py-24 relative overflow-hidden">
      <div className="absolute -top-32 -right-32 w-80 h-80 bg-violet-600/15 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-blue-600/15 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-xl relative z-10"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 mb-4 shadow-2xl shadow-violet-500/30">
            <MdHowToVote className="text-white text-3xl" />
          </div>
          <h1 className="text-3xl font-black text-white">Create Account</h1>
          <p className="text-white/45 mt-2 text-sm">Join VoteSphere and make your voice heard</p>
        </div>

        {/* Card */}
        <div className="glass-card p-8">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="col-span-2">
                <label className="label">Full Name <span className="text-red-400">*</span></label>
                <input id="name" name="name" type="text" value={form.name} onChange={handleChange}
                  placeholder="Your full name" className={`input-field ${errors.name ? 'border-red-500/60' : ''}`} />
                {errors.name && <p className="text-red-400 text-xs mt-1.5">{errors.name}</p>}
              </div>

              {/* Age */}
              <div>
                <label className="label">Age <span className="text-red-400">*</span></label>
                <input id="age" name="age" type="number" min="18" value={form.age} onChange={handleChange}
                  placeholder="Your age" className={`input-field ${errors.age ? 'border-red-500/60' : ''}`} />
                {errors.age && <p className="text-red-400 text-xs mt-1.5">{errors.age}</p>}
              </div>

              {/* Email */}
              <div>
                <label className="label">Email <span className="text-white/30 text-xs">(optional)</span></label>
                <input id="email" name="email" type="email" value={form.email} onChange={handleChange}
                  placeholder="your@email.com" className="input-field" />
              </div>

              {/* Mobile */}
              <div>
                <label className="label">Mobile <span className="text-red-400">*</span></label>
                <input id="mobile" name="mobile" type="tel" value={form.mobile} onChange={handleChange}
                  placeholder="10-digit number" className={`input-field ${errors.mobile ? 'border-red-500/60' : ''}`} />
                {errors.mobile && <p className="text-red-400 text-xs mt-1.5">{errors.mobile}</p>}
              </div>

              {/* Voter ID */}
              <div>
                <label className="label">Voter ID Number <span className="text-red-400">*</span></label>
                <input id="voterId" name="voterId" type="text" value={form.voterId} onChange={handleChange}
                  placeholder="Organisation-issued Voter ID" className={`input-field ${errors.voterId ? 'border-red-500/60' : ''}`} />
                {errors.voterId && <p className="text-red-400 text-xs mt-1.5">{errors.voterId}</p>}
              </div>

              {/* Address */}
              <div className="col-span-2">
                <label className="label">Address <span className="text-red-400">*</span></label>
                <input id="address" name="address" type="text" value={form.address} onChange={handleChange}
                  placeholder="Your residential address" className={`input-field ${errors.address ? 'border-red-500/60' : ''}`} />
                {errors.address && <p className="text-red-400 text-xs mt-1.5">{errors.address}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="label">Password <span className="text-red-400">*</span></label>
                <div className="relative">
                  <input id="password" name="password" type={showPassword ? 'text' : 'password'}
                    value={form.password} onChange={handleChange} placeholder="Min. 8 characters"
                    className={`input-field pr-10 ${errors.password ? 'border-red-500/60' : ''}`} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70">
                    {showPassword ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                  </button>
                </div>
                {errors.password && <p className="text-red-400 text-xs mt-1.5">{errors.password}</p>}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="label">Confirm Password <span className="text-red-400">*</span></label>
                <input id="confirmPassword" name="confirmPassword" type={showPassword ? 'text' : 'password'}
                  value={form.confirmPassword} onChange={handleChange} placeholder="Repeat password"
                  className={`input-field ${errors.confirmPassword ? 'border-red-500/60' : ''}`} />
                {errors.confirmPassword && <p className="text-red-400 text-xs mt-1.5">{errors.confirmPassword}</p>}
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 mt-2">
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating Account…</>
              ) : (
                <><FiUserPlus size={17} /> Create Account</>
              )}
            </button>
          </form>

          <div className="relative my-5">
            <div className="divider" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="bg-slate-800 px-3 text-white/30 text-xs">or</span>
            </span>
          </div>

          <p className="text-center text-white/50 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-violet-400 hover:text-violet-300 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 mt-5 text-white/25 text-xs">
          <FiShield size={12} />
          Use an organisation-issued test ID; no identity verification is performed.
        </div>
      </motion.div>
    </div>
  )
}
