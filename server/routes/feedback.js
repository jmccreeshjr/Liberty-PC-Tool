const express  = require('express')
const router   = express.Router()
const Feedback = require('../models/Feedback')
const nodemailer = require('nodemailer')

const ADMIN_ROLES = ['Project Coordinator', 'PC', 'Executive', 'Admin']

// Build a nodemailer transporter if env vars are set
function getTransporter() {
  const user = process.env.GMAIL_USER
  const pass = process.env.GMAIL_APP_PASSWORD
  if (!user || !pass) return null
  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  })
}

// ── POST /api/feedback ─────────────────────────────────────────────────────────
// Submit new feedback (any logged-in user)
router.post('/', async (req, res) => {
  try {
    const { title, category, description, priority, submittedBy, submittedByRole } = req.body
    if (!title || !description || !submittedBy) {
      return res.status(400).json({ message: 'title, description, and submittedBy are required' })
    }

    const doc = await Feedback.create({ title, category, description, priority, submittedBy, submittedByRole })

    // Fire-and-forget email notification
    const transporter = getTransporter()
    if (transporter) {
      const catIcon = { 'Feature Idea': '💡', 'Bug Report': '🐛', 'Improvement': '⚡', 'Question': '❓', 'Other': '📌' }[category] || '📌'
      const html = `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto">
          <div style="background:#1a2b4a;padding:20px 24px;border-radius:8px 8px 0 0">
            <h2 style="color:white;margin:0;font-size:18px">💡 New Idea Submitted — Liberty PC Tool</h2>
          </div>
          <div style="background:#f8fafc;padding:24px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 8px 8px">
            <table style="width:100%;border-collapse:collapse;font-size:14px">
              <tr><td style="padding:6px 0;color:#6b7280;width:120px">From</td><td style="padding:6px 0;font-weight:600">${submittedBy} (${submittedByRole || 'Unknown Role'})</td></tr>
              <tr><td style="padding:6px 0;color:#6b7280">Category</td><td style="padding:6px 0">${catIcon} ${category}</td></tr>
              <tr><td style="padding:6px 0;color:#6b7280">Priority</td><td style="padding:6px 0">${priority}</td></tr>
              <tr><td style="padding:6px 0;color:#6b7280">Title</td><td style="padding:6px 0;font-weight:600">${title}</td></tr>
            </table>
            <div style="margin-top:16px;padding:14px;background:white;border:1px solid #e2e8f0;border-radius:6px;font-size:14px;color:#374151;white-space:pre-wrap">${description}</div>
            <p style="font-size:12px;color:#9ca3af;margin-top:16px">Submitted ${new Date(doc.createdAt).toLocaleString('en-US', { dateStyle:'medium', timeStyle:'short' })} · Log in as Project Coordinator to review all ideas.</p>
          </div>
        </div>
      `
      transporter.sendMail({
        from:    `"Liberty PC Tool" <${process.env.GMAIL_USER}>`,
        to:      process.env.GMAIL_USER,
        subject: `[Liberty PC Tool] 💡 New ${category}: ${title}`,
        html,
      }).catch(err => console.error('Email send error:', err))
    }

    res.status(201).json(doc)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// ── GET /api/feedback ──────────────────────────────────────────────────────────
// Get all feedback (admin roles only)
router.get('/', async (req, res) => {
  const role = req.headers['x-user-role'] || ''
  if (!ADMIN_ROLES.includes(role)) return res.status(403).json({ message: 'Access denied' })
  try {
    const docs = await Feedback.find().sort({ createdAt: -1 })
    res.json(docs)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ── PATCH /api/feedback/:id ───────────────────────────────────────────────────
// Update status / admin note (admin roles only)
router.patch('/:id', async (req, res) => {
  const role = req.headers['x-user-role'] || ''
  if (!ADMIN_ROLES.includes(role)) return res.status(403).json({ message: 'Access denied' })
  try {
    const { status, adminNote } = req.body
    const update = {}
    if (status)    update.status    = status
    if (adminNote !== undefined) update.adminNote = adminNote
    const doc = await Feedback.findByIdAndUpdate(req.params.id, update, { new: true })
    if (!doc) return res.status(404).json({ message: 'Not found' })
    res.json(doc)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ── DELETE /api/feedback/:id ──────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  const role = req.headers['x-user-role'] || ''
  if (!ADMIN_ROLES.includes(role)) return res.status(403).json({ message: 'Access denied' })
  try {
    await Feedback.findByIdAndDelete(req.params.id)
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
