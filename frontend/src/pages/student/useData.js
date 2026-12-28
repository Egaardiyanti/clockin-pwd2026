import { useEffect, useState } from 'react'
import api from '../../services/api'

export default function useData(url) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [versi, setVersi] = useState(0)
  useEffect(() => {
    let batal = false
    api.get(url)
      .then((r) => { if (!batal) { setData(r.data.data); setError('') } })
      .catch(() => { if (!batal) setError('Gagal memuat data.') })
    return () => { batal = true }
  }, [url, versi])
  return { data, error, muat: () => setVersi((v) => v + 1) }
}
