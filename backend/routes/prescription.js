const express = require('express')
const router = express.Router()
const db = require('../db')
const { requireAuth, requireRole } = require('../middleware/auth')
const { validerPrescription } = require('../validators')

router.use(requireAuth)

const SELECT_BASE = `
  SELECT
    pr.no_consultation,
    pr.prescription,
    c.Id_Patient,
    p.Nom,
    p.Prenom,
    c.Code_Med,
    m.Nom AS Nom_medecin,
    m.Prenom AS Prenom_medecin,
    m.Specialite AS Specialite_medecin,
    c.Nom_Prenom_medecin,
    c.Diagnostique,
    c.Date_Consultation
  FROM prescription pr
  INNER JOIN consultation c ON pr.no_consultation = c.no_Consultation
  LEFT JOIN patient p ON c.Id_Patient = p.Id_Patient
  LEFT JOIN medecin m ON c.Code_Med = m.Code_Med
`

router.get('/', (req, res) => {
  const { no_consultation } = req.query
  let sql = SELECT_BASE + ' WHERE 1=1'
  const params = []
  if (no_consultation) { sql += ' AND pr.no_consultation = ?'; params.push(Number(no_consultation)) }
  sql += ' ORDER BY pr.no_consultation DESC'

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json(results)
  })
})

router.post('/', requireRole('admin','medecin'), (req, res) => {
  const _v = validerPrescription(req.body)
  if (_v) return res.status(400).json({ error: _v })

  const { no_consultation, prescription } = req.body
  const sql = 'INSERT INTO prescription (no_consultation, prescription) VALUES (?, ?)'
  db.query(sql, [Number(no_consultation), prescription], (err) => {
    if (err) return res.status(500).json({ error: err.message })
    res.status(201).json({
      no_consultation: Number(no_consultation), prescription,
      message: 'Prescription enregistrée avec succès !'
    })
  })
})

router.put('/', requireRole('admin','medecin'), (req, res) => {
  const _v = validerPrescription(req.body, true)
  if (_v) return res.status(400).json({ error: _v })

  const { no_consultation, ancienne_prescription, prescription } = req.body

  if (ancienne_prescription !== undefined) {
    const sql = 'UPDATE prescription SET prescription = ? WHERE no_consultation = ? AND prescription = ?'
    db.query(sql, [prescription, Number(no_consultation), ancienne_prescription], (err, result) => {
      if (err) return res.status(500).json({ error: err.message })
      if (result.affectedRows === 0) return res.status(404).json({ error: 'Prescription introuvable' })
      res.json({ no_consultation: Number(no_consultation), prescription, message: 'Prescription modifiée avec succès !' })
    })
    return
  }

  const sql = 'UPDATE prescription SET prescription = ? WHERE no_consultation = ?'
  db.query(sql, [prescription, Number(no_consultation)], (err, result) => {
    if (err) return res.status(500).json({ error: err.message })
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Prescription introuvable' })
    res.json({ no_consultation: Number(no_consultation), prescription, message: 'Prescription modifiée avec succès !' })
  })
})

router.delete('/', requireRole('admin','medecin'), (req, res) => {
  const { no_consultation, prescription } = req.body

  if (prescription !== undefined) {
    const sql = 'DELETE FROM prescription WHERE no_consultation = ? AND prescription = ?'
    db.query(sql, [Number(no_consultation), prescription], (err, result) => {
      if (err) return res.status(500).json({ error: err.message })
      if (result.affectedRows === 0) return res.status(404).json({ error: 'Prescription introuvable' })
      res.json({ message: 'Prescription supprimée !' })
    })
    return
  }

  const sql = 'DELETE FROM prescription WHERE no_consultation = ?'
  db.query(sql, [Number(no_consultation)], (err, result) => {
    if (err) return res.status(500).json({ error: err.message })
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Prescription introuvable' })
    res.json({ message: 'Prescription supprimée !' })
  })
})

module.exports = router
