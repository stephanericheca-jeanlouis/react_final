import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../context/useAuth'

function RouteProtegee({ children }) {
  const { utilisateur } = useAuth()
  const location = useLocation()

  if (!utilisateur) {
    return <Navigate to="/login" state={{ retour: location.pathname }} replace />
  }
  return children
}

export default RouteProtegee
