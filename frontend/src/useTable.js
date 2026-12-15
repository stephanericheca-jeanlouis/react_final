import { useMemo, useState } from 'react'

export function useTable(data, config = {}) {
  const { champsRecherche = [], triInitial = null, tailleInitiale = 5 } = config
  const [recherche, setRecherche] = useState('')
  const [tri, setTri] = useState(triInitial)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(tailleInitiale)

  const filtre = useMemo(() => {
    if (!recherche.trim()) return data
    const r = recherche.trim().toLowerCase()
    return data.filter(ligne =>
      champsRecherche.some(k => {
        const v = ligne[k]
        return v != null && String(v).toLowerCase().includes(r)
      })
    )
  }, [data, recherche, champsRecherche])

  const trie = useMemo(() => {
    if (!tri) return filtre
    const copie = [...filtre]
    copie.sort((a, b) => {
      const va = a[tri.cle]
      const vb = b[tri.cle]
      if (va == null && vb == null) return 0
      if (va == null) return 1
      if (vb == null) return -1
      if (typeof va === 'number' && typeof vb === 'number') {
        return tri.ordre === 'asc' ? va - vb : vb - va
      }
      return tri.ordre === 'asc'
        ? String(va).localeCompare(String(vb), 'fr', { numeric: true })
        : String(vb).localeCompare(String(va), 'fr', { numeric: true })
    })
    return copie
  }, [filtre, tri])

  const totalPages = Math.max(1, Math.ceil(trie.length / limit))
  const pageCourante = Math.min(page, totalPages)
  const visible = trie.slice((pageCourante - 1) * limit, pageCourante * limit)

  return {
    visible, totalPages, pageCourante, taille: trie.length,
    recherche, setRecherche,
    tri, setTri,
    page, setPage, limit, setLimit
  }
}
