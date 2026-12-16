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
    const corps = {
      Nom: form.Nom.trim(),
      Prenom: form.Prenom.trim(),
      Specialite: form.Specialite.trim(),
      Tel: form.Tel.trim()
    }
    if (enEdition) corps.Code_Med = form.Code_Med
    onSubmit(corps)
  }

  return (
    <form className="formulaire" onSubmit={soumettre}>
      {enEdition && (
        <div className="ligne">
          <label>
            Code
            <input
              name="Code_Med"
              value={form.Code_Med}
              maxLength={10}
              disabled
              readOnly
            />
          </label>
          <label>
            Spécialité
            <input
              name="Specialite"
              value={form.Specialite}
              onChange={changer}
              maxLength={50}
              required
            />
          </label>
        </div>
      )}
      {!enEdition && (
        <label>
          Spécialité
          <input
            name="Specialite"
            value={form.Specialite}
            onChange={changer}
            maxLength={50}
            required
            autoFocus
          />
        </label>
      )}
      <div className="ligne">
        <label>
          Nom
          <input
            name="Nom"
            value={form.Nom}
            onChange={changer}
            maxLength={50}
            required
            pattern="[^0-9]*"
            title="Le nom ne doit pas contenir de chiffre."
          />
        </label>
        <label>
          Prénom
          <input
            name="Prenom"
            value={form.Prenom}
            onChange={changer}
            maxLength={50}
            required
            pattern="[^0-9]*"
            title="Le prénom ne doit pas contenir de chiffre."
          />
        </label>
      </div>
      <label>
        Téléphone
        <input name="Tel" type="tel" value={form.Tel} onChange={changer} maxLength={20} pattern="[0-9+\-\s()]*" title="Le téléphone ne doit contenir que des chiffres, espaces ou les symboles + - ( )." />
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
