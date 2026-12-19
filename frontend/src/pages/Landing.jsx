import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FiShield, FiUsers, FiBarChart2, FiArrowRight, FiCheck,
  FiLock, FiEye, FiZap,
} from 'react-icons/fi'
import { MdHowToVote } from 'react-icons/md'
import { useAuth } from '../hooks/useAuth'

const particles = Array.from({ length: 25 }, (_, i) => ({
  id: i,
  size: Math.random() * 5 + 2,
  x: Math.random() * 100,
  y: Math.random() * 100,
  delay: Math.random() * 6,
  duration: Math.random() * 4 + 5,
}))

const features = [
  {
    icon: <FiShield className="w-6 h-6" />,
    title: 'Authentication & Access Control',
    description: 'JWT-based authentication and server-side role checks protect application routes.',
    color: 'from-violet-500 to-purple-600',
    glow: 'shadow-violet-500/20',
  },
  {
    icon: <FiUsers className="w-6 h-6" />,
    title: 'One Vote Per Account',
    description: 'One-vote-per-account controls help prevent a registered account from voting more than once.',
    color: 'from-blue-500 to-cyan-600',
    glow: 'shadow-blue-500/20',
  },
  {
    icon: <FiBarChart2 className="w-6 h-6" />,
    title: 'Results Summary',
    description: 'Vote totals are calculated from recorded ballots and displayed on the results page.',
    color: 'from-emerald-500 to-teal-600',
    glow: 'shadow-emerald-500/20',
  },
]

const steps = [
  {
    step: '01',
    title: 'Create Account',
    desc: 'Register using the voter ID assigned by your organisation.',
    icon: <FiUsers size={20} />,
    color: 'from-violet-600 to-purple-600',
  },
  {
    step: '02',
    title: 'Cast Your Vote',
    desc: 'Browse candidates and cast your vote securely — only once.',
    icon: <MdHowToVote size={20} />,
    color: 'from-blue-600 to-cyan-600',
  },
  {
    step: '03',
    title: 'Watch Results',
    desc: 'View the latest calculated vote totals on the results page.',
    icon: <FiBarChart2 size={20} />,
    color: 'from-emerald-600 to-teal-600',
  },
]

const stats = [
  { label: 'Secure', value: 'Role-based', desc: 'Access' },
  { label: 'Voting', value: 'One vote', desc: 'Voting' },
  { label: 'Results', value: 'Live', desc: 'Real-Time' },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
}

export default function Landing() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-900">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-violet-600/15 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-blue-600/15 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-violet-900/10 rounded-full blur-3xl" />
        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        {/* Floating particles */}
        {particles.map((p) => (
          <div
            key={p.id}
            className="particle bg-violet-400/15"
            style={{
              width: p.size + 'px',
              height: p.size + 'px',
              left: p.x + '%',
              top: p.y + '%',
              animationDelay: p.delay + 's',
              animationDuration: p.duration + 's',
            }}
          />
        ))}
      </div>

      {/* ── Hero ── */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 pt-20 text-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-4xl mx-auto"
        >
          {/* Badge */}
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-600/20 border border-violet-500/30 text-violet-300 text-sm font-medium mb-8">
            <div className="w-2 h-2 bg-violet-400 rounded-full animate-pulse" />
            Secure · Transparent · Democratic
          </motion.div>

          {/* Heading */}
          <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-black mb-6 leading-tight tracking-tight">
            <span className="text-white">Your Voice,</span>
            <br />
            <span className="bg-gradient-to-r from-violet-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Your Power
            </span>
          </motion.h1>

          {/* Tagline */}
          <motion.p variants={itemVariants} className="text-lg md:text-xl text-white/55 mb-10 max-w-2xl mx-auto leading-relaxed">
            VoteSphere brings democracy to the digital age. Cast your vote securely,
            cast one ballot and view automatically calculated results — from anywhere, anytime.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center mb-14">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn-primary flex items-center justify-center gap-2 text-lg px-8 py-4">
                Go to Dashboard <FiArrowRight />
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn-primary flex items-center justify-center gap-2 text-lg px-8 py-4 shadow-xl shadow-violet-500/25">
                  Get Started Free <FiArrowRight />
                </Link>
                <Link to="/login" className="btn-secondary flex items-center justify-center gap-2 text-lg px-8 py-4">
                  Sign In
                </Link>
              </>
            )}
            <Link
              to="/results"
              className="flex items-center justify-center gap-2 text-lg px-8 py-4 rounded-xl text-white/60 hover:text-white border border-white/10 hover:border-white/30 hover:bg-white/5 transition-all duration-300"
            >
              <FiBarChart2 /> View Live Results
            </Link>
          </motion.div>

          {/* Trust Badges */}
          <motion.div variants={itemVariants} className="flex flex-wrap justify-center gap-5 text-white/40 text-sm mb-20">
            {['One Person, One Vote', 'Role-Based Access', 'Real-Time Results', 'Server-Side Vote Checks'].map((b) => (
              <div key={b} className="flex items-center gap-1.5">
                <FiCheck className="text-violet-400" size={13} /> {b}
              </div>
            ))}
          </motion.div>

          {/* Stats row */}
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-3 gap-4 max-w-lg mx-auto mb-24"
          >
            {stats.map((s) => (
              <div key={s.label} className="glass-card p-4 text-center">
                <p className="text-2xl font-black gradient-text">{s.value}</p>
                <p className="text-white/40 text-xs mt-0.5">{s.desc}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* ── Features ── */}
        <motion.div
          className="relative z-10 w-full max-w-6xl mx-auto px-4 pb-20"
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-center text-white mb-3">
            Why Choose <span className="gradient-text">VoteSphere?</span>
          </h2>
          <p className="text-white/45 text-center mb-12 max-w-xl mx-auto">
            Built with modern technology to ensure every vote counts and every voice is heard.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, duration: 0.6 }}
                whileHover={{ y: -8, transition: { duration: 0.2 } }}
                className="glass-card p-8 text-center group cursor-default"
              >
                <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} mb-6 shadow-xl ${feature.glow} group-hover:scale-110 transition-transform duration-300`}>
                  <span className="text-white">{feature.icon}</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-white/50 leading-relaxed text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* ── How It Works ── */}
        <motion.div
          className="relative z-10 w-full max-w-5xl mx-auto px-4 pb-28"
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-center text-white mb-3">
            How It <span className="gradient-text">Works</span>
          </h2>
          <p className="text-white/45 text-center mb-12 max-w-xl mx-auto">
            Three simple steps to participate in digital democracy.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            {/* connecting line */}
            <div className="hidden md:block absolute top-10 left-[calc(16.66%+1rem)] right-[calc(16.66%+1rem)] h-px bg-gradient-to-r from-violet-600/50 via-blue-600/50 to-emerald-600/50" />
            {steps.map((step, index) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="glass-card p-8 text-center relative"
              >
                <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br ${step.color} mb-5 shadow-xl`}>
                  <span className="text-white">{step.icon}</span>
                </div>
                <div className="absolute top-6 right-6 text-4xl font-black text-white/5">{step.step}</div>
                <h3 className="text-lg font-bold text-white mb-2">{step.title}</h3>
                <p className="text-white/45 text-sm leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>

          {/* Bottom CTA */}
          {!isAuthenticated && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mt-12"
            >
              <Link to="/register" className="btn-primary inline-flex items-center gap-2 text-lg px-10 py-4 shadow-2xl shadow-violet-500/30">
                Join the Democracy <FiArrowRight />
              </Link>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
