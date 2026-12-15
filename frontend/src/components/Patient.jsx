import { useState, useEffect, useCallback } from 'react'
import Affiche from './Affiche'
import Actions from './Actions'
import Pagination from './Pagination'
import Modal from './Modal'
import PatientForm from './PatientForm'
import { formatDate } from '../formatDate'

async function lireErreur(res) {
  const corps = await res.json().catch(() => null)
  const texte = corps?.error || `Erreur ${res.status}`
  if (/foreign key/i.test(texte)) return "Ce patient a des consultations enregistrées, il ne peut pas être supprimé."
  return texte
}

function Patient({ apiUrl }) {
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
    return fetch(apiUrl + "/patients")
      .then(res => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then(json => {
        setData(json)
        setErreurListe('')
      })
      .catch(() => setErreurListe("Impossible de charger les patients. Vérifiez que le serveur est démarré."))
      .finally(() => setChargement(false))
  }, [apiUrl])

  useEffect(() => {
    charger()
  }, [charger])

  useEffect(() => {
    if (!succes) return
    const t = setTimeout(() => setSucces(''), 3500)
    return () => clearTimeout(t)
  }, [succes])

  const totalPages = Math.max(1, Math.ceil(data.length / limit))
  const pageCourante = Math.min(page, totalPages)
  const paginated = data.slice((pageCourante - 1) * limit, pageCourante * limit)

  const ouvrirAjout = () => {
    setEnEdition(null)
    setErreurAction('')
    setFormOuvert(true)
  }

  const ouvrirEdition = patient => {
    setEnEdition(patient)
    setErreurAction('')
    setFormOuvert(true)
  }

  const fermer = useCallback(() => {
    if (envoi) return
    setFormOuvert(false)
    setEnEdition(null)
    setASupprimer(null)
    setErreurAction('')
  }, [envoi])

  const enregistrer = async valeurs => {
    setEnvoi(true)
    setErreurAction('')
    try {
      const res = await fetch(
        enEdition ? `${apiUrl}/patients/${enEdition.Id_Patient}` : `${apiUrl}/patients`,
        {
          method: enEdition ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(valeurs)
        }
      )
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces(enEdition ? 'Patient modifié avec succès.' : 'Patient ajouté avec succès.')
      setFormOuvert(false)
      setEnEdition(null)
      if (!enEdition) setPage(1)
      await charger()
    } catch (err) {
      setErreurAction(err.message === 'Failed to fetch' ? 'Le serveur ne répond pas.' : err.message)
    } finally {
      setEnvoi(false)
    }
  }

  const supprimer = async () => {
    setEnvoi(true)
    setErreurAction('')
    try {
      const res = await fetch(`${apiUrl}/patients/${aSupprimer.Id_Patient}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces('Patient supprimé.')
      setASupprimer(null)
      await charger()
    } catch (err) {
      setErreurAction(err.message === 'Failed to fetch' ? 'Le serveur ne répond pas.' : err.message)
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div className="container">
      <div className="titre">
        <h1>Patients</h1>
        <button className="btn-ajout" title="Ajouter" aria-label="Ajouter un patient" onClick={ouvrirAjout}>+</button>
      </div>
      <Affiche limit={limit} setLimit={setLimit} setPage={setPage} />

      {succes && <p className="message succes">{succes}</p>}
      {erreurListe && <p className="message erreur">{erreurListe}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Nom</th>
              <th>Prenom</th>
              <th>Sexe</th>
              <th>Tel</th>
              <th>Adresse</th>
              <th>Email</th>
              <th>Date enregistrement</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((p, i) => (
              <tr key={p.Id_Patient}>
                <td>{(pageCourante - 1) * limit + i + 1}</td>
                <td>{p.Nom}</td>
                <td>{p.Prenom}</td>
                <td>{p.Sexe}</td>
                <td>{p.Tel}</td>
                <td>{p.Adresse}</td>
                <td>{p.Email}</td>
                <td>{formatDate(p.Date_enregistrement)}</td>
                <Actions
                  onEdit={() => ouvrirEdition(p)}
                  onDelete={() => { setErreurAction(''); setASupprimer(p) }}
                />
              </tr>
            ))}
            {!chargement && !erreurListe && data.length === 0 && (
              <tr>
                <td colSpan={9} className="vide">Aucun patient enregistré.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination page={pageCourante} totalPages={totalPages} setPage={setPage} />

      {formOuvert && (
        <Modal titre={enEdition ? 'Modifier le patient' : 'Nouveau patient'} onClose={fermer}>
          <PatientForm
            key={enEdition ? enEdition.Id_Patient : 'nouveau'}
            patient={enEdition}
            envoi={envoi}
            erreur={erreurAction}
            onSubmit={enregistrer}
            onCancel={fermer}
          />
        </Modal>
      )}

      {aSupprimer && (
        <Modal titre="Supprimer le patient" onClose={fermer}>
          <p className="confirmation">
            Voulez-vous vraiment supprimer <strong>{aSupprimer.Prenom} {aSupprimer.Nom}</strong> ?
            Cette action est définitive.
          </p>
          {erreurAction && <p className="message erreur">{erreurAction}</p>}
          <div className="boutons">
            <button className="btn-secondaire" onClick={fermer} disabled={envoi}>Annuler</button>
            <button className="btn-danger" onClick={supprimer} disabled={envoi}>
              {envoi ? 'Suppression...' : 'Supprimer'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default Patient
