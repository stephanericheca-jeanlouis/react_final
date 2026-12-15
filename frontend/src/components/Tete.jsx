function Tete({ cle, label, tri, setTri, triable = true }) {
  if (!triable) return <th>{label}</th>
  const actif = tri?.cle === cle
  const sens = actif ? (tri.ordre === 'asc' ? ' ▲' : ' ▼') : ''
  const basculer = () => {
    setTri(actif && tri.ordre === 'asc' ? { cle, ordre: 'desc' } : { cle, ordre: 'asc' })
  }
  return (
    <th className="tri" onClick={basculer} aria-sort={actif ? (tri.ordre === 'asc' ? 'ascending' : 'descending') : 'none'}>
      {label}<span className="tri-indicateur">{sens}</span>
    </th>
  )
}

export default Tete
