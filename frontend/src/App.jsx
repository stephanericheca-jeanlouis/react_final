import { Routes, Route } from 'react-router'
import Layout from './components/Layout'
import Accueil from './components/Accueil'
import Login from './components/Login'
import Profil from './components/Profil'
import RouteProtegee from './components/RouteProtegee'
import Patient from './components/Patient'
import Medecin from './components/Medecin'
import Consultation from './components/Consultation'
import Prescription from './components/Prescription'
import Utilisateur from './components/Utilisateur'
import { AuthProvider } from './context/auth'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <Layout />
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/login" element={<Login />} />
        <Route path="/profil" element={<RouteProtegee><Profil /></RouteProtegee>} />
        <Route path="/patients" element={<RouteProtegee><Patient /></RouteProtegee>} />
        <Route path="/medecins" element={<RouteProtegee><Medecin /></RouteProtegee>} />
        <Route path="/consultations" element={<RouteProtegee><Consultation /></RouteProtegee>} />
        <Route path="/prescriptions" element={<RouteProtegee><Prescription /></RouteProtegee>} />
        <Route path="/utilisateurs" element={<RouteProtegee roles={['admin']}><Utilisateur /></RouteProtegee>} />
      </Routes>
    </AuthProvider>
  )
}

export default App
