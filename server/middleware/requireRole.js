// server/middleware/requireRole.js
// Gate a mutating route to specific directory role slugs (e.g. 'pc', 'admin').
// Must run after the global auth middleware that attaches req.user.
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Not authenticated' })
    const allowed = req.user.roles.some(r => roles.includes(r))
    if (!allowed) return res.status(403).json({ message: 'You do not have permission to perform this action.' })
    next()
  }
}

module.exports = requireRole
