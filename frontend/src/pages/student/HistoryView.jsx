import { useEffect, useState } from 'react'
import Page, { Card, Rows } from './Page'
import useData from './useData'

export default function HistoryView() {
  const { data, error, memuat } = useData('/mahasiswa/history')
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const [failedPhotos, setFailedPhotos] = useState({})

  useEffect(() => {
    if (!selectedPhoto) return undefined

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setSelectedPhoto(null)
    }

    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [selectedPhoto])

  return (
    <Page judul="Riwayat Presensi">
      {error && <p role="alert">{error}</p>}
      {memuat && <p className="sd-empty" role="status">Memuat riwayat presensi...</p>}
      {data?.length === 0 && <p className="sd-empty">Belum ada riwayat presensi.</p>}
      <div className="sd-grid">
        {data?.map((record) => (
          <Card key={record.id} judul={record.matkul} icon="clock">
            {record.foto && !failedPhotos[record.id] ? (
              <button
                type="button"
                className="sd-history-photo-button"
                aria-label={`Perbesar selfie presensi ${record.matkul} tanggal ${record.waktu}`}
                onClick={() => setSelectedPhoto(record)}
              >
                <img
                  className="sd-history-photo"
                  src={record.foto}
                  alt={`Selfie presensi ${record.matkul}`}
                  onError={() => setFailedPhotos((current) => ({ ...current, [record.id]: true }))}
                />
                <span>Lihat selfie</span>
              </button>
            ) : (
              <div className="sd-history-photo-missing" role="status">
                  {record.manual
                    ? 'Presensi diinput dosen; selfie tidak tersedia.'
                    : 'Selfie tidak tersedia untuk presensi ini.'}
              </div>
            )}
            <Rows data={[
              ['Waktu', record.waktu],
              ['Status', 'Hadir'],
                ['Lokasi', record.manual
                  ? 'Diinput dosen'
                  : record.online
                    ? 'Online'
                    : <a href={`https://www.google.com/maps?q=${record.latitude},${record.longitude}`} target="_blank" rel="noreferrer">
                    {record.latitude}, {record.longitude}
                  </a>],
                ...(record.online || record.manual ? [] : [['Jarak', `${Math.round(record.jarak)} m`]]),
            ]} />
          </Card>
        ))}
      </div>

      {selectedPhoto && (
        <div
          className="sd-history-photo-overlay"
          role="presentation"
          onClick={() => setSelectedPhoto(null)}
        >
          <section
            className="sd-history-photo-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={`Selfie presensi ${selectedPhoto.matkul}`}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="sd-history-photo-close"
              aria-label="Tutup foto"
              onClick={() => setSelectedPhoto(null)}
            >
              ×
            </button>
            <img src={selectedPhoto.foto} alt={`Selfie presensi ${selectedPhoto.matkul}`} />
            <p>{selectedPhoto.matkul} · {selectedPhoto.waktu}</p>
          </section>
        </div>
      )}
    </Page>
  )
}
