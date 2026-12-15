import { useState } from 'react'
import { apiFetch } from '../api'
import { useAuth } from '../context/useAuth'

function Profil() {
  const { utilisateur } = useAuth()
  const [form, setForm] = useState({ ancien: '', nouveau: '', confirmation: '' })
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')
  const [succes, setSucces] = useState('')

  const changer = e => setForm({ ...form, [e.target.name]: e.target.value })

  const soumettre = async e => {
    e.preventDefault()
    setErreur(''); setSucces('')
    if (form.nouveau !== form.confirmation) {
      setErreur('La confirmation ne correspond pas au nouveau mot de passe.')
      return
    }
    if (form.nouveau.length < 6) {
      setErreur('Le nouveau mot de passe doit faire au moins 6 caractères.')
      return
    }
    setEnvoi(true)
    try {
      const res = await apiFetch('/utilisateurs/moi/motpasse', {
        method: 'PUT',
        body: JSON.stringify({ ancienMotPasse: form.ancien, nouveauMotPasse: form.nouveau })
      })
      const corps = await res.json().catch(() => null)
      if (!res.ok) throw new Error(corps?.error || `Erreur ${res.status}`)
      setSucces('Mot de passe changé avec succès.')
      setForm({ ancien: '', nouveau: '', confirmation: '' })
    } catch (err) {
      setErreur(err.message === 'Failed to fetch' ? 'Le serveur ne répond pas.' : err.message)
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div className="container" style={{ width: '560px' }}>
      <div className="titre">
        <h1>Mon profil</h1>
      </div>
      <p style={{ marginTop: 16, color: '#555' }}>
        Connecté comme <strong>{utilisateur?.nomUtilisateur}</strong> ({utilisateur?.role}).
      </p>

      <form className="formulaire" onSubmit={soumettre} style={{ marginTop: 10 }}>
        <label>
          Mot de passe actuel
          <input name="ancien" type="password" value={form.ancien} onChange={changer} autoComplete="current-password" required autoFocus />
        </label>
        <label>
          Nouveau mot de passe
          <input name="nouveau" type="password" value={form.nouveau} onChange={changer} autoComplete="new-password" minLength={6} required />
        </label>
        <label>
          Confirmation
          <input name="confirmation" type="password" value={form.confirmation} onChange={changer} autoComplete="new-password" minLength={6} required />
        </label>

        {erreur && <p className="message erreur">{erreur}</p>}
        {succes && <p className="message succes">{succes}</p>}

        <div className="boutons">
          <button type="submit" className="btn-principal" disabled={envoi}>
            {envoi ? 'Enregistrement...' : 'Changer mon mot de passe'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default Profil
