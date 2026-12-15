import { useState } from 'react'

function UtilisateurForm({ utilisateur, envoi, erreur, onSubmit, onCancel }) {
  const enEdition = Boolean(utilisateur)
  const [form, setForm] = useState(() => ({
    nomUtilisateur: utilisateur?.nomUtilisateur ?? '',
    motPasse: '',
    role: utilisateur?.role ?? ''
  }))

  const changer = e => setForm({ ...form, [e.target.name]: e.target.value })

  const soumettre = e => {
    e.preventDefault()
    onSubmit({
      nomUtilisateur: form.nomUtilisateur.trim(),
      motPasse: form.motPasse,
      role: form.role.trim()
    })
  }

  return (
    <form className="formulaire" onSubmit={soumettre}>
      <label>
        Nom d'utilisateur
        <input name="nomUtilisateur" value={form.nomUtilisateur} onChange={changer} maxLength={50} required autoFocus />
      </label>
      <label>
        Mot de passe {enEdition && <small className="aide">(laisser vide pour ne pas changer)</small>}
        <input
          name="motPasse"
          type="password"
          value={form.motPasse}
          onChange={changer}
          maxLength={100}
          required={!enEdition}
          autoComplete="new-password"
        />
      </label>
      <label>
        Rôle
        <select name="role" value={form.role} onChange={changer} required>
          <option value="">Choisir un rôle</option>
          <option value="admin">admin</option>
          <option value="medecin">medecin</option>
          <option value="secretaire">secretaire</option>
        </select>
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

export default UtilisateurForm
