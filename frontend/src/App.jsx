import { Routes, Route } from 'react-router'
import Layout from './components/Layout'
import Patient from './components/Patient'
import Consultation from './components/Consultation'
import Prescription from './components/Prescription'
import Utilisateur from './components/Utilisateur'
import './App.css'

const apiUrl = "http://localhost:3000/api"

function App() {
  return (
    <>
      <Layout />
      <Routes>
        <Route path="/patients" element={<Patient apiUrl={apiUrl} />} />
        <Route path="/consultations" element={<Consultation apiUrl={apiUrl} />} />
        <Route path="/prescriptions" element={<Prescription apiUrl={apiUrl} />} />
        <Route path="/utilisateurs" element={<Utilisateur apiUrl={apiUrl} />} />
      </Routes>
    </>
  )
}

export default App
