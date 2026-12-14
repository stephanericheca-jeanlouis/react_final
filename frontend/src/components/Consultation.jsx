import { useState, useEffect } from 'react'
import Affiche from './Affiche'
import Actions from './Actions'
import Pagination from './Pagination'
import { formatDate } from '../formatDate'

function Consultation({ apiUrl }) {
  const [data, setData] = useState([])
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(5)

  useEffect(() => {
    fetch(apiUrl + "/consultations")
      .then(res => res.json())
      .then(json => setData(json))
  }, [apiUrl])

  const totalPages = Math.max(1, Math.ceil(data.length / limit))
  const paginated = data.slice((page - 1) * limit, page * limit)

  return (
    <div className="container">
      <div className="titre">
        <h1>Consultations</h1>
      </div>
      <Affiche limit={limit} setLimit={setLimit} setPage={setPage} />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Patient</th>
              <th>Medecin</th>
              <th>Telephone</th>
              <th>Poids</th>
              <th>Taille</th>
              <th>Diagnostique</th>
              <th>Date Consultation</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((c, i) => (
              <tr key={c.no_Consultation}>
                <td>{(page - 1) * limit + i + 1}</td>
                <td>{c.Nom} {c.Prenom}</td>
                <td>{c.Nom_Prenom_medecin}</td>
                <td>{c.Telephone}</td>
                <td>{c.Poids}</td>
                <td>{c.Taille_cm}</td>
                <td>{c.Diagnostique}</td>
                <td>{formatDate(c.Date_Consultation)}</td>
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

export default Consultation
