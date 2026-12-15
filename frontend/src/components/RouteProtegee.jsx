import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../context/useAuth'
import { canoniser } from '../droits'

function RouteProtegee({ children, roles }) {
  const { utilisateur } = useAuth()
  const location = useLocation()

  if (!utilisateur) {
    return <Navigate to="/login" state={{ retour: location.pathname }} replace />
  }
  if (roles && !roles.map(canoniser).includes(canoniser(utilisateur.role))) {
    return <Navigate to="/" replace />
  }
  return children
}

export default RouteProtegee
