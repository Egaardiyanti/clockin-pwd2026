import Page, { Card, Rows } from './Page'

// Tampilan saja: tombol simpan dan upload belum tersambung ke backend.
export default function Profile() {
  return (
    <Page judul="Profil Saya">
      <div className="sd-grid">
        <Card judul="Data mahasiswa" icon="user">
          <div className="sd-photo">Foto profil</div>
          <button className="sd-btn">Upload foto</button>
          <Rows data={[['Nama', '[Nama]'], ['NIM (terkunci)', '[NIM]'], ['Email', '[Email]'], ['Program studi', '[Prodi]'], ['Fakultas', '[Fakultas]'], ['Semester', '[Semester]'], ['Nomor HP', '[Nomor]'], ['Status', 'Aktif']]} />
        </Card>
        <Card judul="Edit profil" icon="pencil">
          <div className="sd-tools">
            <input className="sd-input" placeholder="Nama lengkap" />
            <input className="sd-input" placeholder="Nomor HP" />
          </div>
          <button className="sd-btn">Simpan perubahan</button>
        </Card>
        <Card judul="Ubah password" icon="lock" className="sd-full">
          <div className="sd-tools">
            <input className="sd-input" type="password" placeholder="Password lama" />
            <input className="sd-input" type="password" placeholder="Password baru" />
            <input className="sd-input" type="password" placeholder="Konfirmasi" />
          </div>
          <button className="sd-btn">Ubah password</button>
        </Card>
      </div>
    </Page>
  )
}
