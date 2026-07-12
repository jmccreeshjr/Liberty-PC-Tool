// server/models/TimelineEntry.js
// One human-readable entry per consumed event (or manual PC tool note) for a
// linked project. Rendered newest-first on the project detail page.
const mongoose = require('mongoose')

const timelineEntrySchema = new mongoose.Schema({
  project_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  at:         { type: Date, default: Date.now },
  source:     { type: String, enum: ['estimating', 'manpower', 'pc_tool'], required: true },
  type:       { type: String, required: true },
  text:       { type: String, required: true },
  payload:    { type: mongoose.Schema.Types.Mixed, default: {} },
})

timelineEntrySchema.index({ project_id: 1, at: -1 })

module.exports = mongoose.model('TimelineEntry', timelineEntrySchema)
