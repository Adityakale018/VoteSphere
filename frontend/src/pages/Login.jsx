import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiEye, FiEyeOff, FiLogIn, FiShield } from 'react-icons/fi'
import { MdHowToVote } from 'react-icons/md'
import { toast } from 'react-toastify'
import { authService } from '../services/authService'
import { useAuth } from '../hooks/useAuth'
import { getErrorMessage } from '../utils/helpers'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ voterId: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const errs = {}
    if (!/^[A-Za-z0-9_-]{4,30}$/.test(form.voterId.trim())) errs.voterId = 'Enter a valid organisation-issued Voter ID'
    if (!form.password) errs.password = 'Password is required'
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
      const { token } = await authService.login(form.voterId, form.password)
      login(token)
      toast.success('Welcome back! 🗳️')
      navigate('/dashboard')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4 pt-16 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute -top-32 -right-32 w-80 h-80 bg-violet-600/15 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-blue-600/15 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 mb-4 shadow-2xl shadow-violet-500/30">
            <MdHowToVote className="text-white text-3xl" />
          </div>
          <h1 className="text-3xl font-black text-white">Welcome Back</h1>
          <p className="text-white/45 mt-2 text-sm">Sign in to cast your vote or view results</p>
        </div>

        {/* Card */}
        <div className="glass-card p-8">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Voter ID Number */}
            <div>
              <label className="label">Voter ID Number</label>
              <input
                id="voterId"
                name="voterId"
                type="text"
                value={form.voterId}
                onChange={handleChange}
                placeholder="Enter your organisation-issued Voter ID"
                className={`input-field ${errors.voterId ? 'border-red-500/60 focus:border-red-500' : ''}`}
                autoComplete="username"
              />
              {errors.voterId && (
                <p className="text-red-400 text-xs mt-1.5">{errors.voterId}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className={`input-field pr-12 ${errors.password ? 'border-red-500/60 focus:border-red-500' : ''}`}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                >
                  {showPassword ? <FiEyeOff size={17} /> : <FiEye size={17} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-400 text-xs mt-1.5">{errors.password}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  <FiLogIn size={17} />
                  Sign In
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="divider" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="bg-slate-800 px-3 text-white/30 text-xs">or</span>
            </span>
          </div>

          <p className="text-center text-white/50 text-sm">
            Don't have an account?{' '}
            <Link to="/register" className="text-violet-400 hover:text-violet-300 font-medium transition-colors">
              Register here
            </Link>
          </p>
        </div>

        {/* Security note */}
        <div className="flex items-center justify-center gap-2 mt-5 text-white/25 text-xs">
          <FiShield size={12} />
          Use an organisation-issued test ID; no identity verification is performed.
        </div>
      </motion.div>
    </div>
  )
}
