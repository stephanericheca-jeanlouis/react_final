function Affiche({ limit, setLimit, setPage }) {
  return (
    <div className="affiche">
      <label>
        Affiche :
        <select value={limit} onChange={e => { setLimit(Number(e.target.value)); setPage(1) }}>
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={25}>25</option>
        </select>
      </label>
    </div>
  )
}

export default Affiche
