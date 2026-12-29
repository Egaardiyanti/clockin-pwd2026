import { useCallback, useEffect, useState } from 'react'
import api from '../../services/api'

export function pesanError(err) {
  const data = err.response?.data
  if (data?.errors) return Object.values(data.errors).flat().join(' ')
  if (!err.response) return 'Tidak dapat terhubung ke server.'
  return data?.message || 'Gagal menghubungi server.'
}

export function useData(daftar) {
  const kunci = daftar.join(',')
  const [state, setState] = useState({ data: null, error: '' })

  const muat = useCallback(async () => {
    try {
      const nama = kunci.split(',')
      const hasil = await Promise.all(nama.map((n) => api.get(`/${n}`)))
      setState({ data: Object.fromEntries(nama.map((n, i) => [n, hasil[i].data.data])), error: '' })
    } catch (err) {
      setState((s) => ({ ...s, error: pesanError(err) }))
    }
  }, [kunci])

  useEffect(() => { muat() }, [muat])
  return { ...state, muat }
}
