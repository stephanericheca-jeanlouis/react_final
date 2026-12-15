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
import ConsultationForm from './ConsultationForm'
import Recherche from './Recherche'
import Tete from './Tete'
import { formatDate } from '../formatDate'

async function lireErreur(res) {
  const corps = await res.json().catch(() => null)
  const texte = corps?.error || `Erreur ${res.status}`
  if (/foreign key/i.test(texte)) return "Cette consultation a des prescriptions, elle ne peut pas être supprimée."
  return texte
}

function Consultation() {
  const { utilisateur } = useAuth()
  const peutModifier = peutEcrire('consultation', utilisateur?.role)

  const [data, setData] = useState([])
  const [patients, setPatients] = useState([])
  const [medecins, setMedecins] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreurListe, setErreurListe] = useState('')

  const [formOuvert, setFormOuvert] = useState(false)
  const [enEdition, setEnEdition] = useState(null)
  const [aSupprimer, setASupprimer] = useState(null)
  const [envoi, setEnvoi] = useState(false)
  const [erreurAction, setErreurAction] = useState('')
  const [succes, setSucces] = useState('')

  const enrichi = data.map(c => ({
    ...c,
    recherche_patient: `${c.Nom || ''} ${c.Prenom || ''}`.trim(),
    recherche_medecin: c.Nom_medecin ? `${c.Nom_medecin} ${c.Prenom_medecin}` : c.Nom_Prenom_medecin || ''
  }))
  const t = useTable(enrichi, {
    champsRecherche: ['recherche_patient', 'recherche_medecin', 'Diagnostique', 'Date_Consultation']
  })

  const charger = useCallback(() => {
    return apiFetch('/consultations')
      .then(res => { if (!res.ok) throw new Error(); return res.json() })
      .then(json => { setData(json); setErreurListe('') })
      .catch(() => setErreurListe("Impossible de charger les consultations. Vérifiez que le serveur est démarré."))
      .finally(() => setChargement(false))
  }, [])

  useEffect(() => {
    charger()
    apiFetch('/patients').then(r => r.ok ? r.json() : []).then(setPatients).catch(() => setPatients([]))
    apiFetch('/medecins').then(r => r.ok ? r.json() : []).then(setMedecins).catch(() => setMedecins([]))
  }, [charger])

  useEffect(() => {
    if (!succes) return
    const id = setTimeout(() => setSucces(''), 3500)
    return () => clearTimeout(id)
  }, [succes])

  const ouvrirAjout = () => { setEnEdition(null); setErreurAction(''); setFormOuvert(true) }
  const ouvrirEdition = c => { setEnEdition(c); setErreurAction(''); setFormOuvert(true) }
  const fermer = useCallback(() => {
    if (envoi) return
    setFormOuvert(false); setEnEdition(null); setASupprimer(null); setErreurAction('')
  }, [envoi])

  const enregistrer = async valeurs => {
    setEnvoi(true); setErreurAction('')
    try {
      const res = await apiFetch(
        enEdition ? `/consultations/${enEdition.no_Consultation}` : '/consultations',
        { method: enEdition ? 'PUT' : 'POST', body: JSON.stringify(valeurs) })
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces(enEdition ? 'Consultation modifiée avec succès.' : 'Consultation ajoutée avec succès.')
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
      const res = await apiFetch(`/consultations/${aSupprimer.no_Consultation}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces('Consultation supprimée.'); setASupprimer(null)
      await charger()
    } catch (err) {
      setErreurAction(err.message === 'Failed to fetch' ? 'Le serveur ne répond pas.' : err.message)
    } finally { setEnvoi(false) }
  }

  const nbColonnes = peutModifier ? 11 : 10

  return (
    <div className="container">
      <div className="titre">
        <h1>Consultations</h1>
        {peutModifier && <button className="btn-ajout" title="Ajouter" aria-label="Ajouter une consultation" onClick={ouvrirAjout}>+</button>}
      </div>
      <Recherche valeur={t.recherche} onChange={t.setRecherche} placeholder="Rechercher par patient, médecin, diagnostique, date..." />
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
              <Tete cle="Specialite_medecin" label="Spécialité" tri={t.tri} setTri={t.setTri} />
              <Tete cle="Telephone" label="Téléphone" tri={t.tri} setTri={t.setTri} />
              <Tete cle="Poids" label="Poids" tri={t.tri} setTri={t.setTri} />
              <Tete cle="Taille_cm" label="Taille" tri={t.tri} setTri={t.setTri} />
              <Tete cle="Diagnostique" label="Diagnostique" tri={t.tri} setTri={t.setTri} />
              <Tete cle="Date_Consultation" label="Date" tri={t.tri} setTri={t.setTri} />
              <Tete cle="Frais" label="Frais" tri={t.tri} setTri={t.setTri} />
              {peutModifier && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {t.visible.map((c, i) => (
              <tr key={c.no_Consultation}>
                <td>{(t.pageCourante - 1) * t.limit + i + 1}</td>
                <td>{c.Nom} {c.Prenom}</td>
                <td>{c.Nom_medecin ? `${c.Nom_medecin} ${c.Prenom_medecin}` : c.Nom_Prenom_medecin || '—'}</td>
                <td>{c.Specialite_medecin || '—'}</td>
                <td>{c.Telephone}</td>
                <td>{c.Poids}</td>
                <td>{c.Taille_cm}</td>
                <td>{c.Diagnostique}</td>
                <td>{formatDate(c.Date_Consultation)}</td>
                <td>{c.Frais != null ? Number(c.Frais).toFixed(2) : '—'}</td>
                {peutModifier && (
                  <Actions onEdit={() => ouvrirEdition(c)} onDelete={() => { setErreurAction(''); setASupprimer(c) }} />
                )}
              </tr>
            ))}
            {!chargement && !erreurListe && t.taille === 0 && (
              <tr><td colSpan={nbColonnes} className="vide">
                {t.recherche ? 'Aucun résultat pour cette recherche.' : 'Aucune consultation enregistrée.'}
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination page={t.pageCourante} totalPages={t.totalPages} setPage={t.setPage} />

      {formOuvert && peutModifier && (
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

      {aSupprimer && peutModifier && (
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
