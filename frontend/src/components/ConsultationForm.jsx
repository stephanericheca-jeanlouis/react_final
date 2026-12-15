import { useState } from 'react'
import { formatDate } from '../formatDate'

const vide = {
  Id_Patient: '', Nom_Prenom_medecin: '', Telephone: '',
  Poids: '', Taille_cm: '', Diagnostique: '', Date_Consultation: ''
}

function ConsultationForm({ consultation, patients, medecins, envoi, erreur, onSubmit, onCancel }) {
  const [form, setForm] = useState(() =>
    consultation
      ? {
          Id_Patient: consultation.Id_Patient ?? '',
          Nom_Prenom_medecin: consultation.Nom_Prenom_medecin ?? '',
          Telephone: consultation.Telephone ?? '',
          Poids: consultation.Poids ?? '',
          Taille_cm: consultation.Taille_cm ?? '',
          Diagnostique: consultation.Diagnostique ?? '',
          Date_Consultation: formatDate(consultation.Date_Consultation)
        }
      : vide
  )

  const medecinConnu =
    form.Nom_Prenom_medecin !== '' && medecins.includes(form.Nom_Prenom_medecin)
  const [autreMedecin, setAutreMedecin] = useState(
    Boolean(consultation && form.Nom_Prenom_medecin && !medecinConnu)
  )

  const changer = e => setForm({ ...form, [e.target.name]: e.target.value })

  const changerChoixMedecin = e => {
    const v = e.target.value
    if (v === '__autre__') {
      setAutreMedecin(true)
      setForm({ ...form, Nom_Prenom_medecin: '' })
    } else {
      setAutreMedecin(false)
      setForm({ ...form, Nom_Prenom_medecin: v })
    }
  }

  const soumettre = e => {
    e.preventDefault()
    onSubmit({
      ...form,
      Id_Patient: Number(form.Id_Patient),
      Nom_Prenom_medecin: form.Nom_Prenom_medecin.trim(),
      Telephone: form.Telephone.trim(),
      Diagnostique: form.Diagnostique.trim()
    })
  }

  return (
    <form className="formulaire" onSubmit={soumettre}>
      <label>
        Patient
        <select name="Id_Patient" value={form.Id_Patient} onChange={changer} required autoFocus>
          <option value="">Choisir un patient</option>
          {patients.map(p => (
            <option key={p.Id_Patient} value={p.Id_Patient}>
              {p.Nom} {p.Prenom}
            </option>
          ))}
        </select>
      </label>
      <div className="ligne">
        <label>
          Médecin
          <select
            value={autreMedecin ? '__autre__' : form.Nom_Prenom_medecin}
            onChange={changerChoixMedecin}
            required={!autreMedecin}
          >
            <option value="">Choisir un médecin</option>
            {medecins.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
            <option value="__autre__">Autre (saisir un nouveau)</option>
          </select>
          {autreMedecin && (
            <input
              name="Nom_Prenom_medecin"
              value={form.Nom_Prenom_medecin}
              onChange={changer}
              maxLength={100}
              placeholder="Nom et prénom du médecin"
              required
              style={{ marginTop: 6 }}
            />
          )}
        </label>
        <label>
          Téléphone
          <input name="Telephone" type="tel" value={form.Telephone} onChange={changer} maxLength={15} required />
        </label>
      </div>
      <div className="ligne">
        <label>
          Poids (kg)
          <input name="Poids" type="number" step="0.1" min="0" value={form.Poids} onChange={changer} />
        </label>
        <label>
          Taille (cm)
          <input name="Taille_cm" type="number" step="0.1" min="0" value={form.Taille_cm} onChange={changer} />
        </label>
        <label>
          Date
          <input name="Date_Consultation" type="date" value={form.Date_Consultation} onChange={changer} required={Boolean(consultation)} />
        </label>
      </div>
      <label>
        Diagnostique
        <textarea name="Diagnostique" value={form.Diagnostique} onChange={changer} rows={3} />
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
