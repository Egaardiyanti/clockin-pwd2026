import { useCallback, useEffect, useState } from "react";
import { get, pesanError } from "../../services/dosenService";

// url null = belum perlu memuat. muatUlang() mempertahankan data lama selagi memuat.
export default function useData(url, params) {
  const kunci = url ? JSON.stringify([url, params ?? {}]) : null;
  const [versi, setVersi] = useState(0);
  const [hasil, setHasil] = useState({ kunci: null, data: null, error: "" });

  useEffect(() => {
    if (!kunci) return;
    let batal = false;

    async function muatData() {
      const [u, p] = JSON.parse(kunci);
      try {
        const data = await get(u, p);
        if (!batal) setHasil({ kunci, data, error: "" });
      } catch (error) {
        if (!batal) setHasil({ kunci, data: null, error: pesanError(error) });
      }
    }

    muatData();
    return () => {
      batal = true;
    };
  }, [kunci, versi]);

  const cocok = hasil.kunci === kunci;
  return {
    data: cocok ? hasil.data : null,
    error: cocok ? hasil.error : "",
    memuat: Boolean(kunci) && !cocok,
    muatUlang: useCallback(() => setVersi((v) => v + 1), []),
  };
}
