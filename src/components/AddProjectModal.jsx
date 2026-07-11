import { useState } from 'react'
import { createProject } from '../api'

const PHASES = [
  { num: 1,  label: 'Phase 1 — Business Development & Lead Generation' },
  { num: 2,  label: 'Phase 2 — Bid Preparation' },
  { num: 3,  label: 'Phase 3 — Estimate Takeoff & Submission' },
  { num: 4,  label: 'Phase 4 — Sales Follow-Up' },
  { num: 5,  label: 'Phase 5 — Job Awarded' },
  { num: 6,  label: 'Phase 6 — Estimating Turnover & Ops Budget' },
  { num: 7,  label: 'Phase 7 — Preconstruction Planning' },
  { num: 8,  label: 'Phase 8 — Mobilization' },
  { num: 9,  label: 'Phase 9 — Job Execution' },
  { num: 10, label: 'Phase 10 — Job Closeout' },
  { num: 11, label: 'Phase 11 — Lessons Learned' },
]

const SECTORS = [
  'Healthcare', 'Education', 'Commercial', 'Government',
  'Industrial', 'Data Center', 'Residential', 'Other',
]

export default function AddProjectModal({ onClose, onAdd }) {
  const [form, setForm] = useState({
    name: '',
    number: '',
    phase: 1,
    status: 'On Track',
    contractValue: '',
    customer: '',
    pm: '',
    sector: '',
    union: '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function handleChange(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.number.trim()) {
      setError('Project Name and Number are required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const newProject = await createProject({
        ...form,
        phase: Number(form.phase),
        contractValue: form.contractValue ? Number(form.contractValue) : 0,
        billingPercent: 0,
        sopComplete: 0,
        openItems: 0,
        openRFIs: 0,
        openCOs: 0,
        daysInPhase: 0,
      })
      onAdd(newProject)
      onClose()
    } catch (err) {
      setError('Failed to save. Check your connection and try again.')
      setSaving(false)
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.6)' }}>
      <div style={{ backgroundColor: '#1a2744', border: '1px solid #2a3a6a', borderRadius: '12px', boxShadow: '0 25px 50px rgba(0,0,0,0.5)', width: '100%', maxWidth: '560px', margin: '0 16px' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', borderBottom: '1px solid #2a3a6a' }}>
          <h2 style={{ color: 'white', fontSize: '17px', fontWeight: 600, margin: 0 }}>New Project</h2>
          <button onClick={onClose} style={{ color: '#9ca3af', background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', lineHeight: 1 }}>×</button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {error && (
            <div style={{ backgroundColor: 'rgba(153,27,27,0.4)', border: '1px solid #ef4444', color: '#fca5a5', borderRadius: '8px', padding: '8px 14px', fontSize: '13px' }}>
              {error}
            </div>
          )}

          {/* Row: Name */}
          <div>
            <label style={labelStyle}>Project Name *</label>
            <input name="name" value={form.name} onChange={handleChange}
              placeholder="e.g. Penn Medicine Cardiac Wing"
              style={inputStyle} />
          </div>

          {/* Row: Number */}
          <div>
            <label style={labelStyle}>Project Number *</label>
            <input name="number" value={form.number} onChange={handleChange}
              placeholder="e.g. 26-0042"
              style={inputStyle} />
          </div>

          {/* Row: Phase + Status */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>Current Phase</label>
              <select name="phase" value={form.phase} onChange={handleChange} style={inputStyle}>
                {PHASES.map(p => <option key={p.num} value={p.num}>{p.label}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Status</label>
              <select name="status" value={form.status} onChange={handleChange} style={inputStyle}>
                <option value="On Track">On Track</option>
                <option value="At Risk">At Risk</option>
                <option value="Overdue">Overdue</option>
              </select>
            </div>
          </div>

          {/* Row: Contract Value */}
          <div>
            <label style={labelStyle}>Contract Value ($)</label>
            <input name="contractValue" type="number" value={form.contractValue} onChange={handleChange}
              placeholder="e.g. 1250000"
              style={inputStyle} />
          </div>

          {/* Row: Customer + Sector */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>Customer / GC</label>
              <input name="customer" value={form.customer} onChange={handleChange}
                placeholder="e.g. Turner Construction"
                style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Sector</label>
              <select name="sector" value={form.sector} onChange={handleChange} style={inputStyle}>
                <option value="">— Select —</option>
                {SECTORS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* Row: PM + Union */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>Project Manager</label>
              <input name="pm" value={form.pm} onChange={handleChange}
                placeholder="e.g. Jim O'Driscoll"
                style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Union Local</label>
              <input name="union" value={form.union} onChange={handleChange}
                placeholder="e.g. Local 98"
                style={inputStyle} />
            </div>
          </div>

          {/* Footer */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '6px' }}>
            <button type="button" onClick={onClose} style={cancelBtnStyle}>Cancel</button>
            <button type="submit" disabled={saving} style={{ ...submitBtnStyle, opacity: saving ? 0.6 : 1 }}>
              {saving ? 'Saving…' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const labelStyle = {
  display: 'block', color: '#9ca3af', fontSize: '11px',
  fontWeight: 500, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em'
}

const inputStyle = {
  width: '100%', backgroundColor: '#0f1b35', border: '1px solid #2a3a6a',
  color: 'white', borderRadius: '8px', padding: '8px 12px', fontSize: '13px',
  outline: 'none', boxSizing: 'border-box'
}

const cancelBtnStyle = {
  padding: '8px 20px', borderRadius: '8px', fontSize: '13px', cursor: 'pointer',
  color: '#d1d5db', background: 'none', border: '1px solid #2a3a6a'
}

const submitBtnStyle = {
  padding: '8px 24px', borderRadius: '8px', fontSize: '13px', fontWeight: 600,
  cursor: 'pointer', color: 'white', backgroundColor: '#2563eb', border: 'none'
}
