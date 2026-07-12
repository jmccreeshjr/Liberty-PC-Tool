import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProject, updateTask, advancePhase, getProjectTimeline } from '../api'
import { primaryDisplayRole } from '../utils/directoryRole'
import PageShell from '../components/PageShell'

// The 11-phase Master Project Lifecycle (see Master Project Lifecycle V1.docx).
const PHASES = [
  { num: 1,  name: 'Business Development & Lead Generation', color: '#64748b' },
  { num: 2,  name: 'Bid Preparation',                         color: '#3b82f6' },
  { num: 3,  name: 'Estimate Takeoff & Submission',           color: '#6366f1' },
  { num: 4,  name: 'Sales Follow-Up',                         color: '#8b5cf6' },
  { num: 5,  name: 'Job Awarded',                             color: '#10b981' },
  { num: 6,  name: 'Estimating Turnover & Ops Budget',        color: '#14b8a6' },
  { num: 7,  name: 'Preconstruction Planning',                color: '#f97316' },
  { num: 8,  name: 'Mobilization',                            color: '#eab308' },
  { num: 9,  name: 'Job Execution',                           color: '#22c55e' },
  { num: 10, name: 'Job Closeout',                            color: '#f59e0b' },
  { num: 11, name: 'Lessons Learned',                         color: '#6b7280' },
]

const STATUS_CONFIG = {
  'On Track': { label: 'On Track', bg: '#dcfce7', text: '#16a34a', dot: '#16a34a' },
  'At Risk':  { label: 'At Risk',  bg: '#fef9c3', text: '#ca8a04', dot: '#ca8a04' },
  'Overdue':  { label: 'Overdue',  bg: '#fee2e2', text: '#dc2626', dot: '#dc2626' },
}

const LIFECYCLE_CONFIG = {
  pipeline: { label: 'Pipeline', bg: '#e0e7ff', text: '#3730a3' },
  job:      { label: 'Job',      bg: '#dbeafe', text: '#1d4ed8' },
  lost:     { label: 'Lost',     bg: '#fee2e2', text: '#dc2626' },
  archived: { label: 'Archived', bg: '#f1f5f9', text: '#475569' },
}

function roleLabel(slug) {
  return primaryDisplayRole([slug])
}

const ROLE_COLOR_PALETTE = [
  { bg: '#dbeafe', text: '#1d4ed8' }, { bg: '#f3e8ff', text: '#7c3aed' },
  { bg: '#fef9c3', text: '#ca8a04' }, { bg: '#dcfce7', text: '#16a34a' },
  { bg: '#fee2e2', text: '#dc2626' }, { bg: '#ffedd5', text: '#ea580c' },
  { bg: '#e0f2fe', text: '#0369a1' }, { bg: '#f1f5f9', text: '#475569' },
  { bg: '#fce7f3', text: '#be185d' }, { bg: '#ede9fe', text: '#6d28d9' },
]
function roleColor(slug) {
  let hash = 0
  for (let i = 0; i < slug.length; i++) hash = (hash * 31 + slug.charCodeAt(i)) % ROLE_COLOR_PALETTE.length
  return ROLE_COLOR_PALETTE[hash]
}

function TaskRow({ task, disabled, onToggle }) {
  const roleStyle = roleColor(task.role)
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg" style={{
      backgroundColor: task.done ? '#f0fdf4' : '#fafafa',
      border: `1px solid ${task.done ? '#bbf7d0' : '#e5e7eb'}`
    }}>
      <button
        onClick={() => !disabled && onToggle(task, !task.done)}
        disabled={disabled}
        className="mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0"
        style={{ backgroundColor: task.done ? '#16a34a' : '#e5e7eb', cursor: disabled ? 'default' : 'pointer', border: 'none' }}
      >
        {task.done && <span className="text-white text-xs font-bold">✓</span>}
      </button>
      <div className="flex-1">
        <p className="text-sm" style={{
          textDecoration: task.done ? 'line-through' : 'none',
          color: task.done ? '#9ca3af' : '#1f2937'
        }}>{task.task}{!task.required && <span style={{ color: '#9ca3af', fontSize: 11 }}> (optional)</span>}</p>
        {task.done && task.completedBy && (
          <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>Completed by {task.completedBy}</p>
        )}
      </div>
      <span className="text-xs font-medium px-2 py-0.5 rounded-full shrink-0"
        style={{ backgroundColor: roleStyle.bg, color: roleStyle.text }}>
        {roleLabel(task.role)}
      </span>
    </div>
  )
}

export default function ProjectDetail({ user, onLogout }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [advancing, setAdvancing] = useState(false)
  const [advanceMsg, setAdvanceMsg] = useState(null)
  const [timeline, setTimeline] = useState([])

  function loadProject() {
    getProject(id)
      .then(data => {
        if (data && data._id) {
          setProject(data)
        } else {
          setError('Project not found.')
        }
        setLoading(false)
      })
      .catch(() => {
        setError('Failed to load project. Check your connection.')
        setLoading(false)
      })
    getProjectTimeline(id).then(data => setTimeline(Array.isArray(data) ? data : [])).catch(() => {})
  }

  useEffect(() => { loadProject() }, [id])

  async function handleToggle(task, done) {
    const updated = await updateTask(project._id, task.id, done, user.name)
    if (updated && updated._id) setProject(updated)
  }

  async function handleAdvance() {
    setAdvancing(true)
    setAdvanceMsg(null)
    try {
      const result = await advancePhase(project._id)
      if (result && result._id) {
        setProject(result)
        setAdvanceMsg(result.lifecycle_status === 'archived' ? 'Project archived — Lessons Learned complete.' : null)
      } else if (result && result.message) {
        setAdvanceMsg(result.message)
      }
    } catch (err) {
      setAdvanceMsg('Failed to advance. Check your connection.')
    } finally {
      setAdvancing(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f1f5f9' }}>
      <div className="text-gray-500 text-lg">Loading project...</div>
    </div>
  )

  if (error || !project) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f1f5f9' }}>
      <div className="text-center">
        <p className="text-gray-500 text-lg">{error || 'Project not found.'}</p>
        <button onClick={() => navigate('/dashboard')} className="mt-4 px-4 py-2 rounded-lg text-white text-sm" style={{ backgroundColor: '#0f172a' }}>
          Back to Dashboard
        </button>
      </div>
    </div>
  )

  const phase = PHASES[(project.phase || 1) - 1]
  const status = STATUS_CONFIG[project.status] || STATUS_CONFIG['On Track']
  const lifecycle = LIFECYCLE_CONFIG[project.lifecycle_status] || LIFECYCLE_CONFIG.pipeline
  const allTasks = project.sopTasks || []
  const tasks = allTasks.filter(t => t.phase === project.phase && !t.recurring)
  const doneTasks = tasks.filter(t => t.done).length
  const isArchived = project.lifecycle_status === 'archived'
  const showRecurring = project.phase >= 9
  const recurringTasks = allTasks.filter(t => t.recurring)
  const safetyRecurring = recurringTasks.filter(t => t.recurringCategory === 'safety')
  const billingRecurring = recurringTasks.filter(t => t.recurringCategory === 'billing')
  const canManage = user?.role === 'Project Coordinator' || user?.role === 'Executive'

  return (
    <PageShell user={user} onLogout={onLogout}>
    <div className="min-h-screen" style={{ backgroundColor: '#f1f5f9' }}>

      {/* Header */}
      <header style={{ backgroundColor: '#0f172a' }} className="px-6 py-3 flex items-center gap-3">
        <button onClick={() => navigate('/dashboard')} className="text-blue-300 text-sm hover:text-white transition">
          ← Dashboard
        </button>
        <div className="w-px h-5 bg-white opacity-20" />
        <span className="text-white font-semibold text-sm">{project.number} — {project.name}</span>
      </header>

      <div className="px-6 py-6 max-w-6xl mx-auto">

        {/* Project Header Card */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <span className="text-xs font-mono text-gray-400">{project.number}</span>
                <span className="text-xs px-2 py-0.5 rounded-full text-white font-medium" style={{ backgroundColor: phase.color }}>
                  Phase {project.phase} — {phase.name}
                </span>
                <span className="text-xs font-semibold px-2 py-1 rounded-full" style={{ backgroundColor: lifecycle.bg, color: lifecycle.text }}>
                  {lifecycle.label}
                </span>
                <span className="text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1" style={{ backgroundColor: status.bg, color: status.text }}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: status.dot }} />
                  {status.label}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
              <p className="text-gray-500 mt-1">
                {[project.customer, project.sector, project.union].filter(Boolean).join(' · ') || 'No additional details yet'}
              </p>
            </div>
            <div className="flex gap-3 flex-wrap items-start">
              {[
                ...(project.job_number ? [{ label: 'Job #', value: project.job_number }] : []),
                { label: 'Contract Value', value: project.contractValue ? `$${Number(project.contractValue).toLocaleString()}` : '--' },
                { label: 'Billed',         value: project.billingPercent != null ? `${project.billingPercent}%` : '--' },
                { label: 'Start Date',     value: project.startDate || '--' },
                { label: 'Completion',     value: project.completionDate || '--' },
              ].map(({ label, value }) => (
                <div key={label} className="text-center bg-gray-50 rounded-lg px-4 py-3">
                  <div className="text-sm font-bold text-gray-800">{value}</div>
                  <div className="text-xs text-gray-400">{label}</div>
                </div>
              ))}
              {canManage && !isArchived && (
                <button
                  onClick={handleAdvance}
                  disabled={advancing}
                  className="text-sm font-semibold px-4 py-3 rounded-lg text-white"
                  style={{ backgroundColor: advancing ? '#94a3b8' : phase.color }}
                >
                  {advancing ? 'Advancing…' : project.phase >= 11 ? 'Complete & Archive' : 'Advance Phase →'}
                </button>
              )}
            </div>
          </div>

          {advanceMsg && (
            <div className="mt-4 text-sm rounded-lg px-4 py-3" style={{ backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}>
              {advanceMsg}
            </div>
          )}

          {/* Phase Progress Bar */}
          <div className="mt-5">
            <div className="flex gap-1">
              {PHASES.map(p => (
                <div key={p.num} className="flex-1">
                  <div className="h-2 rounded-full mb-1" style={{
                    backgroundColor: p.num <= project.phase ? phase.color : '#e5e7eb',
                    opacity: p.num === project.phase ? 1 : p.num < project.phase ? 0.5 : 0.2
                  }} />
                  <div className="text-center" style={{
                    fontSize: '9px',
                    color: p.num === project.phase ? phase.color : '#9ca3af',
                    fontWeight: p.num === project.phase ? 700 : 400
                  }}>Ph {p.num}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* SOP Checklist */}
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-bold text-gray-900 text-lg">Phase {project.phase} SOP Checklist</h2>
                  <p className="text-sm text-gray-500">{phase.name}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold" style={{ color: phase.color }}>{doneTasks}/{tasks.length}</div>
                  <div className="text-xs text-gray-400">steps complete</div>
                </div>
              </div>

              <div className="w-full bg-gray-100 rounded-full h-2 mb-5">
                <div className="h-2 rounded-full transition-all" style={{
                  width: `${tasks.length > 0 ? (doneTasks / tasks.length) * 100 : 0}%`,
                  backgroundColor: phase.color
                }} />
              </div>

              <div className="space-y-3">
                {tasks.length === 0 && (
                  <p className="text-sm text-gray-400 italic">No SOP tasks defined for this phase.</p>
                )}
                {tasks.map(task => (
                  <TaskRow key={task.id} task={task} disabled={isArchived} onToggle={handleToggle} />
                ))}
              </div>
            </div>

            {/* Recurring — Safety */}
            {showRecurring && safetyRecurring.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="font-bold text-gray-900 text-lg mb-1">Recurring — Safety</h2>
                <p className="text-sm text-gray-500 mb-4">Ongoing workstream during Job Execution — not required for phase advancement</p>
                <div className="space-y-3">
                  {safetyRecurring.map(task => (
                    <TaskRow key={task.id} task={task} disabled={isArchived} onToggle={handleToggle} />
                  ))}
                </div>
              </div>
            )}

            {/* Recurring — Billing */}
            {showRecurring && billingRecurring.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="font-bold text-gray-900 text-lg mb-1">Recurring — Billing</h2>
                <p className="text-sm text-gray-500 mb-4">Ongoing workstream during Job Execution — not required for phase advancement</p>
                <div className="space-y-3">
                  {billingRecurring.map(task => (
                    <TaskRow key={task.id} task={task} disabled={isArchived} onToggle={handleToggle} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Panel */}
          <div className="space-y-4">

            {/* Project Team */}
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="font-bold text-gray-900 mb-3">Project Team</h3>
              {[
                { role: 'Project Manager', name: project.pm       || '--' },
                { role: 'Union Local',     name: project.union    || '--' },
                { role: 'Sector',          name: project.sector   || '--' },
                { role: 'Customer / GC',   name: project.customer || '--' },
              ].map(({ role, name }) => (
                <div key={role} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                  <span className="text-xs text-gray-500">{role}</span>
                  <span className="text-xs font-semibold text-gray-800">{name}</span>
                </div>
              ))}
            </div>

            {/* Open Items */}
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="font-bold text-gray-900 mb-3">Open Items</h3>
              {[
                { label: 'Action Items',       value: project.openItems   || 0, color: '#f97316' },
                { label: 'Open RFIs',          value: project.openRFIs    || 0, color: '#3b82f6' },
                { label: 'Open Change Orders', value: project.openCOs     || 0, color: '#8b5cf6' },
                { label: 'Days in Phase',      value: project.daysInPhase || 0, color: '#64748b' },
              ].map(({ label, value, color }) => (
                <div key={label} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                  <span className="text-xs text-gray-500">{label}</span>
                  <span className="text-sm font-bold" style={{ color }}>{value}</span>
                </div>
              ))}
            </div>

            {/* Timeline */}
            {timeline.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-5">
                <h3 className="font-bold text-gray-900 mb-3">Timeline</h3>
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {timeline.map(entry => (
                    <div key={entry._id} className="border-l-2 pl-3" style={{ borderColor: '#e5e7eb' }}>
                      <p className="text-xs text-gray-700">{entry.text}</p>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        {new Date(entry.at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="font-bold text-gray-900 mb-3">Quick Actions</h3>
              <div className="space-y-2">
                {[
                  { label: '+ Create Action Item', color: '#0f172a' },
                  { label: '↗ Open OneDrive Folder', color: '#0369a1' },
                  { label: '↗ Open in Procore', color: '#ea580c' },
                ].map(({ label, color }) => (
                  <button key={label} className="w-full text-left text-xs font-medium px-3 py-2 rounded-lg border transition hover:opacity-80"
                    style={{ borderColor: color, color }}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
    </PageShell>
  )
}
