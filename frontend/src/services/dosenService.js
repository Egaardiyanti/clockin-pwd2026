import api from "./api";

// Semua endpoint dosen. Bentuk data yang diharapkan ada di frontend/API_DOSEN.md
const data = (response) => response.data.data;

export async function get(url, params) {
  return data(await api.get(`/dosen${url}`, { params }))
}

// durasiMenit null = ditutup manual
export async function bukaSesi(scheduleId, durasiMenit) {
  return data(await api.post("/dosen/attendance-sessions", {
    schedule_id: scheduleId,
    durasi_menit: durasiMenit,
  }))
}

export async function bukaSesiManual(classId, locationId, durasiMenit) {
  return data(await api.post("/dosen/attendance-sessions/open", {
    class_id: classId,
    durasi_menit: durasiMenit,
    ...(locationId === "online" ? { mode: "online" } : { mode: "offline", location_id: locationId }),
  }))
}

export async function aturWaktuSesi(id, durasiMenit) {
  return data(await api.patch(`/dosen/attendance-sessions/${id}/timer`, { durasi_menit: durasiMenit }))
}

export async function tutupSesi(id) {
  return data(await api.patch(`/dosen/attendance-sessions/${id}/close`))
}

// Tanpa id = tambah (POST), dengan id = ubah (PUT)
export async function simpan(resource, id, body) {
  if (body instanceof FormData) {
    // PHP tidak membaca multipart pada PUT, jadi dipakai method spoofing Laravel
    if (id) body.append("_method", "PUT");
    return data(await api.post(`/dosen/${resource}${id ? `/${id}` : ""}`, body))
  }
  const response = id
    ? await api.put(`/dosen/${resource}/${id}`, body)
    : await api.post(`/dosen/${resource}`, body)
  return data(response)
}

export async function hapusPengumuman(id) {
  return api.delete(`/dosen/announcements/${id}`)
}

export async function simpanPertemuan(classId, body) {
  return api.put(`/dosen/classes/${classId}/meeting`, body)
}

export function pesanError(err) {
  if (err.response?.status === 404) return "Data tidak ditemukan, atau endpoint ini belum ada di server.";
  const validasi = Object.values(err.response?.data?.errors ?? {})[0]?.[0];
  return validasi || err.response?.data?.message || "Tidak bisa terhubung ke server.";
}
