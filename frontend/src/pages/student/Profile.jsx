import { useEffect, useRef, useState } from 'react'
import api from '../../services/api'
import { getUser } from '../../services/authService'
import Page, { Card, Rows } from './Page'

function pesanError(error) {
  const errors = error.response?.data?.errors
  if (errors) return Object.values(errors).flat().join(' ')
  return error.response?.data?.message || 'Permintaan gagal. Silakan coba lagi.'
}

export default function Profile() {
  const photoInput = useRef(null)
  const [profile, setProfile] = useState(null)
  const [nama, setNama] = useState('')
  const [nomorHp, setNomorHp] = useState('')
  const [passwordLama, setPasswordLama] = useState('')
  const [passwordBaru, setPasswordBaru] = useState('')
  const [konfirmasi, setKonfirmasi] = useState('')
  const [loading, setLoading] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true

    async function muatProfil() {
      try {
        const { data } = await api.get('/mahasiswa/profile')
        if (!active) return
        setProfile(data.data)
        setNama(data.data.nama || '')
        setNomorHp(data.data.nomor_hp || '')
      } catch (requestError) {
        if (active) setError(pesanError(requestError))
      } finally {
        if (active) setLoading(false)
      }
    }

    muatProfil()
    return () => {
      active = false
    }
  }, [])

  const simpanProfil = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSavingProfile(true)
    try {
      const { data } = await api.put('/mahasiswa/profile', { nama, nomor_hp: nomorHp })
      setProfile((current) => ({ ...current, ...data.data }))
      localStorage.setItem('user', JSON.stringify({ ...(getUser() || {}), nama: data.data.nama }))
      setSuccess(data.message)
    } catch (requestError) {
      setError(pesanError(requestError))
    } finally {
      setSavingProfile(false)
    }
  }

  const unggahFoto = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setError('')
    setSuccess('')
    const formData = new FormData()
    formData.append('foto', file)
    setUploadingPhoto(true)
    try {
      const { data } = await api.post('/mahasiswa/profile/photo', formData)
      setProfile((current) => ({ ...current, foto_url: data.data.foto_url }))
      setSuccess(data.message)
    } catch (requestError) {
      setError(pesanError(requestError))
    } finally {
      setUploadingPhoto(false)
    }
  }

  const ubahPassword = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setChangingPassword(true)
    try {
      const { data } = await api.put('/mahasiswa/profile/password', {
        password_lama: passwordLama,
        password_baru: passwordBaru,
        password_baru_confirmation: konfirmasi,
      })
      setPasswordLama('')
      setPasswordBaru('')
      setKonfirmasi('')
      setSuccess(data.message)
    } catch (requestError) {
      setError(pesanError(requestError))
    } finally {
      setChangingPassword(false)
    }
  }

  if (loading) {
    return <Page judul="Profil Saya"><p className="sd-profile-loading">Memuat profil...</p></Page>
  }

  if (!profile) {
    return (
      <Page judul="Profil Saya">
        <p className="sd-profile-message error" role="alert">{error || 'Profil tidak dapat dimuat.'}</p>
      </Page>
    )
  }

  return (
    <Page judul="Profil Saya">
      {error && <p className="sd-profile-message error" role="alert">{error}</p>}
      {success && <p className="sd-profile-message success" role="status">{success}</p>}

      <div className="sd-grid">
        <Card judul="Data mahasiswa" icon="user">
          <div className="sd-profile-photo">
            {profile.foto_url
              ? <img src={profile.foto_url} alt={`Foto profil ${profile.nama}`} />
              : <span>Foto profil belum diunggah</span>}
          </div>
          <input
            ref={photoInput}
            className="sd-profile-file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label="Pilih foto profil"
            onChange={unggahFoto}
          />
          <button
            type="button"
            className="sd-btn"
            disabled={uploadingPhoto}
            onClick={() => photoInput.current?.click()}
          >
            {uploadingPhoto ? 'Mengunggah foto...' : 'Upload foto'}
          </button>
          <Rows data={[
            ['Nama', profile.nama || '-'],
            ['NIM (terkunci)', profile.nim || '-'],
            ['Email', profile.email || '-'],
            ['Program studi', 'Belum tersedia'],
            ['Fakultas', 'Belum tersedia'],
            ['Semester', 'Belum tersedia'],
            ['Nomor HP', profile.nomor_hp || 'Belum diisi'],
            ['Status', profile.status ? 'Aktif' : 'Tidak aktif'],
          ]} />
        </Card>

        <Card judul="Edit profil" icon="pencil">
          <form onSubmit={simpanProfil}>
            <div className="sd-tools">
              <label className="sd-profile-field">
                <span>Nama lengkap</span>
                <input
                  className="sd-input"
                  autoComplete="name"
                  maxLength={255}
                  required
                  value={nama}
                  onChange={(event) => setNama(event.target.value)}
                />
              </label>
              <label className="sd-profile-field">
                <span>Nomor HP</span>
                <input
                  className="sd-input"
                  type="tel"
                  autoComplete="tel"
                  maxLength={30}
                  value={nomorHp}
                  onChange={(event) => setNomorHp(event.target.value)}
                />
              </label>
            </div>
            <button type="submit" className="sd-btn" disabled={savingProfile}>
              {savingProfile ? 'Menyimpan...' : 'Simpan perubahan'}
            </button>
          </form>
        </Card>

        <Card judul="Ubah password" icon="lock" className="sd-full">
          <form onSubmit={ubahPassword}>
            <div className="sd-tools">
              <label className="sd-profile-field">
                <span>Password lama</span>
                <input
                  className="sd-input"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={passwordLama}
                  onChange={(event) => setPasswordLama(event.target.value)}
                />
              </label>
              <label className="sd-profile-field">
                <span>Password baru</span>
                <input
                  className="sd-input"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={passwordBaru}
                  onChange={(event) => setPasswordBaru(event.target.value)}
                />
              </label>
              <label className="sd-profile-field">
                <span>Konfirmasi password baru</span>
                <input
                  className="sd-input"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={konfirmasi}
                  onChange={(event) => setKonfirmasi(event.target.value)}
                />
              </label>
            </div>
            <button type="submit" className="sd-btn" disabled={changingPassword}>
              {changingPassword ? 'Mengubah password...' : 'Ubah password'}
            </button>
          </form>
        </Card>
      </div>
    </Page>
  )
}
