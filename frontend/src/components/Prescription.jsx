import { useState, useEffect } from 'react'
import Affiche from './Affiche'
import Actions from './Actions'
import Pagination from './Pagination'
import { formatDate } from '../formatDate'

function Prescription({ apiUrl }) {
  const [data, setData] = useState([])
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(5)

  useEffect(() => {
    fetch(apiUrl + "/prescriptions")
      .then(res => res.json())
      .then(json => setData(json))
  }, [apiUrl])

  const totalPages = Math.max(1, Math.ceil(data.length / limit))
  const paginated = data.slice((page - 1) * limit, page * limit)

  return (
    <div className="container">
      <div className="titre">
        <h1>Prescriptions</h1>
      </div>
      <Affiche limit={limit} setLimit={setLimit} setPage={setPage} />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Patient</th>
              <th>Medecin</th>
              <th>Diagnostique</th>
              <th>Prescription</th>
              <th>Date Consultation</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((p, i) => (
              <tr key={`${p.no_consultation}-${p.prescription}`}>
                <td>{(page - 1) * limit + i + 1}</td>
                <td>{p.Nom} {p.Prenom}</td>
                <td>{p.Nom_Prenom_medecin}</td>
                <td>{p.Diagnostique}</td>
                <td>{p.prescription}</td>
                <td>{formatDate(p.Date_Consultation)}</td>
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

export default Prescription
