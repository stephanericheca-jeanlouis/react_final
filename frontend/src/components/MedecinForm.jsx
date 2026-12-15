import { useState } from 'react'

function MedecinForm({ medecin, envoi, erreur, onSubmit, onCancel }) {
  const enEdition = Boolean(medecin)
  const [form, setForm] = useState(() => ({
    Code_Med: medecin?.Code_Med ?? '',
    Nom: medecin?.Nom ?? '',
    Prenom: medecin?.Prenom ?? '',
    Specialite: medecin?.Specialite ?? '',
    Tel: medecin?.Tel ?? ''
  }))

  const changer = e => setForm({ ...form, [e.target.name]: e.target.value })

  const soumettre = e => {
    e.preventDefault()
    onSubmit({
      Code_Med: form.Code_Med.trim().toUpperCase(),
      Nom: form.Nom.trim(),
      Prenom: form.Prenom.trim(),
      Specialite: form.Specialite.trim(),
      Tel: form.Tel.trim()
    })
  }

  return (
    <form className="formulaire" onSubmit={soumettre}>
      <div className="ligne">
        <label>
          Code <small className="aide">(ex. MED01)</small>
          <input
            name="Code_Med"
            value={form.Code_Med}
            onChange={changer}
            maxLength={10}
            required
            disabled={enEdition}
            autoFocus={!enEdition}
          />
        </label>
        <label>
          Spécialité
          <input name="Specialite" value={form.Specialite} onChange={changer} maxLength={50} />
        </label>
      </div>
      <div className="ligne">
        <label>
          Nom
          <input name="Nom" value={form.Nom} onChange={changer} maxLength={50} required autoFocus={enEdition} />
        </label>
        <label>
          Prénom
          <input name="Prenom" value={form.Prenom} onChange={changer} maxLength={50} required />
        </label>
      </div>
      <label>
        Téléphone
        <input name="Tel" type="tel" value={form.Tel} onChange={changer} maxLength={20} />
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

export default MedecinForm
