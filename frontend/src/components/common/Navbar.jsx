import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiHome, FiBarChart2, FiUser, FiLogOut, FiMenu, FiX,
  FiVoicemail, FiShield, FiCheckCircle,
} from 'react-icons/fi'
import { MdHowToVote } from 'react-icons/md'
import { RiAdminLine } from 'react-icons/ri'
import { useAuth } from '../../hooks/useAuth'

const navLinks = [
  { to: '/',          label: 'Home',    icon: <FiHome /> },
  { to: '/results',   label: 'Results', icon: <FiBarChart2 /> },
]

const authLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: <FiHome /> },
  { to: '/vote',      label: 'Vote',      icon: <MdHowToVote /> },
  { to: '/results',   label: 'Results',   icon: <FiBarChart2 /> },
  { to: '/profile',   label: 'Profile',   icon: <FiUser /> },
]

export default function Navbar() {
  const { isAuthenticated, isAdmin, userProfile, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  useEffect(() => setOpen(false), [location])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const links = isAuthenticated ? authLinks : navLinks

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-slate-900/90 backdrop-blur-xl border-b border-white/10 shadow-xl shadow-black/20'
          : 'bg-transparent'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center shadow-lg shadow-violet-500/30 group-hover:scale-110 transition-transform duration-300">
            <MdHowToVote className="text-white text-lg" />
          </div>
          <span className="text-xl font-black tracking-tight">
            <span className="gradient-text">VoteSphere</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1">
          {links.map((link) => {
            const active = location.pathname === link.to
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-violet-600/20 text-violet-300 border border-violet-500/30'
                    : 'text-white/60 hover:text-white hover:bg-white/10'
                }`}
              >
                {link.icon}
                {link.label}
              </Link>
            )
          })}

          {/* Admin link */}
          {isAdmin && (
            <Link
              to="/admin"
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                location.pathname === '/admin'
                  ? 'bg-orange-600/20 text-orange-300 border border-orange-500/30'
                  : 'text-orange-400/80 hover:text-orange-300 hover:bg-orange-500/10 border border-orange-500/20'
              }`}
            >
              <RiAdminLine />
              Admin Panel
            </Link>
          )}
        </div>

        {/* Right side */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              {/* User info pill */}
              <div className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-xs font-bold">
                  {userProfile?.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <div className="leading-tight">
                  <p className="text-white text-sm font-semibold leading-none">
                    {userProfile?.name?.split(' ')[0] || 'User'}
                  </p>
                  {isAdmin ? (
                    <span className="text-orange-400 text-[10px] font-medium">Admin</span>
                  ) : userProfile?.isvoted ? (
                    <span className="text-emerald-400 text-[10px] font-medium flex items-center gap-1">
                      <FiCheckCircle size={9} /> Voted
                    </span>
                  ) : (
                    <span className="text-white/40 text-[10px]">Voter</span>
                  )}
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white/60 hover:text-red-400 hover:bg-red-500/10 border border-white/10 hover:border-red-500/30 transition-all duration-200"
              >
                <FiLogOut size={15} />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-secondary py-2 px-4 text-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary py-2 px-4 text-sm">
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-slate-900/95 backdrop-blur-xl border-b border-white/10"
          >
            <div className="px-4 py-4 flex flex-col gap-1">
              {links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    location.pathname === link.to
                      ? 'bg-violet-600/20 text-violet-300'
                      : 'text-white/60 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {link.icon}
                  {link.label}
                </Link>
              ))}

              {isAdmin && (
                <Link
                  to="/admin"
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-orange-400 hover:bg-orange-500/10 transition-colors"
                >
                  <RiAdminLine />
                  Admin Panel
                </Link>
              )}

              {isAuthenticated ? (
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors text-left mt-1"
                >
                  <FiLogOut size={15} />
                  Logout
                </button>
              ) : (
                <div className="flex gap-2 mt-2">
                  <Link to="/login" className="btn-secondary flex-1 text-center text-sm py-2.5">
                    Sign In
                  </Link>
                  <Link to="/register" className="btn-primary flex-1 text-center text-sm py-2.5">
                    Register
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
