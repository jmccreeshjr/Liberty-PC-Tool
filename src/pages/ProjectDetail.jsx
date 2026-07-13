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

// A card shell used throughout the page — consistent border + shadow so cards
// read clearly against the light app background (shadow-sm alone was too subtle).
function Card({ className = '', children }) {
  return (
    <div className={`bg-white rounded-xl border border-gray-200 shadow-sm ${className}`}>
      {children}
    </div>
  )
}

function TaskRow({ task, disabled, onToggle }) {
  const roleStyle = roleColor(task.role)
  return (
    <div className="flex items-start gap-3 p-3.5 rounded-lg border" style={{
      backgroundColor: task.done ? '#f0fdf4' : '#ffffff',
      borderColor: task.done ? '#bbf7d0' : '#e5e7eb'
    }}>
      <button
        onClick={() => !disabled && onToggle(task, !task.done)}
        disabled={disabled}
        className="mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0"
        style={{ backgroundColor: task.done ? '#16a34a' : '#e5e7eb', cursor: disabled ? 'default' : 'pointer', border: 'none' }}
      >
        {task.done && <span className="text-white text-xs font-bold">✓</span>}
      </button>
      <div className="flex-1 min-w-0">
        <p className="text-sm leading-snug" style={{
          textDecoration: task.done ? 'line-through' : 'none',
          color: task.done ? '#9ca3af' : '#1f2937'
        }}>{task.task}{!task.required && <span style={{ color: '#9ca3af', fontSize: 11 }}> (optional)</span>}</p>
        {task.done && task.completedBy && (
          <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 3 }}>Completed by {task.completedBy}</p>
        )}
      </div>
      <span className="text-xs font-medium px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap"
        style={{ backgroundColor: roleStyle.bg, color: roleStyle.text }}>
        {roleLabel(task.role)}
      </span>
    </div>
  )
}

function ChecklistCard({ title, subtitle, tasks, disabled, onToggle, doneCount, showProgress, accentColor }) {
  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-4 mb-1">
        <div>
          <h2 className="font-bold text-gray-900 text-lg">{title}</h2>
          {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
        {showProgress && (
          <div className="text-right shrink-0">
            <div className="text-2xl font-bold leading-none" style={{ color: accentColor }}>{doneCount}/{tasks.length}</div>
            <div className="text-xs text-gray-400 mt-1">steps complete</div>
          </div>
        )}
      </div>

      {showProgress && (
        <div className="w-full bg-gray-100 rounded-full h-2 my-4">
          <div className="h-2 rounded-full transition-all" style={{
            width: `${tasks.length > 0 ? (doneCount / tasks.length) * 100 : 0}%`,
            backgroundColor: accentColor
          }} />
        </div>
      )}

      <div className={`space-y-2.5 ${showProgress ? '' : 'mt-4'}`}>
        {tasks.length === 0 && (
          <p className="text-sm text-gray-400 italic">No tasks in this section.</p>
        )}
        {tasks.map(task => (
          <TaskRow key={task.id} task={task} disabled={disabled} onToggle={onToggle} />
        ))}
      </div>
    </Card>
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

  const stats = [
    ...(project.job_number ? [{ label: 'Job #', value: project.job_number }] : []),
    { label: 'Contract Value', value: project.contractValue ? `$${Number(project.contractValue).toLocaleString()}` : '--' },
    { label: 'Billed',         value: project.billingPercent != null ? `${project.billingPercent}%` : '--' },
    { label: 'Start Date',     value: project.startDate || '--' },
    { label: 'Completion',     value: project.completionDate || '--' },
  ]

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

      <div className="px-6 py-6 max-w-6xl mx-auto space-y-5">

        {/* Project Header Card */}
        <Card className="p-6">
          {/* Badges */}
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className="text-xs font-mono text-gray-400">{project.number}</span>
            <span className="text-xs px-2.5 py-1 rounded-full text-white font-medium" style={{ backgroundColor: phase.color }}>
              Phase {project.phase} — {phase.name}
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: lifecycle.bg, color: lifecycle.text }}>
              {lifecycle.label}
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5" style={{ backgroundColor: status.bg, color: status.text }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: status.dot }} />
              {status.label}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
          <p className="text-gray-500 mt-1 text-sm">
            {[project.customer, project.sector, project.union].filter(Boolean).join(' · ') || 'No additional details yet'}
          </p>

          {/* Stats + advance action — its own row, clearly separated from the title */}
          <div className="mt-5 pt-5 border-t border-gray-100 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-6">
              {stats.map(({ label, value }) => (
                <div key={label}>
                  <div className="text-sm font-bold text-gray-800">{value}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{label}</div>
                </div>
              ))}
            </div>
            {canManage && !isArchived && (
              <button
                onClick={handleAdvance}
                disabled={advancing}
                className="text-sm font-semibold px-5 py-2.5 rounded-lg text-white shrink-0 transition hover:opacity-90"
                style={{ backgroundColor: advancing ? '#94a3b8' : phase.color }}
              >
                {advancing ? 'Advancing…' : project.phase >= 11 ? 'Complete & Archive' : 'Advance Phase →'}
              </button>
            )}
          </div>

          {advanceMsg && (
            <div className="mt-4 text-sm rounded-lg px-4 py-3" style={{ backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}>
              {advanceMsg}
            </div>
          )}

          {/* Phase Progress Bar */}
          <div className="mt-5 pt-5 border-t border-gray-100">
            <div className="flex gap-1">
              {PHASES.map(p => (
                <div key={p.num} className="flex-1">
                  <div className="h-2 rounded-full mb-1.5" style={{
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
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* SOP Checklist */}
          <div className="lg:col-span-2 space-y-5">
            <ChecklistCard
              title={`Phase ${project.phase} SOP Checklist`}
              subtitle={phase.name}
              tasks={tasks}
              doneCount={doneTasks}
              showProgress
              accentColor={phase.color}
              disabled={isArchived}
              onToggle={handleToggle}
            />

            {showRecurring && safetyRecurring.length > 0 && (
              <ChecklistCard
                title="Recurring — Safety"
                subtitle="Ongoing workstream during Job Execution — not required for phase advancement"
                tasks={safetyRecurring}
                disabled={isArchived}
                onToggle={handleToggle}
              />
            )}

            {showRecurring && billingRecurring.length > 0 && (
              <ChecklistCard
                title="Recurring — Billing"
                subtitle="Ongoing workstream during Job Execution — not required for phase advancement"
                tasks={billingRecurring}
                disabled={isArchived}
                onToggle={handleToggle}
              />
            )}
          </div>

          {/* Right Panel */}
          <div className="space-y-5">

            {/* Project Team */}
            <Card className="p-5">
              <h3 className="font-bold text-gray-900 mb-1">Project Team</h3>
              <div className="divide-y divide-gray-100">
                {[
                  { role: 'Project Manager', name: project.pm       || '--' },
                  { role: 'Union Local',     name: project.union    || '--' },
                  { role: 'Sector',          name: project.sector   || '--' },
                  { role: 'Customer / GC',   name: project.customer || '--' },
                ].map(({ role, name }) => (
                  <div key={role} className="flex justify-between items-center py-2.5">
                    <span className="text-xs text-gray-500">{role}</span>
                    <span className="text-xs font-semibold text-gray-800">{name}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Open Items */}
            <Card className="p-5">
              <h3 className="font-bold text-gray-900 mb-1">Open Items</h3>
              <div className="divide-y divide-gray-100">
                {[
                  { label: 'Action Items',       value: project.openItems   || 0, color: '#f97316' },
                  { label: 'Open RFIs',          value: project.openRFIs    || 0, color: '#3b82f6' },
                  { label: 'Open Change Orders', value: project.openCOs     || 0, color: '#8b5cf6' },
                  { label: 'Days in Phase',      value: project.daysInPhase || 0, color: '#64748b' },
                ].map(({ label, value, color }) => (
                  <div key={label} className="flex justify-between items-center py-2.5">
                    <span className="text-xs text-gray-500">{label}</span>
                    <span className="text-sm font-bold" style={{ color }}>{value}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Timeline */}
            {timeline.length > 0 && (
              <Card className="p-5">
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
              </Card>
            )}

            {/* Quick Actions */}
            <Card className="p-5">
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
            </Card>

          </div>
        </div>
      </div>
    </div>
    </PageShell>
  )
}
