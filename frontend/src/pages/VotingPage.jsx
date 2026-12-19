import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiCheckCircle, FiAlertTriangle, FiAward } from 'react-icons/fi'
import { MdHowToVote } from 'react-icons/md'
import { toast } from 'react-toastify'
import { candidateService } from '../services/candidateService'
import { authService } from '../services/authService'
import { getInitials, getErrorMessage } from '../utils/helpers'
import LoadingSpinner from '../components/common/LoadingSpinner'

const partyColors = [
  'from-violet-500 to-purple-600',
  'from-blue-500 to-cyan-600',
  'from-emerald-500 to-teal-600',
  'from-orange-500 to-amber-600',
  'from-pink-500 to-rose-600',
]

export default function VotingPage() {
  const navigate = useNavigate()
  const [candidates, setCandidates] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    async function fetchData() {
      try {
        const [candidatesData, profileData] = await Promise.all([
          candidateService.getCandidates(),
          authService.getProfile(),
        ])
        const profile = profileData?.User || profileData
        if (profile?.isvoted) {
          toast.info('You have already cast your vote!', { toastId: 'already-voted' })
          navigate('/results')
          return
        }
        setCandidates(Array.isArray(candidatesData) ? candidatesData : candidatesData.candidates || [])
      } catch (error) {
        toast.error(getErrorMessage(error))
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [navigate])

  const handleVote = async () => {
    if (!selected) return
    setSubmitting(true)
    try {
      await candidateService.voteForCandidate(selected._id)
      toast.success('🎉 Your vote has been cast successfully!')
      setShowModal(false)
      navigate('/results')
    } catch (error) {
      toast.error(getErrorMessage(error))
      setShowModal(false)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center pt-16">
        <LoadingSpinner size="lg" text="Loading candidates..." />
      </div>
    )
  }

  return (
    <div className="page-container">
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-600/20 border border-violet-500/30 text-violet-300 text-sm font-medium mb-5">
            <MdHowToVote size={15} />
            One Person · One Vote
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-3">
            Cast Your <span className="gradient-text">Vote</span>
          </h1>
          <p className="text-white/45 max-w-xl mx-auto">
            Select your preferred candidate carefully. Your vote is final and cannot be changed.
          </p>
          {selected && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm"
            >
              <FiCheckCircle size={13} />
              Selected: {selected.name} — {selected.party}
            </motion.div>
          )}
        </motion.div>

        {/* Candidates grid */}
        {candidates.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <MdHowToVote size={48} className="mx-auto mb-4 text-white/20" />
            <h3 className="text-xl font-bold text-white/50 mb-2">No candidates yet</h3>
            <p className="text-white/30 text-sm">Candidates will appear here once added by the admin.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
            {candidates.map((candidate, index) => {
              const isSelected = selected?._id === candidate._id
              const colorGrad = partyColors[index % partyColors.length]
              return (
                <motion.div
                  key={candidate._id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                  onClick={() => setSelected(candidate)}
                  className={`relative cursor-pointer rounded-2xl p-6 border-2 transition-all duration-300 ${
                    isSelected
                      ? 'border-violet-500 bg-violet-500/10 shadow-xl shadow-violet-500/20'
                      : 'border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.07]'
                  }`}
                >
                  {isSelected && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                      className="absolute top-4 right-4 text-emerald-400">
                      <FiCheckCircle size={22} />
                    </motion.div>
                  )}

                  <div className="flex items-center gap-4 mb-4">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${colorGrad} flex items-center justify-center text-white font-bold text-xl flex-shrink-0 shadow-lg`}>
                      {getInitials(candidate.name)}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{candidate.name}</h3>
                      <div className="flex items-center gap-1.5 text-white/50 text-sm mt-0.5">
                        <FiAward size={12} /> {candidate.party}
                      </div>
                      {candidate.age && (
                        <p className="text-white/30 text-xs mt-0.5">Age: {candidate.age}</p>
                      )}
                    </div>
                  </div>

                  {/* Radio indicator */}
                  <div className="flex items-center gap-2 mt-2">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                      isSelected ? 'border-violet-500 bg-violet-500' : 'border-white/25'
                    }`}>
                      {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                    </div>
                    <span className={`text-sm ${isSelected ? 'text-violet-300 font-medium' : 'text-white/40'}`}>
                      {isSelected ? 'Selected' : 'Click to select'}
                    </span>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}

        {/* Cast Vote button */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="text-center">
          <button
            onClick={() => selected && setShowModal(true)}
            disabled={!selected}
            className="btn-primary px-12 py-4 text-lg disabled:opacity-40 disabled:cursor-not-allowed shadow-xl shadow-violet-500/20"
          >
            <MdHowToVote className="inline mr-2" size={20} />
            Cast My Vote
          </button>
          {!selected && candidates.length > 0 && (
            <p className="text-white/35 text-sm mt-3">Please select a candidate to continue</p>
          )}
        </motion.div>
      </div>

      {/* Confirm Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }} className="glass-card w-full max-w-md p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center mx-auto mb-5">
                <FiAlertTriangle className="text-amber-400" size={28} />
              </div>
              <h2 className="text-2xl font-black text-white mb-3">Confirm Your Vote</h2>
              <p className="text-white/50 mb-3">You are about to vote for:</p>
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 mb-4">
                <p className="text-xl font-black text-white">{selected?.name}</p>
                <p className="text-violet-400 font-medium">{selected?.party}</p>
              </div>
              <p className="text-white/35 text-sm mb-6">
                ⚠️ This action is irreversible. Your vote cannot be changed after submission.
              </p>
              <div className="flex gap-3">
                <button onClick={() => setShowModal(false)} disabled={submitting} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button onClick={handleVote} disabled={submitting} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {submitting ? (
                    <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting…</>
                  ) : (
                    <><FiCheckCircle size={16} /> Confirm Vote</>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
