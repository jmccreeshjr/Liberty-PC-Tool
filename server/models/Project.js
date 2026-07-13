const mongoose = require('mongoose')

const projectSchema = new mongoose.Schema({
  name: String,
  number: String,
  phase: { type: Number, min: 1, max: 11 },
  // Phases 1-4 are pipeline pursuit; 'job' starts at phase 5 (award); 'lost' is a
  // terminal state for not-awarded pursuits (not a phase); 'archived' is set once
  // phase 11 (Lessons Learned) is completed.
  lifecycle_status: { type: String, enum: ['pipeline', 'job', 'lost', 'archived'], default: 'pipeline' },
  status: { type: String, enum: ['On Track', 'At Risk', 'Overdue'] },
  contractValue: Number,
  billingPercent: Number,
  sopComplete: Number,
  openItems: Number,
  // Project details
  customer: String,
  pm: String,
  sector: String,
  union: String,
  startDate: String,
  completionDate: String,
  openRFIs: { type: Number, default: 0 },
  openCOs: { type: Number, default: 0 },
  daysInPhase: { type: Number, default: 0 },
  // Estimating Calendar linkage (Stage C events consumer) — the calendar owns
  // job_number; this app displays it but never edits it directly.
  estimating_project_id: { type: Number, index: true, sparse: true },
  estimating_job_id:     { type: Number, index: true, sparse: true },
  job_number:            { type: String, default: null },
  // Labor-burn rollup from the Manpower Board's manpower.hours_week events
  // (BOARD_TO_PC_EVENTS_PLAN.md Part B). Storage only for now — no dashboard/
  // metrics UI yet; that's deferred to a usability review.
  labor: {
    est_hours:     { type: Number, default: null },
    burned_hours:  { type: Number, default: null },
    as_of:         { type: Date, default: null },
  },
  team: [{
    name: String,
    role: String
  }],
  sopTasks: [{
    phase: Number,
    id: String,
    role: String,
    task: String,
    required: Boolean,
    done: Boolean,
    completedBy: String,
    completedAt: Date,
    // Recurring workstream tasks (phase 9 — Safety/Billing during Job Execution).
    // Excluded from phase-gate required-task checks; rendered in their own sections.
    recurring: { type: String, enum: ['daily', 'weekly', 'monthly', null], default: null },
    recurringCategory: { type: String, enum: ['safety', 'billing', null], default: null },
    // Event type whose consumption auto-checks this task (e.g. 'crew.assigned').
    auto_evidence: { type: String, default: null },
  }]
}, { timestamps: true })

module.exports = mongoose.model('Project', projectSchema)