import { useState, useEffect } from 'react'
import Affiche from './Affiche'
import Actions from './Actions'
import Pagination from './Pagination'

function Utilisateur({ apiUrl }) {
  const [data, setData] = useState([])
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(5)

  useEffect(() => {
    fetch(apiUrl + "/utilisateurs")
      .then(res => res.json())
      .then(json => setData(json))
  }, [apiUrl])

  const totalPages = Math.max(1, Math.ceil(data.length / limit))
  const paginated = data.slice((page - 1) * limit, page * limit)

  return (
    <div className="container">
      <div className="titre">
        <h1>Utilisateurs</h1>
      </div>
      <Affiche limit={limit} setLimit={setLimit} setPage={setPage} />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Nom d'utilisateur</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((u, i) => (
              <tr key={u.Id_Utilisateur}>
                <td>{(page - 1) * limit + i + 1}</td>
                <td>{u.nomUtilisateur}</td>
                <td>{u.role}</td>
                <Actions />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={page} totalPages={totalPages} setPage={setPage} />
    </div>
  )
}

export default Utilisateur
