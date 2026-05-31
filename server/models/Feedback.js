const mongoose = require('mongoose')

const feedbackSchema = new mongoose.Schema({
  title:           { type: String, required: true, trim: true },
  category:        { type: String, enum: ['Feature Idea', 'Bug Report', 'Improvement', 'Question', 'Other'], default: 'Feature Idea' },
  description:     { type: String, required: true, trim: true },
  priority:        { type: String, enum: ['Nice to Have', 'Important', 'Critical'], default: 'Nice to Have' },
  submittedBy:     { type: String, required: true },
  submittedByRole: { type: String },
  status:          { type: String, enum: ['New', 'Reviewed', 'Planned', 'Done', 'Declined'], default: 'New' },
  adminNote:       { type: String, default: '' },
}, { timestamps: true })

module.exports = mongoose.model('Feedback', feedbackSchema)
