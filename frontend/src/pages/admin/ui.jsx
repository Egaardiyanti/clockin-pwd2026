import { useCallback, useEffect, useState } from 'react'
import api from '../../services/api'

export function pesanError(err) {
  const data = err.response?.data
  if (data?.errors) return Object.values(data.errors).flat().join(' ')
  return data?.message || 'Gagal menghubungi server.'
}

// Mengambil beberapa daftar sekaligus, mis. useData(['users', 'courses'])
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

export function Halaman({ error, memuat, children }) {
  return (
    <>
      {error && <p className="ad-error">{error}</p>}
      {memuat ? !error && <p className="ad-kosong">Memuat data...</p> : children}
    </>
  )
}

export function Tabel({ kolom, baris, aksi }) {
  const [cari, setCari] = useState('')
  const tampil = baris.filter((b) =>
    kolom.some(([, isi]) => String(isi(b) ?? '').toLowerCase().includes(cari.toLowerCase())),
  )
  return (
    <>
      <input className="ad-cari" placeholder="Cari..." value={cari} onChange={(e) => setCari(e.target.value)} />
      <div className="ad-scroll">
        <table className="ad-table">
          <thead>
            <tr>{kolom.map(([label]) => <th key={label}>{label}</th>)}{aksi && <th>Aksi</th>}</tr>
          </thead>
          <tbody>
            {tampil.map((b) => (
              <tr key={b.id}>
                {kolom.map(([label, isi]) => <td key={label}>{isi(b) ?? '-'}</td>)}
                {aksi && <td><div className="ad-aksi">{aksi(b)}</div></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {tampil.length === 0 && <p className="ad-kosong">Belum ada data</p>}
    </>
  )
}

// Form tambah/ubah + tabel + hapus untuk satu jenis data
export function Crud({ endpoint, nama, baris, muat, kolom, fields, kosong, keForm, keKirim = (f) => f, peringatan, aksiLain, listHeader, bolehHapus = () => true }) {
  const [form, setForm] = useState(kosong)
  const [editId, setEditId] = useState(null)
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState('')
  const [sibuk, setSibuk] = useState(false)

  const batal = () => { setForm(kosong); setEditId(null); setError('') }

  async function jalankan(aksi, pesan) {
    setSibuk(true)
    setError('')
    setSukses('')
    try {
      await aksi()
      setSukses(pesan)
      await muat()
      return true
    } catch (err) {
      setError(pesanError(err))
      return false
    } finally {
      setSibuk(false)
    }
  }

  async function simpan(e) {
    e.preventDefault()
    const ok = await jalankan(
      () => (editId ? api.put(`/${endpoint}/${editId}`, keKirim(form)) : api.post(`/${endpoint}`, keKirim(form))),
      `${nama} berhasil disimpan.`,
    )
    if (ok) { setForm(kosong); setEditId(null) }
  }

  async function hapus(b) {
    if (!window.confirm(`Hapus ${nama.toLowerCase()} ini? ${peringatan}`)) return
    const ok = await jalankan(() => api.delete(`/${endpoint}/${b.id}`), `${nama} dihapus.`)
    if (ok && editId === b.id) batal()
  }

  return (
    <div className="ad-stack">
      <section className="panel">
        <div className="ad-head"><h3>{editId ? 'Ubah' : 'Tambah'} {nama}</h3></div>
        <form className="ad-form" onSubmit={simpan}>
          {fields
            .filter((f) => !f.tampil || f.tampil(form, editId))
            .map(({ name, label, options, type = 'text', opsional, ...lain }) => (
              <label key={name}>
                {label}
                {options ? (
                  <select value={form[name]} required={!opsional} onChange={(e) => setForm({ ...form, [name]: e.target.value })}>
                    <option value="">Pilih...</option>
                    {options.map(([nilai, teks]) => <option key={nilai} value={nilai}>{teks}</option>)}
                  </select>
                ) : (
                  <input type={type} {...lain} value={form[name]} required={!opsional} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
                )}
              </label>
            ))}
          <div className="ad-tombol">
            <button className="ad-btn" disabled={sibuk}>{sibuk ? 'Menyimpan...' : 'Simpan'}</button>
            {editId && <button type="button" className="ad-btn ad-abu" onClick={batal}>Batal</button>}
          </div>
        </form>
        {error && <p className="ad-error">{error}</p>}
        {sukses && <p className="ad-ok">{sukses}</p>}
      </section>

      <section className="panel">
        <div className="ad-head"><h3>Daftar {nama}</h3></div>
        {listHeader}
        <Tabel
          kolom={kolom}
          baris={baris}
          aksi={(b) => (
            <>
              {aksiLain?.(b)}
              <button type="button" className="ad-btn ad-kecil" onClick={() => { setForm(keForm(b)); setEditId(b.id); setError(''); setSukses(''); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Ubah</button>
              {bolehHapus(b) && <button type="button" className="ad-btn ad-kecil ad-merah" disabled={sibuk} onClick={() => hapus(b)}>Hapus</button>}
            </>
          )}
        />
      </section>
    </div>
  )
}
