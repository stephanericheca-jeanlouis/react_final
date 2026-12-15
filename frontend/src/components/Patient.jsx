import { useState, useEffect, useCallback } from 'react'
import { apiFetch } from '../api'
import { useAuth } from '../context/useAuth'
import { peutEcrire } from '../droits'
import { useTable } from '../useTable'
import Affiche from './Affiche'
import Actions from './Actions'
import Pagination from './Pagination'
import Modal from './Modal'
import PatientForm from './PatientForm'
import ConfirmerSuppression from './ConfirmerSuppression'
import Recherche from './Recherche'
import Tete from './Tete'
import { formatDate } from '../formatDate'

async function lireErreur(res) {
  const corps = await res.json().catch(() => null)
  const texte = corps?.error || `Erreur ${res.status}`
  if (/foreign key/i.test(texte)) return "Ce patient a des consultations enregistrées, il ne peut pas être supprimé."
  return texte
}

function Patient() {
  const { utilisateur } = useAuth()
  const peutModifier = peutEcrire('patient', utilisateur?.role)

  const [data, setData] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreurListe, setErreurListe] = useState('')

  const [formOuvert, setFormOuvert] = useState(false)
  const [enEdition, setEnEdition] = useState(null)
  const [aSupprimer, setASupprimer] = useState(null)
  const [envoi, setEnvoi] = useState(false)
  const [erreurAction, setErreurAction] = useState('')
  const [succes, setSucces] = useState('')

  const t = useTable(data, { champsRecherche: ['Nom', 'Prenom', 'Email', 'Tel'] })

  const charger = useCallback(() => {
    return apiFetch('/patients')
      .then(res => { if (!res.ok) throw new Error(); return res.json() })
      .then(json => { setData(json); setErreurListe('') })
      .catch(() => setErreurListe("Impossible de charger les patients. Vérifiez que le serveur est démarré."))
      .finally(() => setChargement(false))
  }, [])

  useEffect(() => { charger() }, [charger])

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
      const res = await apiFetch(enEdition ? `/patients/${enEdition.Id_Patient}` : '/patients',
        { method: enEdition ? 'PUT' : 'POST', body: JSON.stringify(valeurs) })
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces(enEdition ? 'Patient modifié avec succès.' : 'Patient ajouté avec succès.')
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
      const res = await apiFetch(`/patients/${aSupprimer.Id_Patient}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(await lireErreur(res))
      setSucces('Patient supprimé.'); setASupprimer(null)
      await charger()
    } catch (err) {
      setErreurAction(err.message === 'Failed to fetch' ? 'Le serveur ne répond pas.' : err.message)
    } finally { setEnvoi(false) }
  }

  const nbColonnes = peutModifier ? 9 : 8

  return (
    <div className="container">
      <div className="titre">
        <h1>Patients</h1>
        {peutModifier && <button className="btn-ajout" title="Ajouter" aria-label="Ajouter un patient" onClick={ouvrirAjout}>+</button>}
      </div>
      <Recherche valeur={t.recherche} onChange={t.setRecherche} placeholder="Rechercher par nom, prénom, email..." />
      <Affiche limit={t.limit} setLimit={t.setLimit} setPage={t.setPage} />

      {succes && <p className="message succes">{succes}</p>}
      {erreurListe && <p className="message erreur">{erreurListe}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <Tete cle="Nom" label="Nom" tri={t.tri} setTri={t.setTri} />
              <Tete cle="Prenom" label="Prénom" tri={t.tri} setTri={t.setTri} />
              <Tete cle="Sexe" label="Sexe" tri={t.tri} setTri={t.setTri} />
              <Tete cle="Tel" label="Tél." tri={t.tri} setTri={t.setTri} />
              <Tete cle="Adresse" label="Adresse" tri={t.tri} setTri={t.setTri} />
              <Tete cle="Email" label="Email" tri={t.tri} setTri={t.setTri} />
              <Tete cle="Date_enregistrement" label="Date enregistrement" tri={t.tri} setTri={t.setTri} />
              {peutModifier && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {t.visible.map((p, i) => (
              <tr key={p.Id_Patient}>
                <td>{(t.pageCourante - 1) * t.limit + i + 1}</td>
                <td>{p.Nom}</td>
                <td>{p.Prenom}</td>
                <td>{p.Sexe}</td>
                <td>{p.Tel}</td>
                <td>{p.Adresse}</td>
                <td>{p.Email}</td>
                <td>{formatDate(p.Date_enregistrement)}</td>
                {peutModifier && (
                  <Actions onEdit={() => ouvrirEdition(p)} onDelete={() => { setErreurAction(''); setASupprimer(p) }} />
                )}
              </tr>
            ))}
            {!chargement && !erreurListe && t.taille === 0 && (
              <tr><td colSpan={nbColonnes} className="vide">
                {t.recherche ? 'Aucun résultat pour cette recherche.' : 'Aucun patient enregistré.'}
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination page={t.pageCourante} totalPages={t.totalPages} setPage={t.setPage} />

      {formOuvert && peutModifier && (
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

      {aSupprimer && peutModifier && (
        <ConfirmerSuppression
          titre="Supprimer le patient"
          description={<>Voulez-vous vraiment supprimer <strong>{aSupprimer.Prenom} {aSupprimer.Nom}</strong> ?</>}
          envoi={envoi}
          erreur={erreurAction}
          onCancel={fermer}
          onConfirm={supprimer}
        />
      )}
    </div>
  )
}

export default Patient
