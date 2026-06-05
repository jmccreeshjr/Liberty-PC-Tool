import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProject } from '../api'
import PageShell from '../components/PageShell'

const PHASES = [
  { num: 1, name: 'Business Development',  color: '#64748b' },
  { num: 2, name: 'Estimating',             color: '#3b82f6' },
  { num: 3, name: 'Contract & Award',       color: '#8b5cf6' },
  { num: 4, name: 'Preconstruction',        color: '#f97316' },
  { num: 5, name: 'Project Execution',      color: '#10b981' },
  { num: 6, name: 'Safety & QA/QC',         color: '#ef4444' },
  { num: 7, name: 'Financial & Billing',    color: '#22c55e' },
  { num: 8, name: 'Closeout',               color: '#f59e0b' },
  { num: 9, name: 'Post-Project Review',    color: '#6b7280' },
]

const SOP_TASKS = {
  1: [
    { id: 1,  role: 'PC',             task: 'Receive lead and create customer profile in Project HQ',                                         done: false },
    { id: 2,  role: 'PC',             task: 'Create OneDrive project folder with correct naming convention',                                   done: false },
    { id: 3,  role: 'Sales Rep',      task: 'Assign Sales Rep / Account Rep in Project HQ',                                                   done: false },
    { id: 4,  role: 'Sales Rep',      task: 'Log new opportunity on Estimating Calendar with project name, GC, bid date, and scope type',     done: false },
    { id: 5,  role: 'PC',             task: 'Log inquiry into Building Connected project pipeline',                                            done: false },
    { id: 6,  role: 'Lead Estimator', task: 'Review project size, scope, and capacity fit; confirm union jurisdiction and trade agreements',   done: false },
    { id: 7,  role: 'Ops Manager',    task: 'Contact local union hall to assess manpower availability for the bid',                            done: false },
    { id: 8,  role: 'PC',             task: 'Attend pre-bid meeting or job walk if required; document notes and update Project HQ',            done: false },
    { id: 9,  role: 'Lead Estimator', task: 'Complete Bid/No-Bid qualification summary',                                                      done: false },
    { id: 10, role: 'Lead Estimator', task: 'Conduct bid/no-bid review meeting; record decision and notify GC of intent',                     done: false },
    { id: 11, role: 'PC',             task: 'Submit prequalification package if required',                                                    done: false },
  ],
  2: [
    { id: 1,  role: 'PC',             task: 'Download all bid documents and file in 01_Bid_Documents',                                        done: false },
    { id: 2,  role: 'PC',             task: 'Build estimating schedule and add bid date to calendar',                                         done: false },
    { id: 3,  role: 'Estimator',      task: 'Configure Accubid job file with labor rates and union local',                                    done: false },
    { id: 4,  role: 'Estimator',      task: 'Monitor Building Connected for addenda; update plan set and Accubid job file accordingly',        done: false },
    { id: 5,  role: 'Estimator',      task: 'Identify scope gaps or plan conflicts; submit RFIs via Building Connected',                       done: false },
    { id: 6,  role: 'Estimator',      task: 'Complete quantity takeoff by cost code in Accubid',                                              done: false },
    { id: 7,  role: 'Estimator',      task: 'Generate material list from Accubid; flag long-lead and specialty items',                        done: false },
    { id: 8,  role: 'Estimator',      task: 'Issue RFQs to subcontractors via Building Connected',                                            done: false },
    { id: 9,  role: 'Estimator',      task: 'Complete estimate review and apply final markup',                                                 done: false },
    { id: 10, role: 'Lead Estimator', task: 'Conduct internal estimate review meeting; obtain executive sign-off on final number',             done: false },
    { id: 11, role: 'PC',             task: 'Submit proposal and capture email trace in Project HQ',                                          done: false },
    { id: 12, role: 'PC',             task: 'Archive final proposal package and Accubid job file to One Drive (Proposal subfolder)',           done: false },
  ],
  3: [
    { id: 1,  role: 'PC',         task: 'Receive award notification and update all systems',                                                   done: false },
    { id: 2,  role: 'PC',         task: 'Update Building Connected status to "Awarded"; notify estimating team',                               done: false },
    { id: 3,  role: 'PC',         task: 'Update Project HQ status from bid to active job; log contract value, GC, owner, and key dates',      done: false },
    { id: 4,  role: 'PC',         task: 'Assign Project Manager and transfer estimate package',                                                done: false },
    { id: 5,  role: 'PM',         task: 'Complete Job Information Sheet (JIS) and submit to Accounting with all required fields',              done: false },
    { id: 6,  role: 'PM',         task: 'Review contract scope, schedule, and payment terms',                                                 done: false },
    { id: 7,  role: 'PM',         task: 'Activate Procore project; configure project details, directory, roles, and budget structure',         done: false },
    { id: 8,  role: 'PM',         task: 'Draft subcontracts with scope, payment terms, retainage, and union compliance flow-down language',   done: false },
    { id: 9,  role: 'PM',         task: 'Verify sub insurance certificates and execute subcontracts prior to sub mobilization',               done: false },
    { id: 10, role: 'PC',         task: 'Request Certificate of Insurance from EHD',                                                          done: false },
    { id: 11, role: 'Accounting', task: 'Set up job in Foundation once PM written approval received',                                         done: false },
    { id: 12, role: 'PC',         task: 'Execute contract and deliver W9 and COI to customer',                                                done: false },
    { id: 13, role: 'PM',         task: 'Schedule Preconstruction / Estimating Turnover Meeting',                                             done: false },
  ],
  4: [
    // — Preconstruction & Estimating Turnover —
    { id: 1,  role: 'Estimator',      task: 'Organize OneDrive folder and prepare Ops Budget workbook',                                       done: false },
    { id: 2,  role: 'Estimator',      task: 'Complete EIS sheet in JIS Excel workbook with scope of work and cost codes',                     done: false },
    { id: 3,  role: 'PC',             task: 'Schedule and conduct Estimating Turnover Meeting',                                                done: false },
    { id: 4,  role: 'PM',             task: 'Fill in SOV/Budget table in PMIS from Ops Budget hours',                                         done: false },
    { id: 5,  role: 'APM',            task: 'Send completed Tool Takeoff Sheet to Warehouse Manager',                                         done: false },
    { id: 6,  role: 'PM',             task: 'Transfer budget to Foundation by cost code',                                                     done: false },
    { id: 7,  role: 'PM',             task: 'Develop baseline schedule in Procore; align milestones to contract dates',                       done: false },
    { id: 8,  role: 'PM',             task: 'Build submittal log and RFI log in Procore from spec sections and Ops Budget',                   done: false },
    { id: 9,  role: 'PM',             task: 'Issue Notice to Proceed (NTP) to awarded subcontractors; confirm mobilization dates',            done: false },
    { id: 10, role: 'Ops Manager',    task: 'Contact union hall and confirm crew dispatch',                                                    done: false },
    { id: 11, role: 'Ops Manager',    task: 'Verify all worker Remarcable certifications are current before mobilization',                    done: false },
    { id: 12, role: 'Safety',         task: 'Create Safety HQ job file and site safety plan',                                                 done: false },
    { id: 13, role: 'Superintendent', task: 'Conduct site visit; confirm access, staging areas, and temporary utilities',                     done: false },
    { id: 14, role: 'Superintendent', task: 'Develop and upload site logistics plan and emergency plan to Safety HQ and Procore',             done: false },
    // — Purchasing & Material Management (Phase 5 of Master Workflow) —
    { id: 15, role: 'Purchasing',     task: 'Issue purchase orders from Ops Budget Export; flag wire and conduit as Hold for Release',        done: false },
    { id: 16, role: 'Purchasing',     task: 'Send RFQs to preferred vendors through Remarcable; prioritize long-lead and critical path items',done: false },
    { id: 17, role: 'Purchasing',     task: 'Select vendors and create POs in Remarcable by cost code; log commitment values in Foundation', done: false },
    { id: 18, role: 'Purchasing',     task: 'Coordinate initial material deliveries to job site with Foreman and GC schedule',               done: false },
    { id: 19, role: 'Accounting',     task: 'Reconcile vendor invoices against POs in Remarcable; import approved invoices to Foundation',   done: false },
  ],
  5: [
    { id: 1,  role: 'Superintendent', task: 'Verify all crew Remarcable clearances are current before site entry on Day 1',                  done: false },
    { id: 2,  role: 'Foreman',        task: 'Conduct Day 1 site orientation and first toolbox talk',                                         done: false },
    { id: 3,  role: 'Foreman',        task: 'Complete Procore daily log each working day',                                                   done: false },
    { id: 4,  role: 'Foreman',        task: 'Capture site progress photos by work area and upload to Procore',                              done: false },
    { id: 5,  role: 'Foreman',        task: 'Track and record labor hours by worker and cost code; submit to Foundation payroll',            done: false },
    { id: 6,  role: 'PM',             task: 'Review and approve prior day daily log each morning',                                           done: false },
    { id: 7,  role: 'PM',             task: 'Submit RFIs within 24 hours of identifying field questions',                                    done: false },
    { id: 8,  role: 'PM',             task: 'Hold weekly project update meeting and update Procore schedule',                                 done: false },
    { id: 9,  role: 'PM',             task: 'Review actual labor hours vs. Ops Budget hours by cost code weekly; flag overruns',             done: false },
    { id: 10, role: 'PM',             task: 'Document and submit all change orders through Procore',                                         done: false },
    { id: 11, role: 'PM',             task: 'Issue weekly project status report to GC if contractually required',                            done: false },
    { id: 12, role: 'PC',             task: 'Chair monthly Financial Controls Meeting',                                                      done: false },
    { id: 13, role: 'Purchasing',     task: 'Coordinate phased material releases with Foreman as field sequence requires',                   done: false },
  ],
  6: [
    { id: 1, role: 'Foreman',        task: 'Conduct and log daily toolbox talk in Safety HQ and Procore',                                    done: false },
    { id: 2, role: 'Safety',         task: 'Verify all Remarcable worker clearances are current',                                            done: false },
    { id: 3, role: 'Foreman',        task: 'Conduct weekly site safety inspection',                                                          done: false },
    { id: 4, role: 'Safety',         task: 'Document any incidents in Safety HQ within same shift',                                          done: false },
    { id: 5, role: 'Safety Manager', task: 'Conduct incident investigation; document root cause and corrective action in Safety HQ',         done: false },
    { id: 6, role: 'Accounting',     task: 'Submit certified payroll on required schedule if prevailing wage',                               done: false },
    { id: 7, role: 'Accounting',     task: 'File OSHA 300 log entries and workers comp notifications as required by incident type',          done: false },
  ],
  7: [
    { id: 1, role: 'PM',         task: 'Identify projects to bill during weekly PM meeting',                                                  done: false },
    { id: 2, role: 'PM',         task: 'Fill out pencil copy of billing and send to customer for approval',                                   done: false },
    { id: 3, role: 'PM',         task: 'Email Accounting written billing approval once customer approves; do not enter invoice without it',   done: false },
    { id: 4, role: 'Accounting', task: 'Enter invoice in Foundation once PM written approval received',                                       done: false },
    { id: 5, role: 'Accounting', task: 'Prepare conditional lien waivers and attach to invoice submission',                                   done: false },
    { id: 6, role: 'Accounting', task: 'Track retainage withheld by customer; maintain running retainage balance in Foundation',              done: false },
    { id: 7, role: 'Accounting', task: 'Post payment received in Foundation AR; apply to correct invoice and notify PM',                      done: false },
    { id: 8, role: 'PM',         task: 'Collect conditional lien waivers from subs with each payment',                                        done: false },
    { id: 9, role: 'PC',         task: 'Monitor open change orders through full approval cycle',                                              done: false },
  ],
  8: [
    { id: 1,  role: 'PM',         task: 'Receive punch list from GC/Owner; enter all items into Procore with assigned owners and due dates',  done: false },
    { id: 2,  role: 'PM',         task: 'Populate substantial completion date to trigger closeout tasks',                                     done: false },
    { id: 3,  role: 'PC',         task: 'Compile closeout docs: as-builts, O&M manuals, warranties',                                         done: false },
    { id: 4,  role: 'PC',         task: 'Submit closeout package to customer and obtain written acceptance',                                  done: false },
    { id: 5,  role: 'PM',         task: 'Prepare final pencil copy; confirm final contract amount including all approved change orders',      done: false },
    { id: 6,  role: 'Accounting', task: 'Process final invoice in Foundation; release unconditional final lien waiver upon confirmed payment',done: false },
    { id: 7,  role: 'Accounting', task: 'Confirm all sub scope complete; collect unconditional final lien waivers from all subs',            done: false },
    { id: 8,  role: 'Accounting', task: 'Confirm final billing released and retention collected',                                             done: false },
    { id: 9,  role: 'PM',         task: 'Mark Procore project as "Complete / Closed"; formally close job in Foundation',                     done: false },
    { id: 10, role: 'PC',         task: 'Schedule and chair Closeout / Lessons Learned Meeting',                                             done: false },
  ],
  9: [
    { id: 1, role: 'PC',             task: 'Prepare Final Job Report',                                                                        done: false },
    { id: 2, role: 'Accounting',     task: 'Run estimate vs. actual cost comparison in Foundation by cost code; document variances',           done: false },
    { id: 3, role: 'Lead Estimator', task: 'Compare Accubid labor hours vs. actual hours from Foundation; identify productivity variances',   done: false },
    { id: 4, role: 'Lead Estimator', task: 'Update Accubid labor productivity factors and assembly values based on actual project data',      done: false },
    { id: 5, role: 'PC',             task: 'Log lessons learned to firm knowledge base',                                                      done: false },
    { id: 6, role: 'PC',             task: 'Archive project in Foundation, Project HQ, Accubid, and OneDrive',                                done: false },
    { id: 7, role: 'Business Dev',   task: 'Log project outcome in Building Connected with GC assessment, final value, and BD notes',         done: false },
    { id: 8, role: 'Sales Rep',      task: 'Initiate BD follow-up for next opportunity with customer',                                        done: false },
  ],
}

const STATUS_CONFIG = {
  'On Track': { label: 'On Track', bg: '#dcfce7', text: '#16a34a', dot: '#16a34a' },
  'At Risk':  { label: 'At Risk',  bg: '#fef9c3', text: '#ca8a04', dot: '#ca8a04' },
  'Overdue':  { label: 'Overdue',  bg: '#fee2e2', text: '#dc2626', dot: '#dc2626' },
}

const ROLE_COLORS = {
  'PC':             { bg: '#dbeafe', text: '#1d4ed8' },
  'PM':             { bg: '#f3e8ff', text: '#7c3aed' },
  'APM':            { bg: '#ede9fe', text: '#6d28d9' },
  'Estimator':      { bg: '#fef9c3', text: '#ca8a04' },
  'Lead Estimator': { bg: '#fef3c7', text: '#b45309' },
  'Accounting':     { bg: '#dcfce7', text: '#16a34a' },
  'Foreman':        { bg: '#fee2e2', text: '#dc2626' },
  'Superintendent': { bg: '#fecaca', text: '#b91c1c' },
  'Safety':         { bg: '#ffedd5', text: '#ea580c' },
  'Safety Manager': { bg: '#fed7aa', text: '#c2410c' },
  'Purchasing':     { bg: '#e0f2fe', text: '#0369a1' },
  'Ops Manager':    { bg: '#f1f5f9', text: '#475569' },
  'Sales Rep':      { bg: '#fce7f3', text: '#be185d' },
  'Business Dev':   { bg: '#f0fdf4', text: '#15803d' },
  'HR / Ops':       { bg: '#f8fafc', text: '#64748b' },
}

export default function ProjectDetail({ user, onLogout }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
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
  }, [id])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f0f2f5' }}>
      <div className="text-gray-500 text-lg">Loading project...</div>
    </div>
  )

  if (error || !project) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f0f2f5' }}>
      <div className="text-center">
        <p className="text-gray-500 text-lg">{error || 'Project not found.'}</p>
        <button onClick={() => navigate('/dashboard')} className="mt-4 px-4 py-2 rounded-lg text-white text-sm" style={{ backgroundColor: '#1a2b4a' }}>
          Back to Dashboard
        </button>
      </div>
    </div>
  )

  const phase = PHASES[(project.phase || 1) - 1]
  const status = STATUS_CONFIG[project.status] || STATUS_CONFIG['On Track']
  const tasks = SOP_TASKS[project.phase] || []
  const doneTasks = tasks.filter(t => t.done).length

  return (
    <PageShell user={user} onLogout={onLogout}>
    <div className="min-h-screen" style={{ backgroundColor: '#f0f2f5' }}>

      {/* Header */}
      <header style={{ backgroundColor: '#1a2b4a' }} className="px-6 py-3 flex items-center gap-3">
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
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xs font-mono text-gray-400">{project.number}</span>
                <span className="text-xs px-2 py-0.5 rounded-full text-white font-medium" style={{ backgroundColor: phase.color }}>
                  Phase {project.phase} — {phase.name}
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
            <div className="flex gap-3 flex-wrap">
              {[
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
            </div>
          </div>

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
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6">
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
              {tasks.map(task => {
                const roleStyle = ROLE_COLORS[task.role] || { bg: '#f1f5f9', text: '#475569' }
                return (
                  <div key={task.id} className="flex items-start gap-3 p-3 rounded-lg" style={{
                    backgroundColor: task.done ? '#f0fdf4' : '#fafafa',
                    border: `1px solid ${task.done ? '#bbf7d0' : '#e5e7eb'}`
                  }}>
                    <div className="mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                      style={{ backgroundColor: task.done ? '#16a34a' : '#e5e7eb' }}>
                      {task.done && <span className="text-white text-xs font-bold">✓</span>}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm" style={{
                        textDecoration: task.done ? 'line-through' : 'none',
                        color: task.done ? '#9ca3af' : '#1f2937'
                      }}>{task.task}</p>
                    </div>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full shrink-0"
                      style={{ backgroundColor: roleStyle.bg, color: roleStyle.text }}>
                      {task.role}
                    </span>
                  </div>
                )
              })}
            </div>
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

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="font-bold text-gray-900 mb-3">Quick Actions</h3>
              <div className="space-y-2">
                {[
                  { label: '+ Create Action Item', color: '#1a2b4a' },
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
