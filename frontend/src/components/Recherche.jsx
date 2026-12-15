function Recherche({ valeur, onChange, placeholder }) {
  return (
    <div className="recherche">
      <input
        type="search"
        value={valeur}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder || 'Rechercher...'}
        aria-label="Rechercher"
      />
    </div>
  )
}

export default Recherche
