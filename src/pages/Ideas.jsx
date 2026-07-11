// src/pages/Ideas.jsx
// Ideas & Feedback page — all users can submit; PC/Executive can review and manage submissions.

import { useState, useEffect } from 'react'
import { submitFeedback, getFeedback, updateFeedback, deleteFeedback } from '../api'
import PageShell from '../components/PageShell'

const CATEGORIES = ['Feature Idea', 'Bug Report', 'Improvement', 'Question', 'Other']
const PRIORITIES = ['Nice to Have', 'Important', 'Critical']
const STATUSES   = ['New', 'Reviewed', 'Planned', 'Done', 'Declined']

const CAT_ICONS = {
  'Feature Idea': '💡',
  'Bug Report':   '🐛',
  'Improvement':  '⚡',
  'Question':     '❓',
  'Other':        '📌',
}

const STATUS_STYLE = {
  'New':      { bg: '#dbeafe', text: '#1d4ed8' },
  'Reviewed': { bg: '#fef9c3', text: '#ca8a04' },
  'Planned':  { bg: '#ede9fe', text: '#7c3aed' },
  'Done':     { bg: '#dcfce7', text: '#16a34a' },
  'Declined': { bg: '#fee2e2', text: '#dc2626' },
}

const PRIORITY_STYLE = {
  'Nice to Have': { bg: '#f1f5f9', text: '#64748b' },
  'Important':    { bg: '#fef9c3', text: '#ca8a04' },
  'Critical':     { bg: '#fee2e2', text: '#dc2626' },
}

// Matches the server's feedback admin gate (directory role 'admin', which
// maps to 'Executive' — see src/utils/directoryRole.js).
const ADMIN_ROLES = ['Executive']

const BLANK_FORM = { title: '', category: 'Feature Idea', description: '', priority: 'Nice to Have' }

export default function Ideas({ user, onLogout }) {
  const isAdmin = ADMIN_ROLES.includes(user?.role)

  // Submission state
  const [form,       setForm]       = useState({ ...BLANK_FORM })
  const [saving,     setSaving]     = useState(false)
  const [submitted,  setSubmitted]  = useState(false)

  // Admin view state
  const [activeTab,    setActiveTab]    = useState('submit') // 'submit' | 'review'
  const [items,        setItems]        = useState([])
  const [loadingItems, setLoadingItems] = useState(false)
  const [statusFilter, setStatusFilter] = useState('All')
  const [updatingId,   setUpdatingId]   = useState(null)
  const [deletingId,   setDeletingId]   = useState(null)
  const [expandedId,   setExpandedId]   = useState(null)
  const [noteEdit,     setNoteEdit]     = useState({}) // id → draft note text

  const loadItems = () => {
    setLoadingItems(true)
    getFeedback()
      .then(data => setItems(Array.isArray(data) ? data : []))
      .catch(() => setItems([]))
      .finally(() => setLoadingItems(false))
  }

  useEffect(() => {
    if (activeTab === 'review' && isAdmin) loadItems()
  }, [activeTab])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.description.trim()) return
    setSaving(true)
    try {
      await submitFeedback({
        ...form,
        submittedBy:     user.name,
        submittedByRole: user.role,
      })
      setSubmitted(true)
      setForm({ ...BLANK_FORM })
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleStatusChange = async (item, status) => {
    setUpdatingId(item._id)
    try {
      const updated = await updateFeedback(item._id, { status })
      setItems(prev => prev.map(i => i._id === item._id ? updated : i))
    } catch (err) { console.error(err) }
    finally { setUpdatingId(null) }
  }

  const handleNoteSave = async (item) => {
    setUpdatingId(item._id)
    try {
      const updated = await updateFeedback(item._id, { adminNote: noteEdit[item._id] ?? item.adminNote })
      setItems(prev => prev.map(i => i._id === item._id ? updated : i))
      setNoteEdit(prev => { const n = { ...prev }; delete n[item._id]; return n })
    } catch (err) { console.error(err) }
    finally { setUpdatingId(null) }
  }

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return
    setDeletingId(item._id)
    try {
      await deleteFeedback(item._id)
      setItems(prev => prev.filter(i => i._id !== item._id))
    } catch (err) { console.error(err) }
    finally { setDeletingId(null) }
  }

  const displayItems = statusFilter === 'All' ? items : items.filter(i => i.status === statusFilter)
  const newCount = items.filter(i => i.status === 'New').length

  return (
    <PageShell user={user} onLogout={onLogout}>
      <div style={{ minHeight: '100vh', backgroundColor: '#f0f2f5' }}>

        {/* Header */}
        <header style={{ backgroundColor: '#1a2b4a', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ color: 'white', fontWeight: 700, fontSize: 16 }}>💡 Ideas &amp; Feedback</span>
          {isAdmin && newCount > 0 && (
            <span style={{ backgroundColor: '#ef4444', color: 'white', fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 999 }}>
              {newCount} new
            </span>
          )}
        </header>

        {/* Tab bar (admin only) */}
        {isAdmin && (
          <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb', display: 'flex', padding: '0 24px' }}>
            {[
              { key: 'submit', label: '✏️ Submit an Idea' },
              { key: 'review', label: `📋 Review Submissions${newCount > 0 ? ` (${newCount} new)` : ''}` },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  padding: '12px 16px', fontSize: 13, fontWeight: 600,
                  border: 'none', background: 'none', cursor: 'pointer',
                  borderBottom: activeTab === tab.key ? '2px solid #1a2b4a' : '2px solid transparent',
                  color: activeTab === tab.key ? '#1a2b4a' : '#6b7280',
                  marginBottom: -1,
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        <div style={{ maxWidth: 760, margin: '0 auto', padding: '32px 24px' }}>

          {/* ── Submit Tab ── */}
          {activeTab === 'submit' && (
            <>
              {/* Intro card */}
              <div style={{ backgroundColor: 'white', borderRadius: 12, padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: 24 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                  <span style={{ fontSize: 36 }}>💡</span>
                  <div>
                    <h2 style={{ margin: '0 0 6px', fontSize: 20, fontWeight: 800, color: '#111827' }}>Share Your Ideas</h2>
                    <p style={{ margin: 0, fontSize: 14, color: '#6b7280', lineHeight: 1.6 }}>
                      Have an idea to make the PC Lifecycle Tool better? Found a bug? Want to request a new feature?
                      Every submission goes directly to the development team. We read every one.
                    </p>
                  </div>
                </div>
              </div>

              {submitted ? (
                /* Success state */
                <div style={{ backgroundColor: 'white', borderRadius: 12, padding: '48px 32px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', textAlign: 'center' }}>
                  <div style={{ fontSize: 52, marginBottom: 16 }}>🎉</div>
                  <h3 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 700, color: '#111827' }}>Thanks for the idea!</h3>
                  <p style={{ margin: '0 0 24px', color: '#6b7280', fontSize: 14 }}>Your submission has been saved and the team has been notified.</p>
                  <button
                    onClick={() => setSubmitted(false)}
                    style={{ padding: '10px 24px', borderRadius: 8, border: 'none', backgroundColor: '#1a2b4a', color: 'white', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}
                  >
                    Submit Another
                  </button>
                </div>
              ) : (
                /* Submission form */
                <form onSubmit={handleSubmit} style={{ backgroundColor: 'white', borderRadius: 12, padding: '28px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>

                    {/* Category */}
                    <div>
                      <label style={labelStyle}>Category</label>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {CATEGORIES.map(cat => (
                          <button
                            key={cat} type="button"
                            onClick={() => setForm(f => ({ ...f, category: cat }))}
                            style={{
                              padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                              border: `2px solid ${form.category === cat ? '#1a2b4a' : '#e5e7eb'}`,
                              backgroundColor: form.category === cat ? '#1a2b4a' : 'white',
                              color: form.category === cat ? 'white' : '#6b7280',
                              cursor: 'pointer', transition: 'all 0.15s',
                            }}
                          >
                            {CAT_ICONS[cat]} {cat}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Priority */}
                    <div>
                      <label style={labelStyle}>Priority</label>
                      <div style={{ display: 'flex', gap: 8 }}>
                        {PRIORITIES.map(p => (
                          <button
                            key={p} type="button"
                            onClick={() => setForm(f => ({ ...f, priority: p }))}
                            style={{
                              padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                              border: `2px solid ${form.priority === p ? PRIORITY_STYLE[p].text : '#e5e7eb'}`,
                              backgroundColor: form.priority === p ? PRIORITY_STYLE[p].bg : 'white',
                              color: form.priority === p ? PRIORITY_STYLE[p].text : '#6b7280',
                              cursor: 'pointer', transition: 'all 0.15s',
                            }}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Title */}
                  <div style={{ marginBottom: 16 }}>
                    <label style={labelStyle}>Title <span style={{ color: '#ef4444' }}>*</span></label>
                    <input
                      required
                      value={form.title}
                      onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                      placeholder="Give your idea a short, clear title..."
                      style={inputStyle}
                    />
                  </div>

                  {/* Description */}
                  <div style={{ marginBottom: 24 }}>
                    <label style={labelStyle}>Description <span style={{ color: '#ef4444' }}>*</span></label>
                    <textarea
                      required
                      value={form.description}
                      onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                      placeholder="Describe the idea in detail. What problem does it solve? How would it work? Any examples?"
                      rows={5}
                      style={{ ...inputStyle, resize: 'vertical' }}
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 12, color: '#9ca3af' }}>Submitting as {user.name} · {user.role}</span>
                    <button
                      type="submit"
                      disabled={saving || !form.title.trim() || !form.description.trim()}
                      style={{
                        padding: '10px 28px', borderRadius: 8, border: 'none',
                        backgroundColor: saving ? '#94a3b8' : '#1a2b4a',
                        color: 'white', fontSize: 14, fontWeight: 700, cursor: saving ? 'default' : 'pointer',
                        transition: 'background 0.15s',
                      }}
                    >
                      {saving ? 'Sending...' : '🚀 Submit Idea'}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}

          {/* ── Review Tab (admin only) ── */}
          {activeTab === 'review' && isAdmin && (
            <>
              {/* Status filter */}
              <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
                {['All', ...STATUSES].map(s => (
                  <button
                    key={s}
                    onClick={() => setStatusFilter(s)}
                    style={{
                      padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer',
                      backgroundColor: statusFilter === s ? '#1a2b4a' : 'white',
                      color: statusFilter === s ? 'white' : '#6b7280',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                    }}
                  >
                    {s}{s !== 'All' && ` (${items.filter(i => i.status === s).length})`}
                  </button>
                ))}
                <button onClick={loadItems} style={{ marginLeft: 'auto', padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600, border: '1px solid #e5e7eb', cursor: 'pointer', backgroundColor: 'white', color: '#374151' }}>
                  ↻ Refresh
                </button>
              </div>

              {loadingItems ? (
                <div style={{ textAlign: 'center', padding: '60px 0', color: '#6b7280', fontSize: 14 }}>Loading...</div>
              ) : displayItems.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0', color: '#9ca3af' }}>
                  <div style={{ fontSize: 36, marginBottom: 10 }}>📭</div>
                  <p style={{ fontSize: 14, margin: 0 }}>No submissions yet{statusFilter !== 'All' ? ` with status "${statusFilter}"` : ''}.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {displayItems.map(item => {
                    const statusCfg   = STATUS_STYLE[item.status]   || STATUS_STYLE['New']
                    const priorityCfg = PRIORITY_STYLE[item.priority] || PRIORITY_STYLE['Nice to Have']
                    const isExpanded  = expandedId === item._id
                    const isUpdating  = updatingId === item._id
                    const isDeleting  = deletingId === item._id
                    const draftNote   = noteEdit[item._id] ?? item.adminNote ?? ''

                    return (
                      <div key={item._id} style={{
                        backgroundColor: 'white', borderRadius: 10, boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
                        border: item.status === 'New' ? '1px solid #bfdbfe' : '1px solid #e5e7eb',
                        opacity: isDeleting ? 0.4 : 1, transition: 'opacity 0.2s',
                      }}>
                        {/* Item header row */}
                        <div
                          style={{ padding: '14px 18px', cursor: 'pointer', display: 'flex', alignItems: 'flex-start', gap: 12 }}
                          onClick={() => setExpandedId(isExpanded ? null : item._id)}
                        >
                          <span style={{ fontSize: 20, flexShrink: 0, marginTop: 1 }}>{CAT_ICONS[item.category]}</span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                              <span style={{ fontWeight: 700, fontSize: 14, color: '#111827' }}>{item.title}</span>
                              <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, backgroundColor: statusCfg.bg, color: statusCfg.text }}>{item.status}</span>
                              <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 999, backgroundColor: priorityCfg.bg, color: priorityCfg.text }}>{item.priority}</span>
                            </div>
                            <div style={{ fontSize: 12, color: '#6b7280' }}>
                              {item.category} · {item.submittedBy} ({item.submittedByRole}) · {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </div>
                          </div>
                          <span style={{ color: '#9ca3af', fontSize: 12, flexShrink: 0 }}>{isExpanded ? '▲' : '▼'}</span>
                        </div>

                        {/* Expanded detail */}
                        {isExpanded && (
                          <div style={{ borderTop: '1px solid #f1f5f9', padding: '16px 18px' }}>
                            {/* Description */}
                            <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.6, margin: '0 0 16px', whiteSpace: 'pre-wrap' }}>
                              {item.description}
                            </p>

                            {/* Status changer */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                              <span style={{ fontSize: 12, color: '#6b7280', fontWeight: 600 }}>Status:</span>
                              {STATUSES.map(s => (
                                <button
                                  key={s}
                                  disabled={isUpdating}
                                  onClick={() => handleStatusChange(item, s)}
                                  style={{
                                    padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 600, border: 'none', cursor: 'pointer',
                                    backgroundColor: item.status === s ? STATUS_STYLE[s].bg : '#f1f5f9',
                                    color: item.status === s ? STATUS_STYLE[s].text : '#9ca3af',
                                    outline: item.status === s ? `2px solid ${STATUS_STYLE[s].text}` : 'none',
                                  }}
                                >
                                  {s}
                                </button>
                              ))}
                            </div>

                            {/* Admin note */}
                            <div style={{ marginBottom: 12 }}>
                              <label style={{ ...labelStyle, marginBottom: 4 }}>Internal Note</label>
                              <textarea
                                value={draftNote}
                                onChange={e => setNoteEdit(n => ({ ...n, [item._id]: e.target.value }))}
                                placeholder="Add a private note (visible to admins only)..."
                                rows={2}
                                style={{ ...inputStyle, fontSize: 12, resize: 'vertical' }}
                              />
                              {noteEdit[item._id] !== undefined && (
                                <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                                  <button
                                    onClick={() => handleNoteSave(item)}
                                    disabled={isUpdating}
                                    style={{ padding: '5px 14px', borderRadius: 6, border: 'none', backgroundColor: '#1a2b4a', color: 'white', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                                  >
                                    Save Note
                                  </button>
                                  <button
                                    onClick={() => setNoteEdit(n => { const x = { ...n }; delete x[item._id]; return x })}
                                    style={{ padding: '5px 14px', borderRadius: 6, border: '1px solid #e5e7eb', backgroundColor: 'white', fontSize: 12, cursor: 'pointer', color: '#6b7280' }}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              )}
                              {item.adminNote && noteEdit[item._id] === undefined && (
                                <p style={{ fontSize: 12, color: '#6b7280', margin: '6px 0 0', fontStyle: 'italic' }}>{item.adminNote}</p>
                              )}
                            </div>

                            {/* Delete */}
                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                              <button
                                onClick={() => handleDelete(item)}
                                disabled={isDeleting}
                                style={{ padding: '5px 12px', borderRadius: 6, border: '1px solid #fecaca', backgroundColor: '#fff1f2', color: '#dc2626', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                              >
                                🗑 Delete
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </>
          )}

        </div>
      </div>
    </PageShell>
  )
}

const labelStyle = {
  display: 'block', fontSize: 12, fontWeight: 700,
  color: '#374151', marginBottom: 8,
}

const inputStyle = {
  width: '100%', border: '1px solid #d1d5db', borderRadius: 8,
  padding: '9px 12px', fontSize: 13, boxSizing: 'border-box',
  outline: 'none', fontFamily: 'inherit',
}
