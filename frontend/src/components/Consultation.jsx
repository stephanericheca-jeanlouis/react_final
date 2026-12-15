import { useState, useEffect, useCallback } from 'react'
import Affiche from './Affiche'
import Actions from './Actions'
import Pagination from './Pagination'
import Modal from './Modal'
import ConfirmerSuppression from './ConfirmerSuppression'
import ConsultationForm from './ConsultationForm'
import { formatDate } from '../formatDate'

async function lireErreur(res) {
  const corps = await res.json().catch(() => null)
  const texte = corps?.error || `Erreur ${res.status}`
  if (/foreign key/i.test(texte)) return "Cette consultation a des prescriptions, elle ne peut pas être supprimée."
  return texte
}

function Consultation({ apiUrl }) {
  const [data, setData] = useState([])
  const [patients, setPatients] = useState([])
  const [medecins, setMedecins] = useState([])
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
    return fetch(apiUrl + "/consultations")
      .then(res => { if (!res.ok) throw new Error(); return res.json() })
      .then(json => { setData(json); setErreurListe('') })
      .catch(() => setErreurListe("Impossible de charger les consultations. Vérifiez que le serveur est démarré."))
      .finally(() => setChargement(false))
  }, [apiUrl])

  useEffect(() => {
    charger()
    fetch(apiUrl + "/patients")
      .then(res => res.ok ? res.json() : [])
      .then(setPatients)
      .catch(() => setPatients([]))
    fetch(apiUrl + "/medecins")
      .then(res => res.ok ? res.json() : [])
      .then(setMedecins)
      .catch(() => setMedecins([]))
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
  const ouvrirEdition = c => { setEnEdition(c); setErreurAction(''); setFormOuvert(true) }

  const fermer = useCallback(() => {
    if (envoi) return
    setFormOuvert(false); setEnEdition(null); setASupprimer(null); setErreurAction('')
  }, [envoi])

  const enregistrer = async valeurs => {
    setEnvoi(true); setErreurAction('')
    try {
      const res = await fetch(
        enEdition ? `${apiUrl}/consultations/${enEdition.no_Consultation}` : `${apiUrl}/consultations`,
        { method: enEdition ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(valeurs) }
      )
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces(enEdition ? 'Consultation modifiée avec succès.' : 'Consultation ajoutée avec succès.')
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
      const res = await fetch(`${apiUrl}/consultations/${aSupprimer.no_Consultation}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces('Consultation supprimée.'); setASupprimer(null)
      await charger()
    } catch (err) {
      setErreurAction(err.message === 'Failed to fetch' ? 'Le serveur ne répond pas.' : err.message)
    } finally { setEnvoi(false) }
  }

  return (
    <div className="container">
      <div className="titre">
        <h1>Consultations</h1>
        <button className="btn-ajout" title="Ajouter" aria-label="Ajouter une consultation" onClick={ouvrirAjout}>+</button>
      </div>
      <Affiche limit={limit} setLimit={setLimit} setPage={setPage} />

      {succes && <p className="message succes">{succes}</p>}
      {erreurListe && <p className="message erreur">{erreurListe}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th><th>Patient</th><th>Médecin</th><th>Spécialité</th><th>Téléphone</th>
              <th>Poids</th><th>Taille</th><th>Diagnostique</th>
              <th>Date Consultation</th><th>Frais</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((c, i) => (
              <tr key={c.no_Consultation}>
                <td>{(pageCourante - 1) * limit + i + 1}</td>
                <td>{c.Nom} {c.Prenom}</td>
                <td>{c.Nom_medecin ? `${c.Nom_medecin} ${c.Prenom_medecin}` : c.Nom_Prenom_medecin || '—'}</td>
                <td>{c.Specialite_medecin || '—'}</td>
                <td>{c.Telephone}</td>
                <td>{c.Poids}</td>
                <td>{c.Taille_cm}</td>
                <td>{c.Diagnostique}</td>
                <td>{formatDate(c.Date_Consultation)}</td>
                <td>{c.Frais != null ? Number(c.Frais).toFixed(2) : '—'}</td>
                <Actions onEdit={() => ouvrirEdition(c)} onDelete={() => { setErreurAction(''); setASupprimer(c) }} />
              </tr>
            ))}
            {!chargement && !erreurListe && data.length === 0 && (
              <tr><td colSpan={11} className="vide">Aucune consultation enregistrée.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination page={pageCourante} totalPages={totalPages} setPage={setPage} />

      {formOuvert && (
        <Modal titre={enEdition ? 'Modifier la consultation' : 'Nouvelle consultation'} onClose={fermer}>
          <ConsultationForm
            key={enEdition ? enEdition.no_Consultation : 'nouveau'}
            consultation={enEdition}
            patients={patients}
            medecins={medecins}
            envoi={envoi}
            erreur={erreurAction}
            onSubmit={enregistrer}
            onCancel={fermer}
          />
        </Modal>
      )}

      {aSupprimer && (
        <ConfirmerSuppression
          titre="Supprimer la consultation"
          description={<>Voulez-vous vraiment supprimer la consultation n°<strong>{aSupprimer.no_Consultation}</strong> de <strong>{aSupprimer.Nom} {aSupprimer.Prenom}</strong> ?</>}
          envoi={envoi}
          erreur={erreurAction}
          onCancel={fermer}
          onConfirm={supprimer}
        />
      )}
    </div>
  )
}

export default Consultation
