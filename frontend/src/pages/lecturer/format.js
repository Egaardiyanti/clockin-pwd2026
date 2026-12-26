export const persen = (n) => (n === null || n === undefined ? "-" : `${n.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`);

export const namaKelas = (k) => `${k.mata_kuliah} - ${k.nama_kelas}`;

// Server mengirim waktu Asia/Jakarta "YYYY-MM-DD HH:mm". Tidak dikonversi lagi oleh browser.
const bulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export function tanggal(s) {
  if (!s) return "-";
  const [t, b, h] = s.slice(0, 10).split("-").map(Number);
  return `${h} ${bulan[b - 1]} ${t}`;
}

export const jam = (s) => (s ? s.slice(-5) : "-");
