// server/models/LaborWeek.js
// One row per (project, week) from the Manpower Board's manpower.hours_week
// events (BOARD_TO_PC_EVENTS_PLAN.md Part B). Re-publishing a week overwrites
// its row rather than duplicating. Storage only for now — feeds the Project.labor
// rollup; no dedicated metrics UI yet (deferred to a usability review).
const mongoose = require('mongoose')

const laborWeekSchema = new mongoose.Schema({
  project_id:      { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  week_key:        { type: String, required: true },
  scheduled_hours: { type: Number, default: 0 },
  prior_hours:     { type: Number, default: 0 },
  total_est_hours: { type: Number, default: null },
  by_class: {
    foreman:     { type: Number, default: 0 },
    journeyman:  { type: Number, default: 0 },
    apprentice:  { type: Number, default: 0 },
    technician:  { type: Number, default: 0 },
  },
  at: { type: Date, default: Date.now },
})

laborWeekSchema.index({ project_id: 1, week_key: 1 }, { unique: true })

module.exports = mongoose.model('LaborWeek', laborWeekSchema)
