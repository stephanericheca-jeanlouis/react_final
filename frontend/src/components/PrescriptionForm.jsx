import { useState } from 'react'
import { formatDate } from '../formatDate'

function PrescriptionForm({ prescription, consultations, envoi, erreur, onSubmit, onCancel }) {
  const enEdition = Boolean(prescription)
  const [form, setForm] = useState(() =>
    enEdition
      ? {
          no_consultation: prescription.no_consultation ?? prescription.no_Consultation ?? '',
          prescription: prescription.prescription ?? ''
        }
      : { no_consultation: '', prescription: '' }
  )


  const changer = e => setForm({ ...form, [e.target.name]: e.target.value })

  const soumettre = e => {
    e.preventDefault()
    onSubmit({
      no_consultation: Number(form.no_consultation),
      prescription: form.prescription.trim()
    })
  }

  return (
    <form className="formulaire" onSubmit={soumettre}>
      <label>
        Consultation
        <select
          name="no_consultation"
          value={form.no_consultation}
          onChange={changer}
          required
          disabled={enEdition}
          autoFocus={!enEdition}
        >
          <option value="">Choisir une consultation</option>
          {consultations.map(c => (
            <option key={c.no_Consultation} value={c.no_Consultation}>
              #{c.no_Consultation} — {c.Nom} {c.Prenom} ({formatDate(c.Date_Consultation)})
            </option>
          ))}
        </select>
      </label>
      <label>
        Prescription
        <textarea
          name="prescription"
          value={form.prescription}
          onChange={changer}
          maxLength={250}
          rows={4}
          required
          autoFocus={enEdition}
        />
      </label>

      {erreur && <p className="message erreur">{erreur}</p>}

      <div className="boutons">
        <button type="button" className="btn-secondaire" onClick={onCancel} disabled={envoi}>Annuler</button>
        <button type="submit" className="btn-principal" disabled={envoi}>
          {envoi ? 'Enregistrement...' : enEdition ? 'Enregistrer' : 'Ajouter'}
        </button>
      </div>
    </form>
  )
}

export default PrescriptionForm
