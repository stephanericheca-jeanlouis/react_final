const express = require('express')
const router = express.Router()
const db = require('../db')
const { requireAuth, requireRole } = require('../middleware/auth')
const { validerMedecin } = require('../validators')

router.use(requireAuth)

router.get('/', (req, res) => {
  const { specialite } = req.query

  if (specialite) {
    db.query('SELECT * FROM medecin WHERE Specialite = ? ORDER BY Nom, Prenom', [specialite], (err, results) => {
      if (err) return res.status(500).json({ error: err.message })
      res.json(results)
    })
    return
  }

  db.query('SELECT * FROM medecin ORDER BY Nom, Prenom', (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json(results)
  })
})

router.get('/:Code_Med', (req, res) => {
  db.query('SELECT * FROM medecin WHERE Code_Med = ?', [req.params.Code_Med], (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    if (results.length === 0) return res.status(404).json({ error: 'Médecin introuvable' })
    res.json(results[0])
  })
})

function genererCodeMed(cb) {
  db.query(
    "SELECT Code_Med FROM medecin WHERE Code_Med REGEXP '^MED[0-9]+$' ORDER BY CAST(SUBSTRING(Code_Med, 4) AS UNSIGNED) DESC LIMIT 1",
    (err, rows) => {
      if (err) return cb(err)
      let n = 1
      if (rows.length > 0) n = parseInt(rows[0].Code_Med.slice(3), 10) + 1
      cb(null, 'MED' + String(n).padStart(2, '0'))
    }
  )
}

router.post('/', requireRole('admin'), (req, res) => {
  const _v = validerMedecin(req.body)
  if (_v) return res.status(400).json({ error: _v })

  const { Nom, Prenom, Specialite, Tel } = req.body

  genererCodeMed((errCode, Code_Med) => {
    if (errCode) return res.status(500).json({ error: errCode.message })
    const sql = 'INSERT INTO medecin (Code_Med, Nom, Prenom, Specialite, Tel) VALUES (?, ?, ?, ?, ?)'
    db.query(sql, [Code_Med, Nom, Prenom, Specialite, Tel || null], (err) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({ error: `Le code ${Code_Med} est déjà utilisé.` })
        }
        return res.status(500).json({ error: err.message })
      }
      res.status(201).json({
        Code_Med, Nom, Prenom, Specialite, Tel: Tel || null,
        message: 'Médecin enregistré avec succès !'
      })
    })
  })
})

router.put('/:Code_Med', requireRole('admin'), (req, res) => {
  const _v = validerMedecin(req.body, true)
  if (_v) return res.status(400).json({ error: _v })

  const { Nom, Prenom, Specialite, Tel } = req.body
  const sql = 'UPDATE medecin SET Nom = ?, Prenom = ?, Specialite = ?, Tel = ? WHERE Code_Med = ?'
  db.query(sql, [Nom, Prenom, Specialite, Tel || null, req.params.Code_Med], (err, result) => {
    if (err) return res.status(500).json({ error: err.message })
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Médecin introuvable' })
    res.json({
      Code_Med: req.params.Code_Med, Nom, Prenom,
      Specialite, Tel: Tel || null,
      message: 'Médecin modifié avec succès !'
    })
  })
})

router.delete('/:Code_Med', requireRole('admin'), (req, res) => {
  db.query('DELETE FROM medecin WHERE Code_Med = ?', [req.params.Code_Med], (err, result) => {
    if (err) return res.status(500).json({ error: err.message })
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Médecin introuvable' })
    res.json({ message: 'Médecin supprimé !' })
  })
})

module.exports = router
