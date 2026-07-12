const express = require('express')
const mongoose = require('mongoose')
const path = require('path')
const crypto = require('crypto')
const session = require('express-session')
const MongoStore = require('connect-mongo')
require('dotenv').config({ path: require('path').resolve(__dirname, '.env') })

const msauth = require('./msauth')
const DirectoryUser = require('./models/DirectoryUser')
const { startEventsConsumer } = require('./eventsConsumer')

const app = express()
const PORT = process.env.PORT || 5000

app.use(express.json())

// ── Session ──────────────────────────────────────────────────────────────────
app.use(session({
  secret: process.env.SESSION_SECRET || 'pc-tool-2026-local',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGO_URI,
    dbName: 'pc_tool',
    ttl: 12 * 60 * 60, // 12 hours
    autoRemove: 'native',
  }),
  cookie: { maxAge: 12 * 60 * 60 * 1000 },
}))

// ── Microsoft Entra ID (SSO) — top-level routes, not under /api/, so the
// /api/* auth middleware below doesn't apply. Both no-op safely (redirect
// with a clear query param) when AZURE_* env vars aren't set yet, so a
// deploy before Joe adds them in Render can't crash.
async function loginWithDirectory({ oid, email }) {
  let user = await DirectoryUser.findOne({ ms_oid: oid, active: true })
  if (!user) {
    const normalizedEmail = (email || '').toLowerCase().trim()
    if (!normalizedEmail) return null
    user = await DirectoryUser.findOne({ email: normalizedEmail, active: true })
    if (!user) return null
    user.ms_oid = oid
    await user.save()
  }
  if (!(user.apps || []).includes('pc_tool')) return null
  return user
}

app.get('/auth/login', async (req, res) => {
  if (!msauth.isConfigured()) return res.redirect('/login?sso=unavailable')
  try {
    const state = crypto.randomBytes(16).toString('hex')
    req.session.msAuthState = state
    const url = await msauth.getAuthCodeUrl(state)
    res.redirect(url)
  } catch (e) {
    console.error('MS auth login error:', e)
    res.redirect('/login?sso=error')
  }
})

app.get('/auth/callback', async (req, res) => {
  if (!msauth.isConfigured()) return res.redirect('/login?sso=unavailable')
  try {
    const expectedState = req.session.msAuthState
    delete req.session.msAuthState
    if (!req.query.state || req.query.state !== expectedState) return res.status(403).send('Invalid state')

    const response = await msauth.acquireTokenByCode(req.query.code)
    const claims = response.idTokenClaims || {}
    const oid = claims.oid
    const email = claims.preferred_username || claims.email
    const directoryUser = await loginWithDirectory({ oid, email })
    if (!directoryUser) return res.redirect('/login?sso=nomatch')

    req.session.userId = String(directoryUser._id)
    res.redirect('/')
  } catch (e) {
    console.error('MS auth callback error:', e)
    res.redirect('/login?sso=error')
  }
})

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }))
})

// GET /api/me — the current session's directory user, or null. Public (not
// gated below) so the front end can distinguish "not logged in" from a 401.
app.get('/api/me', async (req, res) => {
  if (!req.session.userId) return res.json(null)
  try {
    const user = await DirectoryUser.findById(req.session.userId)
    if (!user || !user.active || !(user.apps || []).includes('pc_tool')) return res.json(null)
    res.json({ name: user.display_name, email: user.email, roles: user.roles })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// ── Auth gate for every other /api/* route ──────────────────────────────────
// No session → 401. Attaches req.user for role checks downstream (looked up
// fresh per request — never cached beyond the request).
app.use(async (req, res, next) => {
  if (!req.path.startsWith('/api/')) return next()
  if (req.path === '/api/me' || req.path.startsWith('/api/auth/')) return next()
  if (!req.session.userId) return res.status(401).json({ error: 'Not authenticated' })
  try {
    const user = await DirectoryUser.findById(req.session.userId)
    if (!user || !user.active || !(user.apps || []).includes('pc_tool')) {
      return res.status(401).json({ error: 'Not authenticated' })
    }
    req.user = { id: String(user._id), display_name: user.display_name, email: user.email, roles: user.roles }
    next()
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

const projectRoutes      = require('./routes/projects')
const actionItemRoutes   = require('./routes/actionItems')
const alertSettingsRoutes = require('./routes/alertSettings')
const sopTemplateRoutes   = require('./routes/sopTemplate')
const feedbackRoutes      = require('./routes/feedback')

app.use('/api/projects',       projectRoutes)
app.use('/api/action-items',   actionItemRoutes)
app.use('/api/alert-settings', alertSettingsRoutes)
app.use('/api/sop-template',   sopTemplateRoutes)
app.use('/api/feedback',       feedbackRoutes)

// ── Single origin: serve the built React app ────────────────────────────────
const distDir = path.join(__dirname, '..', 'dist')
app.use(express.static(distDir))
app.get(/^(?!\/api\/|\/auth\/).*/, (req, res) => {
  res.sendFile(path.join(distDir, 'index.html'))
})

mongoose.connect(process.env.MONGO_URI, { dbName: 'pc_tool' })
  .then(() => {
    console.log('Connected to MongoDB Atlas (pc_tool)')
    startEventsConsumer()
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
  })
  .catch(err => console.error('MongoDB connection error:', err))
