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
import MedecinForm from './MedecinForm'
import Recherche from './Recherche'
import Tete from './Tete'

async function lireErreur(res) {
  const corps = await res.json().catch(() => null)
  const texte = corps?.error || `Erreur ${res.status}`
  if (/foreign key/i.test(texte)) return "Ce médecin est lié à des consultations ; elles doivent d'abord être réaffectées."
  return texte
}

function Medecin() {
  const { utilisateur } = useAuth()
  const peutModifier = peutEcrire('medecin', utilisateur?.role)

  const [data, setData] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreurListe, setErreurListe] = useState('')

  const [formOuvert, setFormOuvert] = useState(false)
  const [enEdition, setEnEdition] = useState(null)
  const [aSupprimer, setASupprimer] = useState(null)
  const [envoi, setEnvoi] = useState(false)
  const [erreurAction, setErreurAction] = useState('')
  const [succes, setSucces] = useState('')

  const t = useTable(data, { champsRecherche: ['Code_Med', 'Nom', 'Prenom', 'Specialite'] })

  const charger = useCallback(() => {
    return apiFetch('/medecins')
      .then(res => { if (!res.ok) throw new Error(); return res.json() })
      .then(json => { setData(json); setErreurListe('') })
      .catch(() => setErreurListe("Impossible de charger les médecins. Vérifiez que le serveur est démarré."))
      .finally(() => setChargement(false))
  }, [])

  useEffect(() => { charger() }, [charger])

  useEffect(() => {
    if (!succes) return
    const id = setTimeout(() => setSucces(''), 3500)
    return () => clearTimeout(id)
  }, [succes])

  const ouvrirAjout = () => { setEnEdition(null); setErreurAction(''); setFormOuvert(true) }
  const ouvrirEdition = m => { setEnEdition(m); setErreurAction(''); setFormOuvert(true) }
  const fermer = useCallback(() => {
    if (envoi) return
    setFormOuvert(false); setEnEdition(null); setASupprimer(null); setErreurAction('')
  }, [envoi])

  const enregistrer = async valeurs => {
    setEnvoi(true); setErreurAction('')
    try {
      const res = await apiFetch(enEdition ? `/medecins/${enEdition.Code_Med}` : '/medecins',
        { method: enEdition ? 'PUT' : 'POST', body: JSON.stringify(valeurs) })
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces(enEdition ? 'Médecin modifié avec succès.' : 'Médecin ajouté avec succès.')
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
      const res = await apiFetch(`/medecins/${aSupprimer.Code_Med}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces('Médecin supprimé.'); setASupprimer(null)
      await charger()
    } catch (err) {
      setErreurAction(err.message === 'Failed to fetch' ? 'Le serveur ne répond pas.' : err.message)
    } finally { setEnvoi(false) }
  }

  const nbColonnes = peutModifier ? 6 : 5

  return (
    <div className="container">
      <div className="titre">
        <h1>Médecins</h1>
        {peutModifier && <button className="btn-ajout" title="Ajouter" aria-label="Ajouter un médecin" onClick={ouvrirAjout}>+</button>}
      </div>
      <Recherche valeur={t.recherche} onChange={t.setRecherche} placeholder="Rechercher par code, nom, spécialité..." />
      <Affiche limit={t.limit} setLimit={t.setLimit} setPage={t.setPage} />

      {succes && <p className="message succes">{succes}</p>}
      {erreurListe && <p className="message erreur">{erreurListe}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <Tete cle="Code_Med" label="Code" tri={t.tri} setTri={t.setTri} />
              <Tete cle="Nom" label="Nom" tri={t.tri} setTri={t.setTri} />
              <Tete cle="Prenom" label="Prénom" tri={t.tri} setTri={t.setTri} />
              <Tete cle="Specialite" label="Spécialité" tri={t.tri} setTri={t.setTri} />
              <Tete cle="Tel" label="Téléphone" tri={t.tri} setTri={t.setTri} />
              {peutModifier && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {t.visible.map(m => (
              <tr key={m.Code_Med}>
                <td>{m.Code_Med}</td>
                <td>{m.Nom}</td>
                <td>{m.Prenom}</td>
                <td>{m.Specialite}</td>
                <td>{m.Tel}</td>
                {peutModifier && (
                  <Actions onEdit={() => ouvrirEdition(m)} onDelete={() => { setErreurAction(''); setASupprimer(m) }} />
                )}
              </tr>
            ))}
            {!chargement && !erreurListe && t.taille === 0 && (
              <tr><td colSpan={nbColonnes} className="vide">
                {t.recherche ? 'Aucun résultat pour cette recherche.' : 'Aucun médecin enregistré.'}
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination page={t.pageCourante} totalPages={t.totalPages} setPage={t.setPage} />

      {formOuvert && peutModifier && (
        <Modal titre={enEdition ? 'Modifier le médecin' : 'Nouveau médecin'} onClose={fermer}>
          <MedecinForm
            key={enEdition ? enEdition.Code_Med : 'nouveau'}
            medecin={enEdition}
            envoi={envoi}
            erreur={erreurAction}
            onSubmit={enregistrer}
            onCancel={fermer}
          />
        </Modal>
      )}

      {aSupprimer && peutModifier && (
        <ConfirmerSuppression
          titre="Supprimer le médecin"
          description={<>Voulez-vous vraiment supprimer <strong>{aSupprimer.Prenom} {aSupprimer.Nom}</strong> ({aSupprimer.Code_Med}) ?</>}
          envoi={envoi}
          erreur={erreurAction}
          onCancel={fermer}
          onConfirm={supprimer}
        />
      )}
    </div>
  )
}

export default Medecin
