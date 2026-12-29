import api from "./api";

// Semua endpoint dosen. Bentuk data yang diharapkan ada di frontend/API_DOSEN.md
const data = (res) => res.data.data;

export const get = (url, params) => api.get(`/dosen${url}`, { params }).then(data);

// durasiMenit null = ditutup manual
export const bukaSesi = (scheduleId, durasiMenit) =>
  api.post("/dosen/attendance-sessions", { schedule_id: scheduleId, durasi_menit: durasiMenit }).then(data);

export const bukaSesiManual = (classId, locationId, durasiMenit) =>
  api.post("/dosen/attendance-sessions/open", {
    class_id: classId,
    durasi_menit: durasiMenit,
    ...(locationId === "online" ? { mode: "online" } : { mode: "offline", location_id: locationId }),
  }).then(data);

export const aturWaktuSesi = (id, durasiMenit) =>
  api.patch(`/dosen/attendance-sessions/${id}/timer`, { durasi_menit: durasiMenit }).then(data);

export const tutupSesi = (id) => api.patch(`/dosen/attendance-sessions/${id}/close`).then(data);

// Tanpa id = tambah (POST), dengan id = ubah (PUT)
export function simpan(resource, id, body) {
  if (body instanceof FormData) {
    // PHP tidak membaca multipart pada PUT, jadi dipakai method spoofing Laravel
    if (id) body.append("_method", "PUT");
    return api.post(`/dosen/${resource}${id ? `/${id}` : ""}`, body).then(data);
  }
  return id
    ? api.put(`/dosen/${resource}/${id}`, body).then(data)
    : api.post(`/dosen/${resource}`, body).then(data);
}

export const hapusPengumuman = (id) => api.delete(`/dosen/announcements/${id}`);

export const simpanPertemuan = (classId, body) => api.put(`/dosen/classes/${classId}/meeting`, body);

export function pesanError(err) {
  if (err.response?.status === 404) return "Data tidak ditemukan, atau endpoint ini belum ada di server.";
  const validasi = Object.values(err.response?.data?.errors ?? {})[0]?.[0];
  return validasi || err.response?.data?.message || "Tidak bisa terhubung ke server.";
}
