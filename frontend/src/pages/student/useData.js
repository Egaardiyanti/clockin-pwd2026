import { useEffect, useState } from 'react'
import api from '../../services/api'

function pesanError(error) {
  const errors = error.response?.data?.errors
  if (errors) return Object.values(errors).flat().join(' ')
  if (!error.response) return 'Tidak dapat terhubung ke server. Pastikan backend berjalan lalu coba lagi.'
  return error.response.data?.message || 'Gagal memuat data.'
}

export default function useData(url) {
  const [versi, setVersi] = useState(0)
  const [hasil, setHasil] = useState({ url: null, versi: -1, data: null, error: '' })

  useEffect(() => {
    let batal = false

    async function muatData() {
      try {
        const response = await api.get(url)
        if (!batal) setHasil({ url, versi, data: response.data.data, error: '' })
      } catch (error) {
        if (!batal) {
          setHasil((current) => ({
            url,
            versi,
            data: current.url === url ? current.data : null,
            error: pesanError(error),
          }))
        }
      }
    }

    muatData()
    return () => { batal = true }
  }, [url, versi])

  const cocok = hasil.url === url
  const terbaru = cocok && hasil.versi === versi
  return {
    data: cocok ? hasil.data : null,
    error: terbaru ? hasil.error : '',
    memuat: !terbaru,
    muat: () => setVersi((v) => v + 1),
  }
}
