// server/models/SopTemplate.js
// Stores the master SOP task library in MongoDB.
// Replaces the hardcoded sopTasks.js for Phase 6 — tasks are now DB-driven.
// Edit access: PC and Admin roles only (enforced in routes).

const mongoose = require('mongoose')

const sopTemplateSchema = new mongoose.Schema({
  id:       { type: String, required: true, unique: true },  // e.g. '5-3', 'NEW-1234'
  phase:    { type: Number, required: true, min: 1, max: 11 },
  role:     { type: String, required: true },  // directory role slug, e.g. 'pc', 'pm'
  task:     { type: String, required: true },
  required: { type: Boolean, default: true },
  order:    { type: Number, default: 0 },       // display sort order within phase
  // Recurring workstream tasks (phase 9 — Safety/Billing during Job Execution).
  // Excluded from phase-gate required-task checks; rendered in their own sections.
  recurring:         { type: String, enum: ['daily', 'weekly', 'monthly', null], default: null },
  recurringCategory: { type: String, enum: ['safety', 'billing', null], default: null },
  // Event type whose consumption auto-checks this task (e.g. 'crew.assigned').
  auto_evidence: { type: String, default: null },
  addedAt:  { type: Date, default: Date.now },
  addedBy:  { type: String, default: '' },
}, { timestamps: true })

module.exports = mongoose.model('SopTemplate', sopTemplateSchema)
