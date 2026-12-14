export function formatDate(valeur) {
  if (!valeur) return ''
  return String(valeur).slice(0, 10)
}
