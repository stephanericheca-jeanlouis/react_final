import { useState, useEffect } from 'react'
import Affiche from './Affiche'
import Actions from './Actions'
import Pagination from './Pagination'
import { formatDate } from '../formatDate'

function Patient({ apiUrl }) {
  const [data, setData] = useState([])
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(5)

  useEffect(() => {
    fetch(apiUrl + "/patients")
      .then(res => res.json())
      .then(json => setData(json))
  }, [apiUrl])

  const totalPages = Math.max(1, Math.ceil(data.length / limit))
  const paginated = data.slice((page - 1) * limit, page * limit)

  return (
    <div className="container">
      <div className="titre">
        <h1>Patients</h1>
        <button className="btn-ajout" title="Ajouter">+</button>
      </div>
      <Affiche limit={limit} setLimit={setLimit} setPage={setPage} />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Nom</th>
              <th>Prenom</th>
              <th>Sexe</th>
              <th>Tel</th>
              <th>Adresse</th>
              <th>Email</th>
              <th>Date enregistrement</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((p, i) => (
              <tr key={p.Id_Patient}>
                <td>{(page - 1) * limit + i + 1}</td>
                <td>{p.Nom}</td>
                <td>{p.Prenom}</td>
                <td>{p.Sexe}</td>
                <td>{p.Tel}</td>
                <td>{p.Adresse}</td>
                <td>{p.Email}</td>
                <td>{formatDate(p.Date_enregistrement)}</td>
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

export default Patient
