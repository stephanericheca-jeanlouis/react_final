import { useState, useEffect, useCallback } from 'react'
import Affiche from './Affiche'
import Actions from './Actions'
import Pagination from './Pagination'
import Modal from './Modal'
import ConfirmerSuppression from './ConfirmerSuppression'
import PrescriptionForm from './PrescriptionForm'
import { formatDate } from '../formatDate'

async function lireErreur(res) {
  const corps = await res.json().catch(() => null)
  return corps?.error || `Erreur ${res.status}`
}

function Prescription({ apiUrl }) {
  const [data, setData] = useState([])
  const [consultations, setConsultations] = useState([])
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
    return fetch(apiUrl + "/prescriptions")
      .then(res => { if (!res.ok) throw new Error(); return res.json() })
      .then(json => { setData(json); setErreurListe('') })
      .catch(() => setErreurListe("Impossible de charger les prescriptions. Vérifiez que le serveur est démarré."))
      .finally(() => setChargement(false))
  }, [apiUrl])

  useEffect(() => {
    charger()
    fetch(apiUrl + "/consultations")
      .then(res => res.ok ? res.json() : [])
      .then(setConsultations)
      .catch(() => setConsultations([]))
  }, [apiUrl, charger])

  useEffect(() => {
    if (!succes) return
    const t = setTimeout(() => setSucces(''), 3500)
    return () => clearTimeout(t)
  }, [succes])

  const totalPages = Math.max(1, Math.ceil(data.length / limit))
  const pageCourante = Math.min(page, totalPages)
  const paginated = data.slice((pageCourante - 1) * limit, pageCourante * limit)

  const ouvrirAjout = () => { setEnEdition(null); setErreurAction(''); setFormOuvert(true) }
  const ouvrirEdition = p => { setEnEdition(p); setErreurAction(''); setFormOuvert(true) }

  const fermer = useCallback(() => {
    if (envoi) return
    setFormOuvert(false); setEnEdition(null); setASupprimer(null); setErreurAction('')
  }, [envoi])

  const enregistrer = async valeurs => {
    setEnvoi(true); setErreurAction('')
    try {
      const corps = enEdition
        ? { no_consultation: valeurs.no_consultation, ancienne_prescription: enEdition.prescription, prescription: valeurs.prescription }
        : valeurs
      const res = await fetch(`${apiUrl}/prescriptions`, {
        method: enEdition ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(corps)
      })
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces(enEdition ? 'Prescription modifiée avec succès.' : 'Prescription ajoutée avec succès.')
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
      const res = await fetch(`${apiUrl}/prescriptions`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ no_consultation: aSupprimer.no_consultation, prescription: aSupprimer.prescription })
      })
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces('Prescription supprimée.'); setASupprimer(null)
      await charger()
    } catch (err) {
      setErreurAction(err.message === 'Failed to fetch' ? 'Le serveur ne répond pas.' : err.message)
    } finally { setEnvoi(false) }
  }

  return (
    <div className="container">
      <div className="titre">
        <h1>Prescriptions</h1>
        <button className="btn-ajout" title="Ajouter" aria-label="Ajouter une prescription" onClick={ouvrirAjout}>+</button>
      </div>
      <Affiche limit={limit} setLimit={setLimit} setPage={setPage} />

      {succes && <p className="message succes">{succes}</p>}
      {erreurListe && <p className="message erreur">{erreurListe}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th><th>Patient</th><th>Medecin</th><th>Diagnostique</th>
              <th>Prescription</th><th>Date Consultation</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((p, i) => (
              <tr key={`${p.no_consultation}-${p.prescription}`}>
                <td>{(pageCourante - 1) * limit + i + 1}</td>
                <td>{p.Nom} {p.Prenom}</td>
                <td>{p.Nom_medecin ? `${p.Nom_medecin} ${p.Prenom_medecin}` : p.Nom_Prenom_medecin || '—'}</td>
                <td>{p.Diagnostique}</td>
                <td>{p.prescription}</td>
                <td>{formatDate(p.Date_Consultation)}</td>
                <Actions onEdit={() => ouvrirEdition(p)} onDelete={() => { setErreurAction(''); setASupprimer(p) }} />
              </tr>
            ))}
            {!chargement && !erreurListe && data.length === 0 && (
              <tr><td colSpan={7} className="vide">Aucune prescription enregistrée.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination page={pageCourante} totalPages={totalPages} setPage={setPage} />

      {formOuvert && (
        <Modal titre={enEdition ? 'Modifier la prescription' : 'Nouvelle prescription'} onClose={fermer}>
          <PrescriptionForm
            key={enEdition ? `${enEdition.no_consultation}-${enEdition.prescription}` : 'nouveau'}
            prescription={enEdition}
            consultations={consultations}
            envoi={envoi}
            erreur={erreurAction}
            onSubmit={enregistrer}
            onCancel={fermer}
          />
        </Modal>
      )}

      {aSupprimer && (
        <ConfirmerSuppression
          titre="Supprimer la prescription"
          description={<>Voulez-vous vraiment supprimer la prescription « <strong>{aSupprimer.prescription}</strong> » ?</>}
          envoi={envoi}
          erreur={erreurAction}
          onCancel={fermer}
          onConfirm={supprimer}
        />
      )}
    </div>
  )
}

export default Prescription
