const express = require('express')
const router = express.Router()
const db = require('../db')
const { requireAuth, requireRole } = require('../middleware/auth')
const { validerConsultation } = require('../validators')

router.use(requireAuth)

const SELECT_BASE = `
  SELECT
    c.no_Consultation,
    c.Id_Patient,
    c.Code_Med,
    p.Nom,
    p.Prenom,
    p.Sexe,
    p.Tel AS Tel_Patient,
    m.Nom AS Nom_medecin,
    m.Prenom AS Prenom_medecin,
    m.Specialite AS Specialite_medecin,
    c.Nom_Prenom_medecin,
    c.Telephone,
    c.Poids,
    c.Taille_cm,
    c.Diagnostique,
    c.Date_Consultation,
    c.Frais
  FROM consultation c
  LEFT JOIN patient p ON c.Id_Patient = p.Id_Patient
  LEFT JOIN medecin m ON c.Code_Med = m.Code_Med
`

router.get('/', (req, res) => {
  const { Id_Patient, Code_Med, Date_Consultation } = req.query
  let sql = SELECT_BASE + ' WHERE 1=1'
  const params = []
  if (Id_Patient) { sql += ' AND c.Id_Patient = ?'; params.push(Number(Id_Patient)) }
  if (Code_Med) { sql += ' AND c.Code_Med = ?'; params.push(Code_Med) }
  if (Date_Consultation) { sql += ' AND c.Date_Consultation = ?'; params.push(Date_Consultation) }
  sql += ' ORDER BY c.Date_Consultation DESC, c.no_Consultation DESC'

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json(results)
  })
})

router.get('/:no_Consultation', (req, res) => {
  db.query(SELECT_BASE + ' WHERE c.no_Consultation = ?', [Number(req.params.no_Consultation)], (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    if (results.length === 0) return res.status(404).json({ error: 'Consultation introuvable' })
    res.json(results[0])
  })
})

function nombreOuNull(v) {
  return v !== undefined && v !== '' && v !== null ? Number(v) : null
}

router.post('/', requireRole('admin','medecin'), (req, res) => {
  const _v = validerConsultation(req.body)
  if (_v) return res.status(400).json({ error: _v })

  const {
    Id_Patient, Code_Med, Telephone,
    Poids, Taille_cm, Diagnostique, Date_Consultation, Frais
  } = req.body

  const dateCons = Date_Consultation || new Date().toISOString().slice(0, 10)
  const sql = `
    INSERT INTO consultation
      (Id_Patient, Code_Med, Nom_Prenom_medecin, Telephone, Poids, Taille_cm, Diagnostique, Date_Consultation, Frais)
    VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?)
  `
  db.query(sql, [
    Number(Id_Patient), Code_Med || null, Telephone || null,
    nombreOuNull(Poids), nombreOuNull(Taille_cm),
    Diagnostique || null, dateCons, nombreOuNull(Frais)
  ], (err, result) => {
    if (err) return res.status(500).json({ error: err.message })
    res.status(201).json({
      no_Consultation: result.insertId,
      Id_Patient: Number(Id_Patient),
      Code_Med: Code_Med || null,
      Telephone, Poids: nombreOuNull(Poids), Taille_cm: nombreOuNull(Taille_cm),
      Diagnostique, Date_Consultation: dateCons, Frais: nombreOuNull(Frais),
      message: 'Consultation enregistrée avec succès !'
    })
  })
})

router.put('/:no_Consultation', requireRole('admin','medecin'), (req, res) => {
  const _v = validerConsultation(req.body, true)
  if (_v) return res.status(400).json({ error: _v })

  const {
    Id_Patient, Code_Med, Telephone,
    Poids, Taille_cm, Diagnostique, Date_Consultation, Frais
  } = req.body

  const sql = `
    UPDATE consultation
    SET Id_Patient = ?, Code_Med = ?, Nom_Prenom_medecin = NULL, Telephone = ?,
        Poids = ?, Taille_cm = ?, Diagnostique = ?, Date_Consultation = ?, Frais = ?
    WHERE no_Consultation = ?
  `
  db.query(sql, [
    Number(Id_Patient), Code_Med || null, Telephone || null,
    nombreOuNull(Poids), nombreOuNull(Taille_cm),
    Diagnostique || null, Date_Consultation, nombreOuNull(Frais),
    Number(req.params.no_Consultation)
  ], (err, result) => {
    if (err) return res.status(500).json({ error: err.message })
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Consultation introuvable' })
    res.json({
      no_Consultation: Number(req.params.no_Consultation),
      Id_Patient: Number(Id_Patient), Code_Med: Code_Med || null,
      Telephone, Poids: nombreOuNull(Poids), Taille_cm: nombreOuNull(Taille_cm),
      Diagnostique, Date_Consultation, Frais: nombreOuNull(Frais),
      message: 'Consultation modifiée avec succès !'
    })
  })
})

router.delete('/:no_Consultation', requireRole('admin','medecin'), (req, res) => {
  db.query('DELETE FROM consultation WHERE no_Consultation = ?', [Number(req.params.no_Consultation)], (err, result) => {
    if (err) return res.status(500).json({ error: err.message })
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Consultation introuvable' })
    res.json({ message: 'Consultation supprimée !' })
  })
})

module.exports = router
