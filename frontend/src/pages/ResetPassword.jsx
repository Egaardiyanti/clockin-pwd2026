import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../services/api";
import AuthCard, { field, button } from "./AuthCard";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const email = params.get("email");
  const [password, setPassword] = useState("");
  const [konfirmasi, setKonfirmasi] = useState("");
  const [loading, setLoading] = useState(false);
  const [sukses, setSukses] = useState("");
  const [error, setError] = useState("");

  const simpan = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/reset-password", {
        token, email, password, password_confirmation: konfirmasi,
      });
      setSukses(res.data.message);
    } catch (err) {
      setError(
        err.response?.status === 429
          ? "Terlalu banyak percobaan. Coba lagi dalam 1 menit."
          : err.response?.data?.message || "Gagal mengubah password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Buat Password Baru">
      {!token || !email ? (
        <p role="alert" className="text-center text-sm text-red-700">Tautan reset tidak lengkap.</p>
      ) : sukses ? (
        <p role="status" className="text-center text-sm text-green-700">{sukses}</p>
      ) : (
        <form onSubmit={simpan} className="space-y-3">
          <input type="password" required minLength={8} maxLength={72} autoComplete="new-password"
            aria-label="Password baru" placeholder="Password baru (min. 8 karakter)"
            value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
          <input type="password" required autoComplete="new-password"
            aria-label="Ulangi password baru" placeholder="Ulangi password baru"
            value={konfirmasi} onChange={(e) => setKonfirmasi(e.target.value)} className={field} />
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={loading} className={button}>
            {loading ? "Menyimpan..." : "Simpan password"}
          </button>
        </form>
      )}
    </AuthCard>
  );
}
