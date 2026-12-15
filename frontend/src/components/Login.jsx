import { useState } from 'react'
import { useNavigate, useLocation, Navigate } from 'react-router'
import { useAuth } from '../context/useAuth'

function Login({ apiUrl }) {
  const { utilisateur, connecter } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const retour = location.state?.retour || '/'

  const [form, setForm] = useState({ nomUtilisateur: '', motPasse: '' })
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')

  if (utilisateur) return <Navigate to={retour} replace />

  const changer = e => setForm({ ...form, [e.target.name]: e.target.value })

  const soumettre = async e => {
    e.preventDefault()
    setEnvoi(true)
    setErreur('')
    try {
      const res = await fetch(apiUrl + '/utilisateurs/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nomUtilisateur: form.nomUtilisateur.trim(),
          motPasse: form.motPasse
        })
      })
      const corps = await res.json().catch(() => null)
      if (!res.ok) throw new Error(corps?.error || `Erreur ${res.status}`)
      connecter(corps.utilisateur)
      navigate(retour, { replace: true })
    } catch (err) {
      setErreur(err.message === 'Failed to fetch' ? 'Le serveur ne répond pas.' : err.message)
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div className="login-page">
      <form className="login-carte formulaire" onSubmit={soumettre}>
        <h1>Connexion</h1>
        <p className="login-sous-titre">Accédez à Gestion Hôpital avec votre compte.</p>

        <label>
          Nom d'utilisateur
          <input
            name="nomUtilisateur"
            value={form.nomUtilisateur}
            onChange={changer}
            autoComplete="username"
            autoFocus
            required
          />
        </label>
        <label>
          Mot de passe
          <input
            name="motPasse"
            type="password"
            value={form.motPasse}
            onChange={changer}
            autoComplete="current-password"
            required
          />
        </label>

        {erreur && <p className="message erreur">{erreur}</p>}

        <div className="boutons">
          <button type="submit" className="btn-principal" disabled={envoi}>
            {envoi ? 'Connexion...' : 'Se connecter'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default Login
