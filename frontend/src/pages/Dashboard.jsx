import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FiBarChart2, FiUsers, FiCheckCircle, FiClock,
  FiArrowRight, FiShield, FiRefreshCw,
} from 'react-icons/fi'
import { MdHowToVote } from 'react-icons/md'
import { useAuth } from '../hooks/useAuth'
import { candidateService } from '../services/candidateService'
import { authService } from '../services/authService'
import LoadingSpinner from '../components/common/LoadingSpinner'

const partyColors = [
  { bg: 'from-violet-500 to-purple-600', bar: 'from-violet-500 to-purple-500', glow: 'shadow-violet-500/20' },
  { bg: 'from-blue-500 to-cyan-600', bar: 'from-blue-500 to-cyan-500', glow: 'shadow-blue-500/20' },
  { bg: 'from-emerald-500 to-teal-600', bar: 'from-emerald-500 to-teal-500', glow: 'shadow-emerald-500/20' },
  { bg: 'from-orange-500 to-amber-600', bar: 'from-orange-500 to-amber-500', glow: 'shadow-orange-500/20' },
  { bg: 'from-pink-500 to-rose-600', bar: 'from-pink-500 to-rose-500', glow: 'shadow-pink-500/20' },
]

export default function Dashboard() {
  const { userProfile, refreshProfile } = useAuth()
  const [voteCount, setVoteCount] = useState([])
  const [candidates, setCandidates] = useState([])
  const [loading, setLoading] = useState(true)

  const totalVotes = voteCount.reduce((a, c) => a + (c.count || 0), 0)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [vc, cands] = await Promise.all([
        candidateService.getVoteCount(),
        candidateService.getCandidates().catch(() => []),
      ])
      setVoteCount(Array.isArray(vc) ? vc : [])
      setCandidates(Array.isArray(cands) ? cands : [])
    } catch {
      /* ignore */
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    refreshProfile()
  }, [])

  const hasVoted = userProfile?.isvoted
  const isAdmin = userProfile?.role === 'admin'
  const leadingCandidate = voteCount[0]

  const statCards = [
    {
      label: 'Total Candidates',
      value: candidates.length,
      icon: <FiUsers size={22} />,
      color: 'from-blue-600 to-cyan-600',
      desc: 'registered',
    },
    {
      label: 'Total Votes Cast',
      value: totalVotes,
      icon: <MdHowToVote size={22} />,
      color: 'from-violet-600 to-purple-600',
      desc: 'votes so far',
    },
    {
      label: 'Vote Status',
      value: isAdmin ? 'Admin' : hasVoted ? 'Voted ✓' : 'Pending',
      icon: hasVoted || isAdmin ? <FiCheckCircle size={22} /> : <FiClock size={22} />,
      color: isAdmin ? 'from-orange-600 to-amber-600' : hasVoted ? 'from-emerald-600 to-teal-600' : 'from-amber-600 to-orange-600',
      desc: isAdmin ? 'admin account' : hasVoted ? 'vote submitted' : 'not voted yet',
    },
    {
      label: 'Leading Party',
      value: leadingCandidate?.party || '—',
      icon: <FiBarChart2 size={22} />,
      color: 'from-pink-600 to-rose-600',
      desc: leadingCandidate ? `${leadingCandidate.count} votes` : 'no votes yet',
    },
  ]

  return (
    <div className="page-container">
      {/* Blobs */}
      <div className="absolute -top-32 -right-32 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Welcome Banner */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 md:p-8 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-xl font-black shadow-lg shadow-violet-500/30">
              {userProfile?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <h1 className="text-2xl font-black text-white">
                Welcome, <span className="gradient-text">{userProfile?.name?.split(' ')[0] || 'Voter'}</span>! 👋
              </h1>
              <div className="flex items-center gap-2 mt-1">
                {isAdmin ? (
                  <span className="badge-admin">Admin</span>
                ) : hasVoted ? (
                  <span className="badge-voted"><FiCheckCircle size={11} /> Vote Submitted</span>
                ) : (
                  <span className="badge-pending"><FiClock size={11} /> Not Voted Yet</span>
                )}
                <span className="text-white/30 text-xs">
                  {userProfile?.email || ''}
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-3 flex-wrap">
            {!isAdmin && !hasVoted && (
              <Link to="/vote" className="btn-primary flex items-center gap-2">
                <MdHowToVote size={17} /> Cast Vote
              </Link>
            )}
            <Link to="/results" className="btn-secondary flex items-center gap-2">
              <FiBarChart2 size={17} /> Live Results
            </Link>
            <button
              onClick={fetchData}
              className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white/50 hover:text-white hover:bg-white/10 transition-all"
              title="Refresh"
            >
              <FiRefreshCw size={16} />
            </button>
          </div>
        </motion.div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="stat-card"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center text-white shadow-lg`}>
                {card.icon}
              </div>
              <p className="text-2xl font-black text-white mt-2">{loading ? '—' : card.value}</p>
              <p className="text-white/40 text-xs">{card.label}</p>
              <p className="text-white/25 text-[10px]">{card.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Main content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Vote tally */}
          <div className="lg:col-span-2 glass-card p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-white">Live Vote Tally</h2>
              <Link to="/results" className="text-violet-400 text-sm hover:text-violet-300 flex items-center gap-1">
                Full Results <FiArrowRight size={13} />
              </Link>
            </div>
            {loading ? (
              <div className="flex justify-center py-10"><LoadingSpinner size="md" text="Loading tally..." /></div>
            ) : voteCount.length === 0 ? (
              <div className="text-center py-10 text-white/30">
                <MdHowToVote size={40} className="mx-auto mb-3 opacity-30" />
                <p>No votes cast yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {voteCount.map((c, i) => {
                  const pct = totalVotes > 0 ? Math.round((c.count / totalVotes) * 100) : 0
                  const col = partyColors[i % partyColors.length]
                  return (
                    <div key={c.party}>
                      <div className="flex justify-between items-center mb-1.5">
                        <div className="flex items-center gap-2">
                          <div className={`w-2.5 h-2.5 rounded-full bg-gradient-to-br ${col.bg}`} />
                          <span className="text-white font-medium text-sm">{c.name || c.party}</span>
                          <span className="text-white/40 text-xs">({c.party})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-white/60 text-sm">{c.count} votes</span>
                          <span className="text-white font-bold text-sm w-10 text-right">{pct}%</span>
                        </div>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 1.2, ease: 'easeOut', delay: i * 0.1 }}
                          className={`h-full rounded-full bg-gradient-to-r ${col.bar} shadow-sm ${col.glow}`}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="glass-card p-6">
            <h2 className="text-lg font-bold text-white mb-5">Quick Actions</h2>
            <div className="space-y-3">
              {!isAdmin && !hasVoted && (
                <Link to="/vote"
                  className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-violet-600/20 to-blue-600/20 border border-violet-500/30 hover:border-violet-400/50 transition-all group">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-white flex-shrink-0 group-hover:scale-110 transition-transform">
                    <MdHowToVote size={18} />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">Cast Your Vote</p>
                    <p className="text-white/40 text-xs">Vote for your candidate</p>
                  </div>
                </Link>
              )}
              <Link to="/results"
                className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/8 transition-all group">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center text-white flex-shrink-0 group-hover:scale-110 transition-transform">
                  <FiBarChart2 size={18} />
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">Live Results</p>
                  <p className="text-white/40 text-xs">See real-time vote counts</p>
                </div>
              </Link>
              <Link to="/profile"
                className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/8 transition-all group">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center text-white flex-shrink-0 group-hover:scale-110 transition-transform">
                  <FiShield size={18} />
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">My Profile</p>
                  <p className="text-white/40 text-xs">View and update account</p>
                </div>
              </Link>
              {isAdmin && (
                <Link to="/admin"
                  className="flex items-center gap-3 p-4 rounded-xl bg-orange-500/10 border border-orange-500/30 hover:border-orange-400/50 transition-all group">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-orange-600 to-amber-600 flex items-center justify-center text-white flex-shrink-0 group-hover:scale-110 transition-transform">
                    <FiShield size={18} />
                  </div>
                  <div>
                    <p className="text-orange-300 font-semibold text-sm">Admin Panel</p>
                    <p className="text-white/40 text-xs">Manage candidates & voters</p>
                  </div>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
