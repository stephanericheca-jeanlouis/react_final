import { useState, useEffect, useCallback } from 'react'
import Affiche from './Affiche'
import Actions from './Actions'
import Pagination from './Pagination'
import Modal from './Modal'
import ConfirmerSuppression from './ConfirmerSuppression'
import UtilisateurForm from './UtilisateurForm'

async function lireErreur(res) {
  const corps = await res.json().catch(() => null)
  return corps?.error || `Erreur ${res.status}`
}

function Utilisateur({ apiUrl }) {
  const [data, setData] = useState([])
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(5)
  const [chargement, setChargement] = useState(true)
  const [erreurListe, setErreurListe] = useState('')

  const [formOuvert, setFormOuvert] = useState(false)
  const [enEdition, setEnEdition] = useState(null)
  const [aSupprimer, setASupprimer] = useState(null)
  const [envoi, setEnvoi] = useState(false)
  const [erreurAction, setErreurAction] = useState('')
  const [succes, setSucces] = useState('')

  const charger = useCallback(() => {
    return fetch(apiUrl + "/utilisateurs")
      .then(res => { if (!res.ok) throw new Error(); return res.json() })
      .then(json => { setData(json); setErreurListe('') })
      .catch(() => setErreurListe("Impossible de charger les utilisateurs. Vérifiez que le serveur est démarré."))
      .finally(() => setChargement(false))
  }, [apiUrl])

  useEffect(() => { charger() }, [charger])

  useEffect(() => {
    if (!succes) return
    const t = setTimeout(() => setSucces(''), 3500)
    return () => clearTimeout(t)
  }, [succes])

  const totalPages = Math.max(1, Math.ceil(data.length / limit))
  const pageCourante = Math.min(page, totalPages)
  const paginated = data.slice((pageCourante - 1) * limit, pageCourante * limit)

  const ouvrirAjout = () => { setEnEdition(null); setErreurAction(''); setFormOuvert(true) }
  const ouvrirEdition = u => { setEnEdition(u); setErreurAction(''); setFormOuvert(true) }

  const fermer = useCallback(() => {
    if (envoi) return
    setFormOuvert(false); setEnEdition(null); setASupprimer(null); setErreurAction('')
  }, [envoi])

  const enregistrer = async valeurs => {
    setEnvoi(true); setErreurAction('')
    try {
      const res = await fetch(
        enEdition ? `${apiUrl}/utilisateurs/${enEdition.Id_Utilisateur}` : `${apiUrl}/utilisateurs`,
        { method: enEdition ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(valeurs) }
      )
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces(enEdition ? 'Utilisateur modifié avec succès.' : 'Utilisateur ajouté avec succès.')
      setFormOuvert(false); setEnEdition(null)
      if (!enEdition) setPage(1)
      await charger()
    } catch (err) {
      setErreurAction(err.message === 'Failed to fetch' ? 'Le serveur ne répond pas.' : err.message)
    } finally { setEnvoi(false) }
  }

  const supprimer = async () => {
    setEnvoi(true); setErreurAction('')
    try {
      const res = await fetch(`${apiUrl}/utilisateurs/${aSupprimer.Id_Utilisateur}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces('Utilisateur supprimé.'); setASupprimer(null)
      await charger()
    } catch (err) {
      setErreurAction(err.message === 'Failed to fetch' ? 'Le serveur ne répond pas.' : err.message)
    } finally { setEnvoi(false) }
  }

  return (
    <div className="container">
      <div className="titre">
        <h1>Utilisateurs</h1>
        <button className="btn-ajout" title="Ajouter" aria-label="Ajouter un utilisateur" onClick={ouvrirAjout}>+</button>
      </div>
      <Affiche limit={limit} setLimit={setLimit} setPage={setPage} />

      {succes && <p className="message succes">{succes}</p>}
      {erreurListe && <p className="message erreur">{erreurListe}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th><th>Nom d'utilisateur</th><th>Role</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((u, i) => (
              <tr key={u.Id_Utilisateur}>
                <td>{(pageCourante - 1) * limit + i + 1}</td>
                <td>{u.nomUtilisateur}</td>
                <td>{u.role}</td>
                <Actions onEdit={() => ouvrirEdition(u)} onDelete={() => { setErreurAction(''); setASupprimer(u) }} />
              </tr>
            ))}
            {!chargement && !erreurListe && data.length === 0 && (
              <tr><td colSpan={4} className="vide">Aucun utilisateur enregistré.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination page={pageCourante} totalPages={totalPages} setPage={setPage} />

      {formOuvert && (
        <Modal titre={enEdition ? "Modifier l'utilisateur" : 'Nouvel utilisateur'} onClose={fermer}>
          <UtilisateurForm
            key={enEdition ? enEdition.Id_Utilisateur : 'nouveau'}
            utilisateur={enEdition}
            envoi={envoi}
            erreur={erreurAction}
            onSubmit={enregistrer}
            onCancel={fermer}
          />
        </Modal>
      )}

      {aSupprimer && (
        <ConfirmerSuppression
          titre="Supprimer l'utilisateur"
          description={<>Voulez-vous vraiment supprimer <strong>{aSupprimer.nomUtilisateur}</strong> ?</>}
          envoi={envoi}
          erreur={erreurAction}
          onCancel={fermer}
          onConfirm={supprimer}
        />
      )}
    </div>
  )
}

export default Utilisateur
