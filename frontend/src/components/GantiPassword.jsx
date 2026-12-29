import { useState } from 'react'
import api from '../services/api'
import './GantiPassword.css'

const kosong = { password_lama: '', password_baru: '', password_baru_confirmation: '' }
const kolom = [
  ['password_lama', 'Password lama', 'current-password'],
  ['password_baru', 'Password baru (min. 8 karakter)', 'new-password'],
  ['password_baru_confirmation', 'Ulangi password baru', 'new-password'],
]

export default function GantiPassword() {
  const [isi, setIsi] = useState(kosong)
  const [pesan, setPesan] = useState(null)
  const [proses, setProses] = useState(false)

  const kirim = async (e) => {
    e.preventDefault()
    setProses(true)
    setPesan(null)
    try {
      const res = await api.put('/password', isi)
      setIsi(kosong)
      setPesan({ ok: true, teks: res.data.message })
    } catch (err) {
      const salah = Object.values(err.response?.data?.errors ?? {})[0]?.[0]
      const teks = err.response?.status === 429
        ? 'Terlalu banyak percobaan. Coba lagi dalam 1 menit.'
        : salah || 'Password gagal diganti. Coba lagi.'
      setPesan({ ok: false, teks })
    }
    setProses(false)
  }

  return (
    <form className="gp" onSubmit={kirim}>
      {kolom.map(([nama, label, auto]) => (
        <label key={nama}>
          {label}
          <input type="password" required autoComplete={auto} value={isi[nama]}
            onChange={(e) => setIsi({ ...isi, [nama]: e.target.value })} />
        </label>
      ))}
      {pesan && <p role="status" className={pesan.ok ? 'gp-ok' : 'gp-gagal'}>{pesan.teks}</p>}
      <button disabled={proses}>{proses ? 'Menyimpan...' : 'Ganti password'}</button>
    </form>
  )
}
