import { useEffect, useState } from 'react'
import { AuthContext } from './auth-context'
import { ecrireToken } from '../api'

const CLE = 'gestion_hopital_utilisateur'

export function AuthProvider({ children }) {
  const [utilisateur, setUtilisateur] = useState(() => {
    try {
      const brut = localStorage.getItem(CLE)
      return brut ? JSON.parse(brut) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    if (utilisateur) localStorage.setItem(CLE, JSON.stringify(utilisateur))
    else localStorage.removeItem(CLE)
  }, [utilisateur])

  const connecter = (u, token) => {
    if (token) ecrireToken(token)
    setUtilisateur(u)
  }
  const deconnecter = () => {
    ecrireToken(null)
    setUtilisateur(null)
  }

  return (
    <AuthContext.Provider value={{ utilisateur, connecter, deconnecter }}>
      {children}
    </AuthContext.Provider>
  )
}
