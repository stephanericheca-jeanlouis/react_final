import { useState } from 'react'
import { formatDate } from '../formatDate'

const vide = { Nom: '', Prenom: '', Sexe: '', Tel: '', Adresse: '', Email: '', Date_enregistrement: '' }

function PatientForm({ patient, envoi, erreur, onSubmit, onCancel }) {
  const [form, setForm] = useState(() =>
    patient
      ? {
          Nom: patient.Nom ?? '',
          Prenom: patient.Prenom ?? '',
          Sexe: patient.Sexe ?? '',
          Tel: patient.Tel ?? '',
          Adresse: patient.Adresse ?? '',
          Email: patient.Email ?? '',
          Date_enregistrement: formatDate(patient.Date_enregistrement)
        }
      : vide
  )

  const changer = e => setForm({ ...form, [e.target.name]: e.target.value })

  const soumettre = e => {
    e.preventDefault()
    onSubmit({
      ...form,
      Nom: form.Nom.trim(),
      Prenom: form.Prenom.trim(),
      Tel: form.Tel.trim(),
      Adresse: form.Adresse.trim(),
      Email: form.Email.trim()
    })
  }

  return (
    <form className="formulaire" onSubmit={soumettre}>
      <div className="ligne">
        <label>
          Nom
          <input name="Nom" value={form.Nom} onChange={changer} maxLength={50} required autoFocus pattern="[^0-9]*" title="Le nom ne doit pas contenir de chiffre." />
        </label>
        <label>
          Prenom
          <input name="Prenom" value={form.Prenom} onChange={changer} maxLength={50} required pattern="[^0-9]*" title="Le prénom ne doit pas contenir de chiffre." />
        </label>
      </div>
      <div className="ligne">
        <label>
          Sexe
          <select name="Sexe" value={form.Sexe} onChange={changer} required>
            <option value="">Choisir</option>
            <option value="Masculin">Masculin</option>
            <option value="Féminin">Féminin</option>
          </select>
        </label>
        <label>
          Tel
          <input name="Tel" type="tel" value={form.Tel} onChange={changer} maxLength={20} placeholder="+509 3712-4589" pattern="[0-9+\-\s()]*" title="Le téléphone ne doit contenir que des chiffres, espaces ou les symboles + - ( )." />
        </label>
      </div>
      <label>
        Adresse
        <input name="Adresse" value={form.Adresse} onChange={changer} maxLength={100} />
      </label>
      <div className="ligne">
        <label>
          Email
          <input name="Email" type="email" value={form.Email} onChange={changer} maxLength={50} />
        </label>
        <label>
          Date enregistrement
          <input name="Date_enregistrement" type="date" value={form.Date_enregistrement} onChange={changer} required={Boolean(patient)} />
        </label>
      </div>

      {erreur && <p className="message erreur">{erreur}</p>}

      <div className="boutons">
        <button type="button" className="btn-secondaire" onClick={onCancel} disabled={envoi}>Annuler</button>
        <button type="submit" className="btn-principal" disabled={envoi}>
          {envoi ? 'Enregistrement...' : patient ? 'Enregistrer' : 'Ajouter'}
        </button>
      </div>
    </form>
  )
}

export default PatientForm
