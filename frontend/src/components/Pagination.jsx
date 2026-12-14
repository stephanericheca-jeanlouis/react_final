function Pagination({ page, totalPages, setPage }) {
  return (
    <div className="pagination">
      <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Precedent</button>
      <span>Page {page} sur {totalPages}</span>
      <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Suivant</button>
    </div>
  )
}

export default Pagination
