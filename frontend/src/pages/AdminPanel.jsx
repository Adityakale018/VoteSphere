import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiUsers, FiBarChart2, FiPlus, FiEdit2, FiTrash2,
  FiX, FiCheckCircle, FiShield, FiAlertTriangle,
  FiSave, FiRefreshCw,
} from 'react-icons/fi'
import { MdHowToVote } from 'react-icons/md'
import { RiAdminLine } from 'react-icons/ri'
import { toast } from 'react-toastify'
import { candidateService } from '../services/candidateService'
import { getErrorMessage } from '../utils/helpers'
import LoadingSpinner from '../components/common/LoadingSpinner'

const tabs = [
  { id: 'overview', label: 'Overview', icon: <FiBarChart2 size={15} /> },
  { id: 'candidates', label: 'Candidates', icon: <FiUsers size={15} /> },
  { id: 'voters', label: 'Voters', icon: <MdHowToVote size={15} /> },
]

const partyColors = [
  'from-violet-500 to-purple-600',
  'from-blue-500 to-cyan-600',
  'from-emerald-500 to-teal-600',
  'from-orange-500 to-amber-600',
  'from-pink-500 to-rose-600',
]

const emptyForm = { name: '', age: '', party: '' }

// ── Candidate Modal ────────────────────────────────────────────────────────────
function CandidateModal({ mode, initial, onClose, onSave }) {
  const [form, setForm] = useState(initial || emptyForm)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const errs = {}
    if (!form.name.trim()) errs.name = 'Name is required'
    if (!form.age || isNaN(form.age) || Number(form.age) < 18) errs.age = 'Must be 18 or older'
    if (!form.party.trim()) errs.party = 'Party name is required'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((p) => ({ ...p, [name]: value }))
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const payload = { ...form, age: Number(form.age) }
      if (mode === 'add') {
        await candidateService.addCandidate(payload)
        toast.success('Candidate added successfully! ✅')
      } else {
        await candidateService.updateCandidate(initial._id, payload)
        toast.success('Candidate updated successfully! ✏️')
      }
      onSave()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="glass-card w-full max-w-md p-7"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${
              mode === 'add' ? 'bg-gradient-to-br from-violet-600 to-blue-600' : 'bg-gradient-to-br from-emerald-600 to-teal-600'
            }`}>
              {mode === 'add' ? <FiPlus size={18} /> : <FiEdit2 size={18} />}
            </div>
            <h2 className="text-xl font-black text-white">
              {mode === 'add' ? 'Add Candidate' : 'Edit Candidate'}
            </h2>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors">
            <FiX size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Name */}
          <div>
            <label className="label">Candidate Name *</label>
            <input name="name" type="text" value={form.name} onChange={handleChange}
              placeholder="Full name" className={`input-field ${errors.name ? 'border-red-500/60' : ''}`} />
            {errors.name && <p className="text-red-400 text-xs mt-1.5">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Age */}
            <div>
              <label className="label">Age *</label>
              <input name="age" type="number" min="18" value={form.age} onChange={handleChange}
                placeholder="Age" className={`input-field ${errors.age ? 'border-red-500/60' : ''}`} />
              {errors.age && <p className="text-red-400 text-xs mt-1.5">{errors.age}</p>}
            </div>

            {/* Party */}
            <div>
              <label className="label">Party *</label>
              <input name="party" type="text" value={form.party} onChange={handleChange}
                placeholder="Party name" className={`input-field ${errors.party ? 'border-red-500/60' : ''}`} />
              {errors.party && <p className="text-red-400 text-xs mt-1.5">{errors.party}</p>}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading}
              className={`flex-1 flex items-center justify-center gap-2 ${mode === 'add' ? 'btn-primary' : 'btn-success'}`}>
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving…</>
              ) : (
                <><FiSave size={15} />{mode === 'add' ? 'Add Candidate' : 'Save Changes'}</>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

// ── Delete Confirm Modal ───────────────────────────────────────────────────────
function DeleteModal({ candidate, onClose, onConfirm, loading }) {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        className="glass-card w-full max-w-sm p-7 text-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-red-500/20 border border-red-500/30 flex items-center justify-center mx-auto mb-4">
          <FiTrash2 size={26} className="text-red-400" />
        </div>
        <h2 className="text-xl font-black text-white mb-2">Delete Candidate</h2>
        <p className="text-white/50 mb-1">Are you sure you want to delete</p>
        <p className="text-white font-bold text-lg mb-1">{candidate?.name}</p>
        <p className="text-white/40 text-sm mb-6">({candidate?.party})?</p>
        <p className="text-red-400/70 text-xs mb-6">This action cannot be undone and will remove all associated vote data.</p>
        <div className="flex gap-3">
          <button onClick={onClose} disabled={loading} className="btn-secondary flex-1">Cancel</button>
          <button onClick={onConfirm} disabled={loading} className="btn-danger flex-1 flex items-center justify-center gap-2">
            {loading ? (
              <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Deleting…</>
            ) : (
              <><FiTrash2 size={14} />Delete</>
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── Main AdminPanel ────────────────────────────────────────────────────────────
export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState('overview')
  const [candidates, setCandidates] = useState([])
  const [voteCount, setVoteCount] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [modal, setModal] = useState(null)      // { type: 'add'|'edit'|'delete', candidate? }
  const [deleteLoading, setDeleteLoading] = useState(false)

  const totalVotes = voteCount.reduce((a, c) => a + (c.count || 0), 0)

  const fetchData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)
    try {
      const [cands, vc] = await Promise.all([
        candidateService.getCandidates(),
        candidateService.getVoteCount(),
      ])
      setCandidates(Array.isArray(cands) ? cands : [])
      setVoteCount(Array.isArray(vc) ? vc : [])
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const handleDelete = async () => {
    setDeleteLoading(true)
    try {
      await candidateService.deleteCandidate(modal.candidate._id)
      toast.success('Candidate deleted successfully')
      setModal(null)
      fetchData(true)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setDeleteLoading(false)
    }
  }

  const overviewStats = [
    {
      label: 'Total Candidates',
      value: candidates.length,
      icon: <FiUsers size={22} />,
      color: 'from-violet-600 to-purple-600',
      desc: 'registered candidates',
    },
    {
      label: 'Votes Cast',
      value: totalVotes,
      icon: <MdHowToVote size={22} />,
      color: 'from-blue-600 to-cyan-600',
      desc: 'total votes recorded',
    },
    {
      label: 'Leading Party',
      value: voteCount[0]?.party || '—',
      icon: <FiBarChart2 size={22} />,
      color: 'from-emerald-600 to-teal-600',
      desc: voteCount[0] ? `${voteCount[0].count || 0} votes` : 'no votes yet',
    },
    {
      label: 'Voting Progress',
      value: totalVotes > 0 ? `${Math.min(100, Math.round((totalVotes / Math.max(candidates.length * 10, 1)) * 100))}%` : '0%',
      icon: <FiShield size={22} />,
      color: 'from-orange-600 to-amber-600',
      desc: 'estimated turnout',
    },
  ]

  return (
    <div className="page-container">
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-orange-600/8 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-violet-600/8 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-600 to-amber-600 flex items-center justify-center shadow-xl shadow-orange-500/25">
                <RiAdminLine size={22} className="text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-black text-white">Admin <span className="gradient-text-warm">Panel</span></h1>
                <p className="text-white/40 text-sm">Manage candidates, monitor votes & system overview</p>
              </div>
            </div>
            <button onClick={() => fetchData(true)} disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/50 hover:text-white hover:bg-white/10 transition-all text-sm">
              <FiRefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mt-6 p-1.5 rounded-xl bg-white/5 border border-white/10 w-fit">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={activeTab === tab.id ? 'tab-btn-active' : 'tab-btn-inactive'}
              >
                <span className="flex items-center gap-2">{tab.icon}{tab.label}</span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* ── OVERVIEW TAB ── */}
        {activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {/* Stat cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {overviewStats.map((s, i) => (
                <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }} className="stat-card">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-white shadow-lg`}>
                    {s.icon}
                  </div>
                  <p className="text-2xl font-black text-white mt-2">{loading ? '—' : s.value}</p>
                  <p className="text-white/40 text-xs">{s.label}</p>
                  <p className="text-white/25 text-[10px]">{s.desc}</p>
                </motion.div>
              ))}
            </div>

            {/* Vote distribution chart */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass-card p-6">
                <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
                  <FiBarChart2 className="text-violet-400" /> Vote Distribution
                </h2>
                {loading ? (
                  <div className="flex justify-center py-8"><LoadingSpinner size="sm" /></div>
                ) : voteCount.length === 0 ? (
                  <div className="text-center py-8 text-white/30 text-sm">No votes yet</div>
                ) : (
                  <div className="space-y-4">
                    {voteCount.map((c, i) => {
                      const pct = totalVotes > 0 ? Math.round((c.count / totalVotes) * 100) : 0
                      const col = partyColors[i % partyColors.length]
                      return (
                        <div key={c.party}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-white font-medium">{c.name || c.party}</span>
                            <span className="text-white/50">{c.count} votes · {pct}%</span>
                          </div>
                          <div className="h-2.5 bg-white/5 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                              transition={{ duration: 1.2, ease: 'easeOut', delay: i * 0.1 }}
                              className={`h-full rounded-full bg-gradient-to-r ${col}`}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Candidate summary */}
              <div className="glass-card p-6">
                <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
                  <FiUsers className="text-blue-400" /> Candidate Summary
                </h2>
                {loading ? (
                  <div className="flex justify-center py-8"><LoadingSpinner size="sm" /></div>
                ) : candidates.length === 0 ? (
                  <div className="text-center py-8 text-white/30 text-sm">No candidates added yet</div>
                ) : (
                  <div className="space-y-3">
                    {candidates.map((c, i) => {
                      const vc = voteCount.find((v) => v.party === c.party)
                      return (
                        <div key={c._id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.04] border border-white/[0.07]">
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${partyColors[i % partyColors.length]} flex items-center justify-center text-white text-xs font-bold`}>
                              {c.name?.[0] || '?'}
                            </div>
                            <div>
                              <p className="text-white font-medium text-sm">{c.name}</p>
                              <p className="text-white/40 text-xs">{c.party}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-white font-bold text-sm">{c.voteCount || 0}</p>
                            <p className="text-white/30 text-xs">votes</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── CANDIDATES TAB ── */}
        {activeTab === 'candidates' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-5">
              <p className="text-white/50 text-sm">
                {candidates.length} candidate{candidates.length !== 1 ? 's' : ''} registered
              </p>
              <button
                onClick={() => setModal({ type: 'add' })}
                className="btn-primary flex items-center gap-2 py-2.5 px-5 text-sm"
              >
                <FiPlus size={16} /> Add Candidate
              </button>
            </div>

            {loading ? (
              <div className="flex justify-center py-16"><LoadingSpinner size="lg" text="Loading candidates..." /></div>
            ) : candidates.length === 0 ? (
              <div className="glass-card p-16 text-center">
                <FiUsers size={48} className="mx-auto mb-4 text-white/15" />
                <h3 className="text-xl font-bold text-white/40 mb-2">No candidates yet</h3>
                <p className="text-white/25 text-sm mb-6">Add your first candidate to get started.</p>
                <button onClick={() => setModal({ type: 'add' })} className="btn-primary inline-flex items-center gap-2">
                  <FiPlus size={16} /> Add First Candidate
                </button>
              </div>
            ) : (
              <div className="glass-card overflow-hidden">
                {/* Table header */}
                <div className="grid grid-cols-12 border-b border-white/10 bg-white/[0.03]">
                  <div className="col-span-1 table-head">#</div>
                  <div className="col-span-4 table-head">Candidate</div>
                  <div className="col-span-3 table-head">Party</div>
                  <div className="col-span-1 table-head">Age</div>
                  <div className="col-span-2 table-head">Votes</div>
                  <div className="col-span-1 table-head">Actions</div>
                </div>
                {/* Rows */}
                {candidates.map((c, i) => (
                  <motion.div
                    key={c._id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="grid grid-cols-12 items-center border-b border-white/[0.06] hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="col-span-1 table-cell text-white/30">{i + 1}</div>
                    <div className="col-span-4 table-cell">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${partyColors[i % partyColors.length]} flex items-center justify-center text-white text-xs font-bold shadow`}>
                          {c.name?.[0] || '?'}
                        </div>
                        <span className="text-white font-medium">{c.name}</span>
                      </div>
                    </div>
                    <div className="col-span-3 table-cell">
                      <span className="px-2 py-1 rounded-md bg-white/5 text-white/60 text-xs">{c.party}</span>
                    </div>
                    <div className="col-span-1 table-cell text-white/60">{c.age}</div>
                    <div className="col-span-2 table-cell">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-bold">{c.voteCount || 0}</span>
                        {c.voteCount > 0 && <span className="text-white/30 text-xs">votes</span>}
                      </div>
                    </div>
                    <div className="col-span-1 table-cell">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setModal({ type: 'edit', candidate: c })}
                          className="p-2 rounded-lg text-blue-400/70 hover:text-blue-400 hover:bg-blue-500/10 transition-colors"
                          title="Edit"
                        >
                          <FiEdit2 size={14} />
                        </button>
                        <button
                          onClick={() => setModal({ type: 'delete', candidate: c })}
                          className="p-2 rounded-lg text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          title="Delete"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* ── VOTERS TAB ── */}
        {activeTab === 'voters' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="glass-card p-10 text-center">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-600 flex items-center justify-center mx-auto mb-5 border border-white/10">
                <FiUsers size={32} className="text-white/30" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Voter List Unavailable</h3>
              <p className="text-white/40 text-sm max-w-md mx-auto leading-relaxed">
                The voter listing API endpoint is not exposed in the current backend for privacy reasons.
                Voter data can only be accessed directly from the MongoDB database as an admin.
              </p>
              <div className="mt-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3 max-w-sm mx-auto text-left">
                <FiAlertTriangle className="text-amber-400 flex-shrink-0 mt-0.5" size={16} />
                <p className="text-amber-300/80 text-xs">
                  To add a voter list API, create a <code className="text-amber-300">GET /user/all</code> endpoint in userRoutes.js protected by admin role check.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {modal?.type === 'add' && (
          <CandidateModal mode="add" onClose={() => setModal(null)} onSave={() => { setModal(null); fetchData(true) }} />
        )}
        {modal?.type === 'edit' && (
          <CandidateModal
            mode="edit"
            initial={modal.candidate}
            onClose={() => setModal(null)}
            onSave={() => { setModal(null); fetchData(true) }}
          />
        )}
        {modal?.type === 'delete' && (
          <DeleteModal
            candidate={modal.candidate}
            onClose={() => setModal(null)}
            onConfirm={handleDelete}
            loading={deleteLoading}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
