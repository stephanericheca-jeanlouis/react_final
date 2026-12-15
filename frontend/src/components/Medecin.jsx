import { useState, useEffect, useCallback } from 'react'
import Affiche from './Affiche'
import Actions from './Actions'
import Pagination from './Pagination'
import Modal from './Modal'
import ConfirmerSuppression from './ConfirmerSuppression'
import MedecinForm from './MedecinForm'

async function lireErreur(res) {
  const corps = await res.json().catch(() => null)
  const texte = corps?.error || `Erreur ${res.status}`
  if (/foreign key/i.test(texte)) return "Ce médecin est lié à des consultations ; elles doivent d'abord être réaffectées."
  return texte
}

function Medecin({ apiUrl }) {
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
    return fetch(apiUrl + '/medecins')
      .then(res => { if (!res.ok) throw new Error(); return res.json() })
      .then(json => { setData(json); setErreurListe('') })
      .catch(() => setErreurListe("Impossible de charger les médecins. Vérifiez que le serveur est démarré."))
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
  const ouvrirEdition = m => { setEnEdition(m); setErreurAction(''); setFormOuvert(true) }

  const fermer = useCallback(() => {
    if (envoi) return
    setFormOuvert(false); setEnEdition(null); setASupprimer(null); setErreurAction('')
  }, [envoi])

  const enregistrer = async valeurs => {
    setEnvoi(true); setErreurAction('')
    try {
      const res = await fetch(
        enEdition ? `${apiUrl}/medecins/${enEdition.Code_Med}` : `${apiUrl}/medecins`,
        { method: enEdition ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(valeurs) }
      )
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces(enEdition ? 'Médecin modifié avec succès.' : 'Médecin ajouté avec succès.')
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
      const res = await fetch(`${apiUrl}/medecins/${aSupprimer.Code_Med}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces('Médecin supprimé.'); setASupprimer(null)
      await charger()
    } catch (err) {
      setErreurAction(err.message === 'Failed to fetch' ? 'Le serveur ne répond pas.' : err.message)
    } finally { setEnvoi(false) }
  }

  return (
    <div className="container">
      <div className="titre">
        <h1>Médecins</h1>
        <button className="btn-ajout" title="Ajouter" aria-label="Ajouter un médecin" onClick={ouvrirAjout}>+</button>
      </div>
      <Affiche limit={limit} setLimit={setLimit} setPage={setPage} />

      {succes && <p className="message succes">{succes}</p>}
      {erreurListe && <p className="message erreur">{erreurListe}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Code</th><th>Nom</th><th>Prénom</th><th>Spécialité</th><th>Téléphone</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map(m => (
              <tr key={m.Code_Med}>
                <td>{m.Code_Med}</td>
                <td>{m.Nom}</td>
                <td>{m.Prenom}</td>
                <td>{m.Specialite}</td>
                <td>{m.Tel}</td>
                <Actions onEdit={() => ouvrirEdition(m)} onDelete={() => { setErreurAction(''); setASupprimer(m) }} />
              </tr>
            ))}
            {!chargement && !erreurListe && data.length === 0 && (
              <tr><td colSpan={6} className="vide">Aucun médecin enregistré.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination page={pageCourante} totalPages={totalPages} setPage={setPage} />

      {formOuvert && (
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

      {aSupprimer && (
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
