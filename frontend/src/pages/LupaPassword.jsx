import { useState } from "react";
import api from "../services/api";
import AuthCard, { field, button } from "./AuthCard";

export default function LupaPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sukses, setSukses] = useState("");
  const [error, setError] = useState("");

  const kirim = async (e) => {
    e.preventDefault();
    setError("");
    setSukses("");
    setLoading(true);
    try {
      const res = await api.post("/forgot-password", { email });
      setSukses(res.data.message);
    } catch (err) {
      setError(
        err.response?.status === 429
          ? "Terlalu banyak percobaan. Coba lagi dalam 1 menit."
          : err.response?.data?.message || "Gagal mengirim permintaan."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Lupa Password">
      <p className="mb-4 text-center text-sm text-slate-600">
        Khusus dosen dan mahasiswa. Masukkan email akun Anda untuk menerima tautan reset.
      </p>
      <form onSubmit={kirim} className="space-y-3">
        <input type="email" required autoComplete="email" aria-label="Email" placeholder="Email"
          value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
        {sukses && <p role="status" className="text-sm text-green-700">{sukses}</p>}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={loading} className={button}>
          {loading ? "Mengirim..." : "Kirim tautan reset"}
        </button>
      </form>
    </AuthCard>
  );
}
