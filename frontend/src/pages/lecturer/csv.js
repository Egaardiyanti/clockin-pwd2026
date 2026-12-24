// Pemisah titik koma agar langsung terbagi kolom di Excel berlokal Indonesia
function sel(nilai) {
  let s = String(nilai ?? "");
  if (/^[=+\-@\t\r]/.test(s) && s !== "-") s = `'${s}`; // cegah formula injection
  return `"${s.replaceAll('"', '""')}"`;
}

export function unduhCsv(namaFile, baris) {
  const isi = "\uFEFF" + baris.map((b) => b.map(sel).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([isi], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = namaFile;
  a.click();
  URL.revokeObjectURL(url);
}
