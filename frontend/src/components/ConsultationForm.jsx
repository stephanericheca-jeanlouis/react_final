import { useState } from 'react'
import { formatDate } from '../formatDate'

const vide = {
  Id_Patient: '', Code_Med: '', Telephone: '',
  Poids: '', Taille_cm: '', Diagnostique: '', Date_Consultation: '', Frais: ''
}

function ConsultationForm({ consultation, patients, medecins, envoi, erreur, onSubmit, onCancel }) {
  const [form, setForm] = useState(() =>
    consultation
      ? {
          Id_Patient: consultation.Id_Patient ?? '',
          Code_Med: consultation.Code_Med ?? '',
          Telephone: consultation.Telephone ?? '',
          Poids: consultation.Poids ?? '',
          Taille_cm: consultation.Taille_cm ?? '',
          Diagnostique: consultation.Diagnostique ?? '',
          Date_Consultation: formatDate(consultation.Date_Consultation),
          Frais: consultation.Frais ?? ''
        }
      : vide
  )

  const changer = e => setForm({ ...form, [e.target.name]: e.target.value })

  const soumettre = e => {
    e.preventDefault()
    onSubmit({
      ...form,
      Id_Patient: Number(form.Id_Patient),
      Code_Med: form.Code_Med || null,
      Telephone: form.Telephone.trim(),
      Diagnostique: form.Diagnostique.trim()
    })
  }

  return (
    <form className="formulaire" onSubmit={soumettre}>
      <div className="ligne">
        <label>
          Patient
          <select name="Id_Patient" value={form.Id_Patient} onChange={changer} required autoFocus>
            <option value="">Choisir un patient</option>
            {patients.map(p => (
              <option key={p.Id_Patient} value={p.Id_Patient}>{p.Nom} {p.Prenom}</option>
            ))}
          </select>
        </label>
        <label>
          Médecin
          <select name="Code_Med" value={form.Code_Med} onChange={changer} required>
            <option value="">Choisir un médecin</option>
            {medecins.map(m => (
              <option key={m.Code_Med} value={m.Code_Med}>
                {m.Nom} {m.Prenom}{m.Specialite ? ` — ${m.Specialite}` : ''}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="ligne">
        <label>
          Téléphone
          <input name="Telephone" type="tel" value={form.Telephone} onChange={changer} maxLength={15} required pattern="[0-9+\-\s()]*" title="Le téléphone ne doit contenir que des chiffres, espaces ou les symboles + - ( )." />
        </label>
        <label>
          Date
          <input name="Date_Consultation" type="date" value={form.Date_Consultation} onChange={changer} required={Boolean(consultation)} />
        </label>
      </div>
      <div className="ligne">
        <label>
          Poids (kg)
          <input name="Poids" type="number" step="0.1" min="0" value={form.Poids} onChange={changer} required />
        </label>
        <label>
          Taille (cm)
          <input name="Taille_cm" type="number" step="0.1" min="0" value={form.Taille_cm} onChange={changer} required />
        </label>
        <label>
          Frais (HTG)
          <input name="Frais" type="number" step="0.01" min="0" value={form.Frais} onChange={changer} required />
        </label>
      </div>
      <label>
        Diagnostique
        <textarea name="Diagnostique" value={form.Diagnostique} onChange={changer} rows={3} required />
      </label>

      {erreur && <p className="message erreur">{erreur}</p>}

      <div className="boutons">
        <button type="button" className="btn-secondaire" onClick={onCancel} disabled={envoi}>Annuler</button>
        <button type="submit" className="btn-principal" disabled={envoi}>
          {envoi ? 'Enregistrement...' : consultation ? 'Enregistrer' : 'Ajouter'}
        </button>
      </div>
    </form>
  )
}

export default ConsultationForm
