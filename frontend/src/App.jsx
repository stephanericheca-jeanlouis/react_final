import { Routes, Route } from 'react-router'
import Layout from './components/Layout'
import Accueil from './components/Accueil'
import Login from './components/Login'
import RouteProtegee from './components/RouteProtegee'
import Patient from './components/Patient'
import Medecin from './components/Medecin'
import Consultation from './components/Consultation'
import Prescription from './components/Prescription'
import Utilisateur from './components/Utilisateur'
import { AuthProvider } from './context/auth'
import './App.css'

const apiUrl = "http://localhost:3000/api"

function App() {
  return (
    <AuthProvider>
      <Layout />
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/login" element={<Login apiUrl={apiUrl} />} />
        <Route path="/patients" element={<RouteProtegee><Patient apiUrl={apiUrl} /></RouteProtegee>} />
        <Route path="/medecins" element={<RouteProtegee><Medecin apiUrl={apiUrl} /></RouteProtegee>} />
        <Route path="/consultations" element={<RouteProtegee><Consultation apiUrl={apiUrl} /></RouteProtegee>} />
        <Route path="/prescriptions" element={<RouteProtegee><Prescription apiUrl={apiUrl} /></RouteProtegee>} />
        <Route path="/utilisateurs" element={<RouteProtegee><Utilisateur apiUrl={apiUrl} /></RouteProtegee>} />
      </Routes>
    </AuthProvider>
  )
}

export default App
