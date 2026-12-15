const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const db = require('../db')
const { requireAuth, requireRole, SECRET } = require('../middleware/auth')
const { validerUtilisateur } = require('../validators')

const DUREE_TOKEN = '8h'

router.post('/login', (req, res) => {
  const { nomUtilisateur, motPasse } = req.body
  if (!nomUtilisateur || !motPasse) {
    return res.status(400).json({ error: "Nom d'utilisateur et mot de passe requis." })
  }
  const sql = 'SELECT Id_Utilisateur, nomUtilisateur, motPasse, role FROM utilisateur WHERE nomUtilisateur = ?'
  db.query(sql, [nomUtilisateur], async (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    if (results.length === 0) return res.status(401).json({ error: "Nom d'utilisateur ou mot de passe incorrect." })
    const u = results[0]
    let ok = false
    try {
      if (u.motPasse && u.motPasse.startsWith('$2')) {
        ok = await bcrypt.compare(motPasse, u.motPasse)
      } else {
        ok = u.motPasse === motPasse
        if (ok) {
          const hash = await bcrypt.hash(motPasse, 10)
          db.query('UPDATE utilisateur SET motPasse = ? WHERE Id_Utilisateur = ?', [hash, u.Id_Utilisateur])
        }
      }
    } catch (e) {
      return res.status(500).json({ error: e.message })
    }
    if (!ok) return res.status(401).json({ error: "Nom d'utilisateur ou mot de passe incorrect." })
    const utilisateur = { Id_Utilisateur: u.Id_Utilisateur, nomUtilisateur: u.nomUtilisateur, role: u.role }
    const token = jwt.sign(utilisateur, SECRET, { expiresIn: DUREE_TOKEN })
    res.json({ utilisateur, token, message: 'Connexion réussie !' })
  })
})

router.put('/moi/motpasse', requireAuth, async (req, res) => {
  const { ancienMotPasse, nouveauMotPasse } = req.body
  if (!ancienMotPasse || !nouveauMotPasse) return res.status(400).json({ error: 'Ancien et nouveau mot de passe requis.' })
  if (nouveauMotPasse.length < 6) return res.status(400).json({ error: 'Le nouveau mot de passe doit faire au moins 6 caractères.' })
  const id = req.utilisateur.Id_Utilisateur
  db.query('SELECT motPasse FROM utilisateur WHERE Id_Utilisateur = ?', [id], async (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    if (!results.length) return res.status(404).json({ error: 'Utilisateur introuvable.' })
    const stored = results[0].motPasse
    let ok = false
    try {
      ok = stored && stored.startsWith('$2') ? await bcrypt.compare(ancienMotPasse, stored) : stored === ancienMotPasse
    } catch (e) {
      return res.status(500).json({ error: e.message })
    }
    if (!ok) return res.status(400).json({ error: 'Ancien mot de passe incorrect.' })
    const hash = await bcrypt.hash(nouveauMotPasse, 10)
    db.query('UPDATE utilisateur SET motPasse = ? WHERE Id_Utilisateur = ?', [hash, id], err2 => {
      if (err2) return res.status(500).json({ error: err2.message })
      res.json({ message: 'Mot de passe changé avec succès.' })
    })
  })
})

router.use(requireAuth)

router.get('/', requireRole('admin'), (req, res) => {
  db.query('SELECT Id_Utilisateur, nomUtilisateur, role FROM utilisateur', (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json(results)
  })
})

router.get('/:Id_Utilisateur', requireRole('admin'), (req, res) => {
  db.query('SELECT Id_Utilisateur, nomUtilisateur, role FROM utilisateur WHERE Id_Utilisateur = ?',
    [Number(req.params.Id_Utilisateur)],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message })
      if (!results.length) return res.status(404).json({ error: 'Utilisateur introuvable' })
      res.json(results[0])
    }
  )
})

router.post('/', requireRole('admin'), async (req, res) => {
  const v = validerUtilisateur(req.body, false)
  if (v) return res.status(400).json({ error: v })
  const { nomUtilisateur, motPasse, role } = req.body
  const hash = await bcrypt.hash(motPasse, 10)
  const sql = 'INSERT INTO utilisateur (nomUtilisateur, motPasse, role) VALUES (?, ?, ?)'
  db.query(sql, [nomUtilisateur, hash, role], (err, result) => {
    if (err) return res.status(500).json({ error: err.message })
    res.status(201).json({ Id_Utilisateur: result.insertId, nomUtilisateur, role, message: 'Utilisateur enregistré avec succès !' })
  })
})

router.put('/:Id_Utilisateur', requireRole('admin'), async (req, res) => {
  const v = validerUtilisateur(req.body, true)
  if (v) return res.status(400).json({ error: v })
  const { nomUtilisateur, motPasse, role } = req.body
  const id = Number(req.params.Id_Utilisateur)
  if (motPasse && motPasse.trim() !== '') {
    const hash = await bcrypt.hash(motPasse, 10)
    db.query('UPDATE utilisateur SET nomUtilisateur = ?, motPasse = ?, role = ? WHERE Id_Utilisateur = ?',
      [nomUtilisateur, hash, role, id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message })
        if (!result.affectedRows) return res.status(404).json({ error: 'Utilisateur introuvable.' })
        res.json({ Id_Utilisateur: id, nomUtilisateur, role, message: 'Utilisateur modifié avec succès !' })
      })
    return
  }
  db.query('UPDATE utilisateur SET nomUtilisateur = ?, role = ? WHERE Id_Utilisateur = ?',
    [nomUtilisateur, role, id], (err, result) => {
      if (err) return res.status(500).json({ error: err.message })
      if (!result.affectedRows) return res.status(404).json({ error: 'Utilisateur introuvable.' })
      res.json({ Id_Utilisateur: id, nomUtilisateur, role, message: 'Utilisateur modifié avec succès !' })
    })
})

router.delete('/:Id_Utilisateur', requireRole('admin'), (req, res) => {
  const id = Number(req.params.Id_Utilisateur)
  if (id === req.utilisateur.Id_Utilisateur) {
    return res.status(400).json({ error: 'Vous ne pouvez pas supprimer votre propre compte.' })
  }
  db.query('DELETE FROM utilisateur WHERE Id_Utilisateur = ?', [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message })
    if (!result.affectedRows) return res.status(404).json({ error: 'Utilisateur introuvable' })
    res.json({ message: 'Utilisateur supprimé !' })
  })
})

module.exports = router
