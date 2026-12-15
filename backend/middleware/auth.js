const jwt = require('jsonwebtoken')

const SECRET = process.env.JWT_SECRET || 'change-moi-en-production-gestion-hopital'

function normaliserRole(r) {
  return (r == null ? '' : String(r))
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .trim().toLowerCase()
}

const ALIAS = {
  admin: 'admin',
  administrateur: 'admin',
  administrator: 'admin',
  medecin: 'medecin',
  doctor: 'medecin',
  secretaire: 'secretaire'
}

function canoniser(r) {
  const k = normaliserRole(r)
  return ALIAS[k] || k
}

function requireAuth(req, res, next) {
  const h = req.headers.authorization || ''
  const m = h.match(/^Bearer (.+)$/)
  if (!m) return res.status(401).json({ error: 'Authentification requise.' })
  try {
    req.utilisateur = jwt.verify(m[1], SECRET)
    next()
  } catch {
    res.status(401).json({ error: 'Session expirée, reconnectez-vous.' })
  }
}

function requireRole(...roles) {
  const autorises = roles.map(canoniser)
  return (req, res, next) => {
    if (!req.utilisateur) return res.status(401).json({ error: 'Authentification requise.' })
    const roleUtilisateur = canoniser(req.utilisateur.role)
    if (!autorises.includes(roleUtilisateur)) {
      return res.status(403).json({ error: 'Votre rôle ne permet pas cette opération.' })
    }
    next()
  }
}

module.exports = { requireAuth, requireRole, SECRET, canoniserRole: canoniser }
