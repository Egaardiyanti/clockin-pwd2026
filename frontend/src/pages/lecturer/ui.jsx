export function Kartu({ judul, children }) {
  return (
    <section className="dsn-kartu">
      {judul && <h2>{judul}</h2>}
      {children}
    </section>
  );
}

// Menampilkan memuat / error, lalu isi jika data sudah ada
export function Status({ sumber, children }) {
  if (sumber.memuat) return <p className="dsn-redup" role="status">Memuat...</p>;
  if (sumber.error) {
    return (
      <div className="dsn-error" role="alert">
        <span>{sumber.error}</span>
        <button type="button" className="dsn-btn sekunder" onClick={sumber.muatUlang}>Coba lagi</button>
      </div>
    );
  }
  return sumber.data ? children(sumber.data) : null;
}

// kolom: [{ judul, isi: (baris) => node }]. Di HP tiap baris menjadi satu blok.
export function Tabel({ kolom, baris, kosong, kunci = (b) => b.id }) {
  if (!baris?.length) return <p className="dsn-redup">{kosong}</p>;
  return (
    <div className="dsn-gulir">
      <table className="dsn-tabel">
        <thead>
          <tr>{kolom.map((k, i) => <th key={i}>{k.judul}</th>)}</tr>
        </thead>
        <tbody>
          {baris.map((b, i) => (
            <tr key={kunci(b) ?? i}>
              {kolom.map((k, j) => <td key={j} data-label={k.judul}>{k.isi(b)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pilihan({ label, value, onChange, children }) {
  return (
    <label className="dsn-field">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>{children}</select>
    </label>
  );
}

export function Isian({ label, ...props }) {
  return (
    <label className="dsn-field">
      {label}
      <input {...props} />
    </label>
  );
}
