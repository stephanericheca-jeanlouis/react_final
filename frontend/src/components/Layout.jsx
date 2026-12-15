import { Link, NavLink, useNavigate, useLocation } from 'react-router'
import { useAuth } from '../context/useAuth'
import { estAdmin } from '../droits'

function Layout() {
  const { utilisateur, deconnecter } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const seDeconnecter = () => {
    deconnecter()
    navigate('/login')
  }

  const surLogin = location.pathname === '/login'

  return (
    <div className="entete">
      <header>
        <Link to="/" className="marque">
          <h1>Gestion Hopital</h1>
        </Link>
        <nav>
          {utilisateur ? (
            <>
              <NavLink to="/patients" className="nav-link">Patients</NavLink>
              <NavLink to="/medecins" className="nav-link">Médecins</NavLink>
              <NavLink to="/consultations" className="nav-link">Consultations</NavLink>
              <NavLink to="/prescriptions" className="nav-link">Prescriptions</NavLink>
              {estAdmin(utilisateur.role) && (
                <NavLink to="/utilisateurs" className="nav-link">Utilisateurs</NavLink>
              )}
              <NavLink to="/profil" className="nav-link">Profil</NavLink>
              <span className="nav-user">{utilisateur.nomUtilisateur}</span>
              <button type="button" className="btn-deconnexion" onClick={seDeconnecter}>
                Déconnexion
              </button>
            </>
          ) : (
            !surLogin && <NavLink to="/login" className="nav-link">Connexion</NavLink>
          )}
        </nav>
      </header>
    </div>
  )
}

export default Layout
