import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getProjects } from '../api'
import AddProjectModal from '../components/AddProjectModal'
import PageShell from '../components/PageShell'

const PHASE_COLORS = {
  1: '#64748b', 2: '#3b82f6', 3: '#6366f1', 4: '#8b5cf6',
  5: '#10b981', 6: '#14b8a6', 7: '#f97316', 8: '#eab308',
  9: '#22c55e', 10: '#f59e0b', 11: '#6b7280',
}

const LIFECYCLE_COLORS = {
  pipeline: '#3730a3', job: '#1d4ed8', lost: '#dc2626', archived: '#475569',
}

const STATUS_COLORS = {
  'On Track': '#10b981',
  'At Risk': '#f59e0b',
  'Overdue': '#ef4444'
}

export default function Dashboard({ user, onLogout }) {
  const navigate = useNavigate()
  const [filter, setFilter] = useState('Job')
  const [search, setSearch] = useState('')
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)

  useEffect(() => {
    getProjects()
      .then(data => {
        setProjects(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  // Dashboard defaults to live jobs (lifecycle_status: 'job'). Pipeline pursuits
  // (phases 1-4), lost bids, and archived jobs are only shown behind their own filter.
  const filters = ['Job', 'Pipeline', 'Lost', 'Archived', 'On Track', 'At Risk', 'Overdue']

  const filtered = projects.filter(p => {
    const matchSearch = p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.number?.toLowerCase().includes(search.toLowerCase())
    if (filter === 'Job')      return matchSearch && p.lifecycle_status === 'job'
    if (filter === 'Pipeline') return matchSearch && p.lifecycle_status === 'pipeline'
    if (filter === 'Lost')     return matchSearch && p.lifecycle_status === 'lost'
    if (filter === 'Archived') return matchSearch && p.lifecycle_status === 'archived'
    if (filter === 'On Track' || filter === 'At Risk' || filter === 'Overdue')
      return matchSearch && p.status === filter
    return matchSearch
  })

  return (
    <PageShell user={user} onLogout={onLogout}>
    <div style={{ minHeight: '100vh', backgroundColor: '#f1f5f9' }}>
      {/* Header */}
      <div style={{ backgroundColor: '#0f172a', padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ color: 'white', fontSize: '20px', fontWeight: 'bold', margin: 0 }}>PC Lifecycle Board</h1>
          <p style={{ color: '#94a3b8', fontSize: '12px', margin: 0 }}>Liberty Integrated Solutions</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ color: '#94a3b8', fontSize: '13px' }}>{user?.name}</span>
          <button onClick={() => setShowAddModal(true)} style={{ backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', padding: '6px 16px', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}>+ New Project</button>
        </div>
      </div>

      {/* Live Bar */}
      <div style={{ backgroundColor: '#1e3a5f', padding: '8px 24px', display: 'flex', gap: '32px' }}>
        <span style={{ color: '#94a3b8', fontSize: '13px' }}>Total Projects: <strong style={{ color: 'white' }}>{projects.length}</strong></span>
        <span style={{ color: '#94a3b8', fontSize: '13px' }}>On Track: <strong style={{ color: '#10b981' }}>{projects.filter(p => p.status === 'On Track').length}</strong></span>
        <span style={{ color: '#94a3b8', fontSize: '13px' }}>At Risk: <strong style={{ color: '#f59e0b' }}>{projects.filter(p => p.status === 'At Risk').length}</strong></span>
        <span style={{ color: '#94a3b8', fontSize: '13px' }}>Overdue: <strong style={{ color: '#ef4444' }}>{projects.filter(p => p.status === 'Overdue').length}</strong></span>
      </div>

      {/* Main Content */}
      <div style={{ padding: '24px' }}>
        {/* Search & Filters */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <input
            placeholder="Search projects..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', width: '250px' }}
          />
          {filters.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              style={{ padding: '8px 14px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '13px',
                backgroundColor: filter === f ? '#0f172a' : 'white',
                color: filter === f ? 'white' : '#374151' }}>
              {f}
            </button>
          ))}
        </div>

        {/* Project Cards */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: '#6b7280' }}>Loading projects...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', color: '#6b7280' }}>
            {projects.length === 0 ? 'No projects yet. Projects you add will appear here.' : 'No projects match your search.'}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
            {filtered.map(project => (
              <div key={project._id} onClick={() => navigate(`/project/${project._id}`)}
                style={{ backgroundColor: 'white', borderRadius: '10px', padding: '20px', cursor: 'pointer',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.08)', borderLeft: `4px solid ${PHASE_COLORS[project.phase] || '#64748b'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', color: '#6b7280' }}>{project.number}</span>
                  <span style={{ fontSize: '12px', fontWeight: 'bold', color: STATUS_COLORS[project.status] }}>{project.status}</span>
                </div>
                <h3 style={{ margin: '0 0 12px', fontSize: '16px', color: '#0f172a' }}>{project.name}</h3>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                  <span style={{ backgroundColor: PHASE_COLORS[project.phase], color: 'white', borderRadius: '4px', padding: '2px 8px', fontSize: '12px' }}>Phase {project.phase}</span>
                  <span style={{ backgroundColor: LIFECYCLE_COLORS[project.lifecycle_status] || LIFECYCLE_COLORS.pipeline, color: 'white', borderRadius: '4px', padding: '2px 8px', fontSize: '12px', textTransform: 'capitalize' }}>{project.lifecycle_status || 'pipeline'}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '13px', color: '#374151' }}>
                  <div>Contract: <strong>${(project.contractValue || 0).toLocaleString()}</strong></div>
                  <div>Billed: <strong>{project.billingPercent || 0}%</strong></div>
                  <div>SOP: <strong>{project.sopComplete || 0}%</strong></div>
                  <div>Open Items: <strong>{project.openItems || 0}</strong></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {showAddModal && (
        <AddProjectModal
          onClose={() => setShowAddModal(false)}
          onAdd={(newProject) => setProjects(prev => [newProject, ...prev])}
        />
      )}
    </div>
    </PageShell>
  )
}