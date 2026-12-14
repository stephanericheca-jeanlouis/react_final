import { Link, NavLink } from 'react-router'

function Layout() {
  return (
    <div className="entete">
      <header>
        <Link to="/" className="marque">
          <h1>Gestion Hopital</h1>
        </Link>
        <nav>
          <NavLink to="/patients" className="nav-link">Patients</NavLink>
          <NavLink to="/consultations" className="nav-link">Consultations</NavLink>
          <NavLink to="/prescriptions" className="nav-link">Prescriptions</NavLink>
          <NavLink to="/utilisateurs" className="nav-link">Utilisateurs</NavLink>
        </nav>
      </header>
    </div>
  )
}

export default Layout
