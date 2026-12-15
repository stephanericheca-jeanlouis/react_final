import { useState, useEffect, useCallback } from 'react'
import { apiFetch } from '../api'
import { useAuth } from '../context/useAuth'
import { peutEcrire } from '../droits'
import { useTable } from '../useTable'
import Affiche from './Affiche'
import Actions from './Actions'
import Pagination from './Pagination'
import Modal from './Modal'
import ConfirmerSuppression from './ConfirmerSuppression'
import UtilisateurForm from './UtilisateurForm'
import Recherche from './Recherche'
import Tete from './Tete'

async function lireErreur(res) {
  const corps = await res.json().catch(() => null)
  return corps?.error || `Erreur ${res.status}`
}

function Utilisateur() {
  const { utilisateur } = useAuth()
  const peutModifier = peutEcrire('utilisateur', utilisateur?.role)

  const [data, setData] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreurListe, setErreurListe] = useState('')

  const [formOuvert, setFormOuvert] = useState(false)
  const [enEdition, setEnEdition] = useState(null)
  const [aSupprimer, setASupprimer] = useState(null)
  const [envoi, setEnvoi] = useState(false)
  const [erreurAction, setErreurAction] = useState('')
  const [succes, setSucces] = useState('')

  const t = useTable(data, { champsRecherche: ['nomUtilisateur', 'role'] })

  const charger = useCallback(() => {
    return apiFetch('/utilisateurs')
      .then(res => { if (!res.ok) throw new Error(); return res.json() })
      .then(json => { setData(json); setErreurListe('') })
      .catch(() => setErreurListe("Impossible de charger les utilisateurs. Vérifiez que le serveur est démarré."))
      .finally(() => setChargement(false))
  }, [])

  useEffect(() => { charger() }, [charger])

  useEffect(() => {
    if (!succes) return
    const id = setTimeout(() => setSucces(''), 3500)
    return () => clearTimeout(id)
  }, [succes])

  const ouvrirAjout = () => { setEnEdition(null); setErreurAction(''); setFormOuvert(true) }
  const ouvrirEdition = u => { setEnEdition(u); setErreurAction(''); setFormOuvert(true) }
  const fermer = useCallback(() => {
    if (envoi) return
    setFormOuvert(false); setEnEdition(null); setASupprimer(null); setErreurAction('')
  }, [envoi])

  const enregistrer = async valeurs => {
    setEnvoi(true); setErreurAction('')
    try {
      const res = await apiFetch(enEdition ? `/utilisateurs/${enEdition.Id_Utilisateur}` : '/utilisateurs',
        { method: enEdition ? 'PUT' : 'POST', body: JSON.stringify(valeurs) })
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces(enEdition ? 'Utilisateur modifié avec succès.' : 'Utilisateur ajouté avec succès.')
      setFormOuvert(false); setEnEdition(null)
      if (!enEdition) t.setPage(1)
      await charger()
    } catch (err) {
      setErreurAction(err.message === 'Failed to fetch' ? 'Le serveur ne répond pas.' : err.message)
    } finally { setEnvoi(false) }
  }

  const supprimer = async () => {
    setEnvoi(true); setErreurAction('')
    try {
      const res = await apiFetch(`/utilisateurs/${aSupprimer.Id_Utilisateur}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces('Utilisateur supprimé.'); setASupprimer(null)
      await charger()
    } catch (err) {
      setErreurAction(err.message === 'Failed to fetch' ? 'Le serveur ne répond pas.' : err.message)
    } finally { setEnvoi(false) }
  }

  const nbColonnes = peutModifier ? 4 : 3

  return (
    <div className="container">
      <div className="titre">
        <h1>Utilisateurs</h1>
        {peutModifier && <button className="btn-ajout" title="Ajouter" aria-label="Ajouter un utilisateur" onClick={ouvrirAjout}>+</button>}
      </div>
      <Recherche valeur={t.recherche} onChange={t.setRecherche} placeholder="Rechercher par nom ou rôle..." />
      <Affiche limit={t.limit} setLimit={t.setLimit} setPage={t.setPage} />

      {succes && <p className="message succes">{succes}</p>}
      {erreurListe && <p className="message erreur">{erreurListe}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <Tete cle="nomUtilisateur" label="Nom d'utilisateur" tri={t.tri} setTri={t.setTri} />
              <Tete cle="role" label="Rôle" tri={t.tri} setTri={t.setTri} />
              {peutModifier && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {t.visible.map((u, i) => (
              <tr key={u.Id_Utilisateur}>
                <td>{(t.pageCourante - 1) * t.limit + i + 1}</td>
                <td>{u.nomUtilisateur}</td>
                <td>{u.role}</td>
                {peutModifier && (
                  <Actions onEdit={() => ouvrirEdition(u)} onDelete={() => { setErreurAction(''); setASupprimer(u) }} />
                )}
              </tr>
            ))}
            {!chargement && !erreurListe && t.taille === 0 && (
              <tr><td colSpan={nbColonnes} className="vide">
                {t.recherche ? 'Aucun résultat pour cette recherche.' : 'Aucun utilisateur enregistré.'}
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination page={t.pageCourante} totalPages={t.totalPages} setPage={t.setPage} />

      {formOuvert && peutModifier && (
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

      {aSupprimer && peutModifier && (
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
