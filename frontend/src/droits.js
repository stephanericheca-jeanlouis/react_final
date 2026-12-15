function normaliser(r) {
  return (r == null ? '' : String(r))
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .trim().toLowerCase()
}

const ALIAS = {
  admin: 'admin',
  administrateur: 'admin',
  administrator: 'admin',
  medecin: 'medecin',
  doctor: 'medecin',
  secretaire: 'secretaire'
}

export function canoniser(role) {
  const k = normaliser(role)
  return ALIAS[k] || k
}

export function estAdmin(role) {
  return canoniser(role) === 'admin'
}

const regles = {
  patient: ['admin', 'medecin', 'secretaire'],
  medecin: ['admin'],
  consultation: ['admin', 'medecin'],
  prescription: ['admin', 'medecin'],
  utilisateur: ['admin']
}

export function peutEcrire(entite, role) {
  if (!role) return false
  return regles[entite]?.includes(canoniser(role)) ?? false
}
