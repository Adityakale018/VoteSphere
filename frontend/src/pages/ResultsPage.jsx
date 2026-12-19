import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiRefreshCw, FiTrendingUp, FiAward, FiBarChart2 } from 'react-icons/fi'
import { MdHowToVote } from 'react-icons/md'
import { candidateService } from '../services/candidateService'
import LoadingSpinner from '../components/common/LoadingSpinner'

const partyColors = [
  { grad: 'from-violet-500 to-purple-600', bar: 'from-violet-500 to-purple-500', dot: 'bg-violet-500' },
  { grad: 'from-blue-500 to-cyan-600', bar: 'from-blue-500 to-cyan-500', dot: 'bg-blue-500' },
  { grad: 'from-emerald-500 to-teal-600', bar: 'from-emerald-500 to-teal-500', dot: 'bg-emerald-500' },
  { grad: 'from-orange-500 to-amber-600', bar: 'from-orange-500 to-amber-500', dot: 'bg-orange-500' },
  { grad: 'from-pink-500 to-rose-600', bar: 'from-pink-500 to-rose-500', dot: 'bg-pink-500' },
]

export default function ResultsPage() {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const totalVotes = results.reduce((a, c) => a + (c.count || 0), 0)

  const fetchResults = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)
    try {
      const data = await candidateService.getVoteCount()
      setResults(Array.isArray(data) ? data : [])
    } catch {
      /* ignore */
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchResults()
    const interval = setInterval(() => fetchResults(true), 30000)
    return () => clearInterval(interval)
  }, [])

  const winner = results[0]

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center pt-16">
        <LoadingSpinner size="lg" text="Loading live results..." />
      </div>
    )
  }

  return (
    <div className="page-container">
      <div className="absolute -top-32 -right-32 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm font-medium mb-5">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            Live Results — Updates every 30s
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-3">
            Election <span className="gradient-text">Results</span>
          </h1>
          <p className="text-white/45 max-w-xl mx-auto">
            Real-time vote counts for all registered candidates.
          </p>
          <div className="flex items-center justify-center gap-6 mt-5 text-sm text-white/40">
            <span className="flex items-center gap-1.5"><MdHowToVote size={14} className="text-violet-400" />{totalVotes} total votes</span>
            <span className="flex items-center gap-1.5"><FiBarChart2 size={14} className="text-blue-400" />{results.length} candidates</span>
          </div>
        </motion.div>

        {/* Refresh button */}
        <div className="flex justify-end mb-4">
          <button
            onClick={() => fetchResults(true)}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/50 hover:text-white hover:bg-white/10 transition-all text-sm"
          >
            <FiRefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>

        {/* Winner Card */}
        {winner && totalVotes > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-6 mb-6 relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-violet-600/10 via-blue-600/5 to-transparent pointer-events-none" />
            <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-400/5 rounded-full blur-2xl pointer-events-none" />
            <div className="relative flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-xl shadow-yellow-500/20">
                  <FiAward size={26} className="text-white" />
                </div>
                <div>
                  <p className="text-yellow-400 text-xs font-bold uppercase tracking-wider mb-1">🏆 Currently Leading</p>
                  <h3 className="text-2xl font-black text-white">{winner.name || winner.party}</h3>
                  <p className="text-white/50 text-sm">{winner.party}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-4xl font-black gradient-text">{winner.count}</p>
                <p className="text-white/40 text-sm">votes</p>
                <p className="text-yellow-400 font-semibold">
                  {totalVotes > 0 ? Math.round((winner.count / totalVotes) * 100) : 0}% of total
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Results list */}
        {results.length === 0 ? (
          <div className="glass-card p-16 text-center">
            <MdHowToVote size={48} className="mx-auto mb-4 text-white/20" />
            <h3 className="text-xl font-bold text-white/50 mb-2">No votes cast yet</h3>
            <p className="text-white/30 text-sm">Results will appear here once voting begins.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {results.map((candidate, i) => {
              const pct = totalVotes > 0 ? Math.round((candidate.count / totalVotes) * 100) : 0
              const col = partyColors[i % partyColors.length]
              return (
                <motion.div
                  key={candidate.party}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="glass-card p-5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 text-white/40 text-sm font-bold flex-shrink-0">
                        #{i + 1}
                      </div>
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${col.grad} flex items-center justify-center text-white font-bold text-sm shadow-lg`}>
                        {(candidate.name || candidate.party)?.[0] || '?'}
                      </div>
                      <div>
                        <h3 className="text-white font-bold">{candidate.name || candidate.party}</h3>
                        <p className="text-white/40 text-xs">{candidate.party}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-black text-lg">{pct}%</p>
                      <p className="text-white/40 text-xs">{candidate.count} votes</p>
                    </div>
                  </div>
                  <div className="h-2.5 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 1.4, ease: 'easeOut', delay: i * 0.1 }}
                      className={`h-full rounded-full bg-gradient-to-r ${col.bar}`}
                    />
                  </div>
                  {i === 0 && totalVotes > 0 && (
                    <div className="flex items-center gap-1 text-yellow-400 text-xs mt-2">
                      <FiTrendingUp size={10} /> Leading by {winner.count - (results[1]?.count || 0)} votes
                    </div>
                  )}
                </motion.div>
              )
            })}
          </div>
        )}

        {/* Total votes footer */}
        {totalVotes > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="glass-card p-4 mt-6 text-center"
          >
            <p className="text-white/50 text-sm">
              Total votes counted: <span className="text-white font-bold">{totalVotes}</span>
            </p>
          </motion.div>
        )}
      </div>
    </div>
  )
}
