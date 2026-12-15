const BASE = 'http://localhost:3000/api'
const CLE_TOKEN = 'gestion_hopital_token'
const CLE_USER = 'gestion_hopital_utilisateur'

export function lireToken() {
  try { return localStorage.getItem(CLE_TOKEN) } catch { return null }
}

export function ecrireToken(t) {
  try {
    if (t) localStorage.setItem(CLE_TOKEN, t)
    else localStorage.removeItem(CLE_TOKEN)
  } catch {
    /* ignore */
  }
}

export async function apiFetch(chemin, options = {}) {
  const headers = { ...(options.headers || {}) }
  if (options.body !== undefined && !(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json'
  }
  const token = lireToken()
  if (token) headers['Authorization'] = `Bearer ${token}`
  const res = await fetch(BASE + chemin, { ...options, headers })
  if (res.status === 401) {
    ecrireToken(null)
    try { localStorage.removeItem(CLE_USER) } catch { /* ignore */ }
    if (!chemin.endsWith('/utilisateurs/login') && typeof window !== 'undefined') {
      window.location.href = '/login'
    }
  }
  return res
}
