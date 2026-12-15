import { Link } from 'react-router'
import { useAuth } from '../context/useAuth'

const cartes = [
  { to: '/patients', titre: 'Patients', texte: 'Enregistrer et gérer les patients de l\'hôpital.' },
  { to: '/medecins', titre: 'Médecins', texte: 'Gérer les médecins et leurs spécialités.' },
  { to: '/consultations', titre: 'Consultations', texte: 'Suivre les consultations et les diagnostiques.' },
  { to: '/prescriptions', titre: 'Prescriptions', texte: 'Noter et modifier les prescriptions médicales.' },
  { to: '/utilisateurs', titre: 'Utilisateurs', texte: 'Gérer les comptes du personnel.' }
]

function Accueil() {
  const { utilisateur } = useAuth()

  return (
    <div className="accueil">
      <h1 className="accueil-titre">Bienvenue</h1>
      <p className="accueil-intro">
        {utilisateur
          ? `Bonjour ${utilisateur.nomUtilisateur}, choisissez une section pour commencer.`
          : "Connectez-vous pour accéder à la gestion des patients, consultations, prescriptions et utilisateurs."}
      </p>

      {utilisateur ? (
        <div className="accueil-cartes">
          {cartes.map(c => (
            <Link key={c.to} to={c.to} className="accueil-carte">
              <h2>{c.titre}</h2>
              <p>{c.texte}</p>
            </Link>
          ))}
        </div>
      ) : (
        <Link to="/login" className="btn-principal accueil-cta">Se connecter</Link>
      )}
    </div>
  )
}

export default Accueil
