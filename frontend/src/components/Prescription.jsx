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
import PrescriptionForm from './PrescriptionForm'
import Recherche from './Recherche'
import Tete from './Tete'
import { formatDate } from '../formatDate'

async function lireErreur(res) {
  const corps = await res.json().catch(() => null)
  return corps?.error || `Erreur ${res.status}`
}

function Prescription() {
  const { utilisateur } = useAuth()
  const peutModifier = peutEcrire('prescription', utilisateur?.role)

  const [data, setData] = useState([])
  const [consultations, setConsultations] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreurListe, setErreurListe] = useState('')

  const [formOuvert, setFormOuvert] = useState(false)
  const [enEdition, setEnEdition] = useState(null)
  const [aSupprimer, setASupprimer] = useState(null)
  const [envoi, setEnvoi] = useState(false)
  const [erreurAction, setErreurAction] = useState('')
  const [succes, setSucces] = useState('')

  const enrichi = data.map(p => ({
    ...p,
    recherche_patient: `${p.Nom || ''} ${p.Prenom || ''}`.trim(),
    recherche_medecin: p.Nom_medecin ? `${p.Nom_medecin} ${p.Prenom_medecin}` : p.Nom_Prenom_medecin || ''
  }))
  const t = useTable(enrichi, {
    champsRecherche: ['recherche_patient', 'recherche_medecin', 'prescription', 'Diagnostique', 'Date_Consultation']
  })

  const charger = useCallback(() => {
    return apiFetch('/prescriptions')
      .then(res => { if (!res.ok) throw new Error(); return res.json() })
      .then(json => { setData(json); setErreurListe('') })
      .catch(() => setErreurListe("Impossible de charger les prescriptions. Vérifiez que le serveur est démarré."))
      .finally(() => setChargement(false))
  }, [])

  useEffect(() => {
    charger()
    apiFetch('/consultations').then(r => r.ok ? r.json() : []).then(setConsultations).catch(() => setConsultations([]))
  }, [charger])

  useEffect(() => {
    if (!succes) return
    const id = setTimeout(() => setSucces(''), 3500)
    return () => clearTimeout(id)
  }, [succes])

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
      const res = await apiFetch('/prescriptions', {
        method: enEdition ? 'PUT' : 'POST', body: JSON.stringify(corps)
      })
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces(enEdition ? 'Prescription modifiée avec succès.' : 'Prescription ajoutée avec succès.')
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
      const res = await apiFetch('/prescriptions', {
        method: 'DELETE',
        body: JSON.stringify({ no_consultation: aSupprimer.no_consultation, prescription: aSupprimer.prescription })
      })
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces('Prescription supprimée.'); setASupprimer(null)
      await charger()
    } catch (err) {
      setErreurAction(err.message === 'Failed to fetch' ? 'Le serveur ne répond pas.' : err.message)
    } finally { setEnvoi(false) }
  }

  const nbColonnes = peutModifier ? 7 : 6

  return (
    <div className="container">
      <div className="titre">
        <h1>Prescriptions</h1>
        {peutModifier && <button className="btn-ajout" title="Ajouter" aria-label="Ajouter une prescription" onClick={ouvrirAjout}>+</button>}
      </div>
      <Recherche valeur={t.recherche} onChange={t.setRecherche} placeholder="Rechercher par patient, médecin, texte, date..." />
      <Affiche limit={t.limit} setLimit={t.setLimit} setPage={t.setPage} />

      {succes && <p className="message succes">{succes}</p>}
      {erreurListe && <p className="message erreur">{erreurListe}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <Tete cle="recherche_patient" label="Patient" tri={t.tri} setTri={t.setTri} />
              <Tete cle="recherche_medecin" label="Médecin" tri={t.tri} setTri={t.setTri} />
              <Tete cle="Diagnostique" label="Diagnostique" tri={t.tri} setTri={t.setTri} />
              <Tete cle="prescription" label="Prescription" tri={t.tri} setTri={t.setTri} />
              <Tete cle="Date_Consultation" label="Date" tri={t.tri} setTri={t.setTri} />
              {peutModifier && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {t.visible.map((p, i) => (
              <tr key={`${p.no_consultation}-${p.prescription}`}>
                <td>{(t.pageCourante - 1) * t.limit + i + 1}</td>
                <td>{p.Nom} {p.Prenom}</td>
                <td>{p.Nom_medecin ? `${p.Nom_medecin} ${p.Prenom_medecin}` : p.Nom_Prenom_medecin || '—'}</td>
                <td>{p.Diagnostique}</td>
                <td>{p.prescription}</td>
                <td>{formatDate(p.Date_Consultation)}</td>
                {peutModifier && (
                  <Actions onEdit={() => ouvrirEdition(p)} onDelete={() => { setErreurAction(''); setASupprimer(p) }} />
                )}
              </tr>
            ))}
            {!chargement && !erreurListe && t.taille === 0 && (
              <tr><td colSpan={nbColonnes} className="vide">
                {t.recherche ? 'Aucun résultat pour cette recherche.' : 'Aucune prescription enregistrée.'}
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination page={t.pageCourante} totalPages={t.totalPages} setPage={t.setPage} />

      {formOuvert && peutModifier && (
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

      {aSupprimer && peutModifier && (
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
