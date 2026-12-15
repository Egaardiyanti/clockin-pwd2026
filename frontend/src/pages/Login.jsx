import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../services/authService";
import { homeByRole } from "../components/ProtectedRoute";

/* =========================================================
   Login ClockIn – Universitas Ahmad Dahlan
   Aset yang dibutuhkan di folder public/:
   - gedung-uad.jpg  (foto gedung, sudah disediakan)
   Font (opsional tapi disarankan):  npm i @fontsource/inter @fontsource/poppins
   ========================================================= */

const FONT = "'Inter', system-ui, sans-serif";
const FONT_LOGO = "'Poppins', 'Inter', system-ui, sans-serif";
const PAGE_BG = "#FFF8F2";

/* ---------- Ikon ---------- */
const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};
const iconCls = "h-5 w-5 shrink-0 lg:h-6 lg:w-6";

const UserIcon = () => (
  <svg viewBox="0 0 24 24" className={iconCls} {...line}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7" />
  </svg>
);
const LockIcon = () => (
  <svg viewBox="0 0 24 24" className={iconCls} {...line}>
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    <circle cx="12" cy="15.5" r="1" fill="currentColor" />
  </svg>
);
const EyeIcon = ({ off }) => (
  <svg viewBox="0 0 24 24" className={iconCls} {...line}>
    <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M4 4l16 16" />}
  </svg>
);
const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" {...line} strokeWidth={2.2}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
const InfoIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 lg:h-[18px] lg:w-[18px]" {...line}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 7.8v.4" />
  </svg>
);

const GroupClockIcon = () => (
  <svg viewBox="0 0 64 56" className="h-12 w-14 text-orange-500 lg:h-[4.4rem] lg:w-20" aria-hidden="true">
    <g fill="currentColor">
      <circle cx="30" cy="9" r="8" />
      <path d="M15 38c0-9 6-14 15-14s15 5 15 14v2H15z" />
      <circle cx="11" cy="19" r="5.5" />
      <path d="M0 38c0-6 4-10 11-10 2 0 3.5.3 5 1-3 3-4.5 6-4.5 10H0z" />
      <circle cx="50" cy="19" r="5.5" />
    </g>
    <circle cx="49" cy="40" r="13" fill="#F97316" stroke="#FFF8F2" strokeWidth="2.5" />
    <path d="M49 33v8l5 3" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ---------- Logo ---------- */
/* Kalau kamu punya file logo resmi, ganti isi komponen ini dengan <img src="/logo-uad.png" /> */
function UadLogo() {
  return (
    <div className="flex items-center gap-3">
      <span className="text-4xl font-medium leading-none tracking-tight text-orange-500 lg:text-[3.4vw]">UAD</span>
      <span className="h-8 w-px bg-slate-400/70 lg:h-[2.6vw]" />
      <span className="text-[13px] font-semibold leading-tight text-slate-700 lg:text-[1.05vw]">
        Universitas
        <br />
        Ahmad Dahlan
      </span>
    </div>
  );
}

/* Kalau sudah punya logo ClockIn jadi, ganti dengan <img src="/logo-clockin.png" /> */
function ClockInLogo() {
  return (
    <h2
      className="relative inline-block font-extrabold leading-none text-[#333] text-[13.5vw] sm:text-[5.5rem] lg:text-[6.7vw] 2xl:text-[7.8rem]"
      style={{ fontFamily: FONT_LOGO, letterSpacing: "-0.015em", paddingTop: "0.62em" }}
    >
      <svg
        viewBox="0 0 170 90"
        aria-hidden="true"
        className="absolute"
        style={{ left: "0.45em", top: "0.12em", width: "1.7em", height: "0.9em", overflow: "visible" }}
        fill="none"
        stroke="#F97316"
        strokeLinecap="round"
      >
        <path d="M17.4 61.9A70 70 0 0 1 152.6 61.9" strokeWidth="7" />
        <path d="M85 80V38M85 80L122 63" strokeWidth="6" />
      </svg>
      Clock<span className="italic text-orange-500">In</span>
    </h2>
  );
}

function Tagline() {
  return (
    <p className="text-[15px] italic leading-snug text-slate-800 sm:text-lg lg:text-[1.35vw]">
      Hadir tepat waktu,
      <br />
      untuk masa depan yang <span className="text-orange-500">lebih baik.</span>
    </p>
  );
}

/* ---------- Latar ---------- */
const gradOrange = (id) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stopColor="#FF8F26" />
    <stop offset="1" stopColor="#F2650A" />
  </linearGradient>
);

function Background() {
  const arc = { fill: "none", stroke: "#F8B88A", strokeWidth: 1.5 };
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* ===== DESKTOP ===== */}
      <div className="hidden lg:block">
        {/* foto gedung */}
        <div className="absolute bottom-0 left-0" style={{ width: "58%", height: "74%" }}>
          <img
            src="/gedung-uad.jpg"
            alt=""
            className="h-full w-full object-cover"
            style={{ objectPosition: "82% 50%", opacity: 0.5, filter: "saturate(0.4) brightness(1.12)" }}
          />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to right, transparent 30%, ${PAGE_BG} 98%)` }} />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${PAGE_BG} 0%, transparent 50%)` }} />
        </div>

        {/* motif batik kanan */}
        <svg className="absolute right-0" style={{ top: "26%", width: "11.5%" }} viewBox="0 0 192 380">
          {[0, 1, 2, 3].map((k) => (
            <g key={k} fill="#FFEBDC" fillOpacity=".45" stroke="#FBD7BB" strokeWidth="1.5">
              <circle cx="190" cy={50 + k * 100} r="62" />
              <circle cx="128" cy={100 + k * 100} r="62" />
            </g>
          ))}
        </svg>

        {/* bentuk atas */}
        <svg className="absolute top-0" style={{ left: "33.5%", width: "52.6%" }} viewBox="560 0 880 260">
          <defs>
            {gradOrange("gTop")}
            <clipPath id="clipTop">
              <path d="M650 0C690 92 770 152 870 172C968 150 1075 80 1135 0Z" />
            </clipPath>
          </defs>
          <path d="M580 0C610 120 750 215 940 245" {...arc} />
          <path d="M1425 0C1405 85 1330 145 1235 188" {...arc} />
          <path d="M650 0C690 92 770 152 870 172C968 150 1075 80 1135 0Z" fill="url(#gTop)" />
          <ellipse cx="770" cy="20" rx="120" ry="95" fill="#FFB466" fillOpacity=".55" clipPath="url(#clipTop)" />
        </svg>

        {/* bentuk kiri bawah */}
        <svg className="absolute bottom-0 left-0" style={{ width: "21.5%" }} viewBox="0 720 360 221">
          <defs>{gradOrange("gBL")}</defs>
          <path d="M0 730C120 742 285 845 340 941H0Z" fill="url(#gBL)" />
          <path d="M0 800C70 815 150 860 205 941H0Z" fill="#E55A00" fillOpacity=".55" />
        </svg>

        {/* bentuk kanan bawah */}
        <svg className="absolute bottom-0 right-0" style={{ width: "29.4%" }} viewBox="1180 620 492 321">
          <defs>{gradOrange("gBR")}</defs>
          <circle cx="1400" cy="975" r="190" fill="#FFE8D6" fillOpacity=".75" />
          <path d="M1195 941C1235 868 1340 825 1470 822C1550 822 1620 840 1672 872" {...arc} />
          <path d="M1505 638C1580 642 1640 665 1672 690" fill="none" stroke="#F9A25F" strokeWidth="2" />
          <path d="M1505 676C1590 682 1648 702 1672 720V941H1610C1606 840 1570 738 1505 702Z" fill="url(#gBR)" />
        </svg>
      </div>

      {/* ===== MOBILE ===== */}
      <div className="lg:hidden">
        {/* foto gedung */}
        <div className="absolute right-0 top-[11%]" style={{ width: "78%", height: "34%" }}>
          <img
            src="/gedung-uad.jpg"
            alt=""
            className="h-full w-full object-cover"
            style={{ objectPosition: "88% 50%", opacity: 0.55, filter: "saturate(0.45) brightness(1.05)" }}
          />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to left, transparent 35%, ${PAGE_BG} 100%)` }} />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${PAGE_BG} 0%, transparent 35%, transparent 65%, ${PAGE_BG} 100%)` }} />
        </div>

        <svg className="absolute right-0 top-0 w-full" viewBox="0 0 852 300">
          <defs>
            {gradOrange("gMT")}
            <clipPath id="clipMT">
              <path d="M430 0H852V270C780 232 650 205 565 112C520 68 470 28 430 0Z" />
            </clipPath>
          </defs>
          <path d="M370 0C400 120 520 205 700 242C770 257 820 272 852 292" {...arc} />
          <path d="M430 0H852V270C780 232 650 205 565 112C520 68 470 28 430 0Z" fill="url(#gMT)" />
          <circle cx="770" cy="150" r="125" fill="#FFA24A" fillOpacity=".5" clipPath="url(#clipMT)" />
        </svg>

        <svg className="absolute bottom-0 left-0 w-full" viewBox="0 1560 852 286">
          <defs>{gradOrange("gMB")}</defs>
          <path d="M0 1578C130 1572 260 1630 420 1720V1846H0Z" fill="#FFEBDC" />
          <path d="M300 1846C480 1770 680 1650 852 1620" {...arc} />
          <path d="M852 1640C770 1650 650 1725 565 1846H852Z" fill="url(#gMB)" />
          <path d="M852 1735C800 1750 745 1795 712 1846H852Z" fill="#E55A00" fillOpacity=".5" />
        </svg>
      </div>
    </div>
  );
}

/* ---------- Halaman ---------- */
export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(homeByRole[user.role] || "/login");
    } catch (err) {
      setError(err.response?.data?.message || "Login gagal");
    } finally {
      setLoading(false);
    }
  };

  const field =
    "flex items-center gap-3 rounded-full border border-slate-200 bg-white/70 px-5 py-3 text-slate-700 " +
    "focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-500/25 lg:gap-4 lg:px-6 lg:py-[1.05rem]";
  const input =
    "w-full bg-transparent text-[15px] text-slate-800 placeholder:text-slate-400 focus:outline-none lg:text-lg";

  return (
    <div className="relative min-h-screen overflow-hidden" style={{ fontFamily: FONT, background: PAGE_BG }}>
      <Background />

      <div className="relative z-10 flex min-h-screen flex-col px-6 pb-8 pt-8 sm:px-12 lg:px-[6.3%] lg:py-[4.2%]">
        {/* Header */}
        <header className="flex items-start justify-between">
          <UadLogo />
          <div className="hidden items-center gap-3 lg:flex">
            <span className="text-[2.3vw] font-medium leading-none text-orange-500">UAD</span>
            <span className="h-[1.8vw] w-px bg-slate-400/70" />
            <span className="text-[max(11px,0.85vw)] font-semibold leading-tight text-slate-700">
              Pertama
              <br />
              Mencerahkan
            </span>
          </div>
        </header>

        <div className="flex flex-1 flex-col lg:flex-row lg:items-center lg:justify-between">
          {/* Brand */}
          <section className="mt-3 lg:ml-[14%] lg:mt-0 xl:ml-[18%]">
            {/* titik-titik dekorasi (HP) */}
            <svg viewBox="0 0 45 50" className="mb-5 h-12 w-11 lg:hidden" aria-hidden="true" fill="#F9A86A" fillOpacity=".85">
              {[0, 1, 2, 3].map((c) =>
                [0, 1, 2, 3].map((r) => <circle key={c + "-" + r} cx={3 + c * 13} cy={3 + r * 14} r="3" />)
              )}
            </svg>
            <ClockInLogo />
            <p className="mt-3 text-[15px] leading-snug text-slate-800 sm:text-xl lg:mt-5 lg:text-[1.9vw]">
              Sistem Presensi Mahasiswa
              <br />
              Universitas Ahmad Dahlan
            </p>
            <div className="mt-6 hidden h-[5px] w-[4.5vw] rounded-full bg-orange-500 lg:block" />
            <div className="mt-9 hidden lg:block">
              <Tagline />
            </div>
          </section>

          {/* Kartu login */}
          <section className="mt-8 w-full max-w-md self-center lg:mr-[4%] lg:mt-0 lg:w-[38.5%] lg:max-w-[38rem] lg:self-auto">
            <div
              className="rounded-[2rem] px-6 py-7 sm:px-10 lg:px-[10%] lg:py-[8%]"
              style={{
                background: "rgba(255,253,251,0.92)",
                border: "1px solid rgba(255,255,255,0.95)",
                boxShadow: "0 30px 80px -25px rgba(249,115,22,0.40)",
              }}
            >
              <div className="flex flex-col items-center text-center">
                <GroupClockIcon />
                <h1 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl lg:mt-3 lg:text-3xl">Login ke Akun Anda</h1>
                <p className="mt-1 text-[13px] text-slate-600 sm:text-base lg:text-lg">Untuk melakukan presensi mahasiswa</p>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-3 lg:mt-8 lg:space-y-5" noValidate>
                <label className={field}>
                  <UserIcon />
                  <span className="sr-only">Email</span>
                  <input
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    className={input}
                    required
                  />
                </label>

                <label className={field}>
                  <LockIcon />
                  <span className="sr-only">Password</span>
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className={input}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                    className="rounded-full p-0.5 text-slate-600 hover:text-orange-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                  >
                    <EyeIcon off={!showPassword} />
                  </button>
                </label>

                {error && (
                  <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-full py-3 text-base font-semibold text-white shadow-lg shadow-orange-500/30 transition hover:brightness-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 lg:py-[1.1rem] lg:text-xl"
                  style={{ background: "linear-gradient(90deg,#FF7A0F,#F76B00)" }}
                >
                  {loading ? (
                    "Memproses..."
                  ) : (
                    <>
                      Masuk <ArrowIcon />
                    </>
                  )}
                </button>
              </form>

              <div className="my-5 flex items-center gap-4 text-xs text-slate-500 lg:my-6 lg:text-sm">
                <span className="h-px flex-1 bg-slate-200" />
                atau
                <span className="h-px flex-1 bg-slate-200" />
              </div>

              <p className="flex items-center justify-center gap-2 text-center text-xs text-slate-600 lg:text-sm">
                <InfoIcon />
                Butuh bantuan? Hubungi bagian akademik
              </p>
            </div>
          </section>
        </div>

        {/* Tagline (HP) */}
        <div className="mt-8 lg:hidden">
          <Tagline />
          <div className="mt-3 h-[4px] w-12 rounded-full bg-orange-500" />
        </div>
      </div>
    </div>
  );
}
