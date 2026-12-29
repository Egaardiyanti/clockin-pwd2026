import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../services/authService";
import { homeByRole } from "../components/ProtectedRoute";

const FONT = "'Inter', system-ui, sans-serif";
const FONT_LOGO = "'Poppins', 'Inter', system-ui, sans-serif";
const PAGE_BG = "#F2F7FF";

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
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4 shrink-0 lg:h-[18px] lg:w-[18px]"
    {...line}
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 7.8v.4" />
  </svg>
);

const GroupClockIcon = () => (
  <svg
    viewBox="0 0 64 56"
    className="h-12 w-14 text-blue-600 lg:h-[4.4rem] lg:w-20"
    aria-hidden="true"
  >
    <g fill="currentColor">
      <circle cx="30" cy="9" r="8" />
      <path d="M15 38c0-9 6-14 15-14s15 5 15 14v2H15z" />
      <circle cx="11" cy="19" r="5.5" />
      <path d="M0 38c0-6 4-10 11-10 2 0 3.5.3 5 1-3 3-4.5 6-4.5 10H0z" />
      <circle cx="50" cy="19" r="5.5" />
    </g>
    <circle
      cx="49"
      cy="40"
      r="13"
      fill="#2563EB"
      stroke="#F2F7FF"
      strokeWidth="2.5"
    />
    <path
      d="M49 33v8l5 3"
      stroke="#fff"
      strokeWidth="2.5"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/* ---------- Logo ---------- */
function UadLogo() {
  return (
    <img
      src="/logo-uad-color.png"
      alt="Universitas Ahmad Dahlan"
      className="h-auto w-full max-w-full object-contain lg:w-60"
    />
  );
}

function ClockInLogo() {
  return (
    <h2
      className="relative inline-block max-w-full font-extrabold leading-none text-[#333] text-[clamp(2.8rem,12vw,5.5rem)] lg:text-[6.7vw] 2xl:text-[7.2rem]"
      style={{
        fontFamily: FONT_LOGO,
        letterSpacing: "-0.015em",
        paddingTop: "0.62em",
      }}
    >
      <svg
        viewBox="0 0 170 90"
        aria-hidden="true"
        className="absolute"
        style={{
          left: "0.45em",
          top: "0.12em",
          width: "1.7em",
          height: "0.9em",
          overflow: "visible",
        }}
        fill="none"
        stroke="#2563EB"
        strokeLinecap="round"
      >
        <path d="M17.4 61.9A70 70 0 0 1 152.6 61.9" strokeWidth="7" />
        <path d="M85 80V38M85 80L122 63" strokeWidth="6" />
      </svg>
      Clock<span className="italic text-blue-600">In</span>
    </h2>
  );
}

function Tagline() {
  return (
    <p className="relative z-10 text-[15px] italic font-medium leading-relaxed text-[#102650] [text-shadow:0_1px_3px_rgba(255,255,255,0.95)] sm:text-lg lg:text-[1.2vw]">
      Hadir tepat waktu,
      <br />
      untuk masa depan yang{" "}
      <span className="font-semibold text-blue-600">lebih baik.</span>
    </p>
  );
}

/* ---------- Background ---------- */
const gradBlue = (id) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stopColor="#3B82F6" />
    <stop offset="1" stopColor="#1D4ED8" />
  </linearGradient>
);

function Background() {
  const arc = {
    fill: "none",
    stroke: "#93C5FD",
    strokeWidth: 1.5,
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* DESKTOP */}
      <div className="hidden lg:block">
        <div
          className="absolute bottom-0 left-0"
          style={{ width: "58%", height: "74%" }}
        >
          <img
            src="/gedung-uad.jpg"
            alt=""
            className="h-full w-full object-cover"
            style={{
              objectPosition: "82% 50%",
              opacity: 0.5,
              filter: "saturate(0.4) brightness(1.12)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to right, transparent 30%, ${PAGE_BG} 98%)`,
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to bottom, ${PAGE_BG} 0%, transparent 50%)`,
            }}
          />
        </div>

        <svg
          className="absolute right-0"
          style={{ top: "26%", width: "11.5%" }}
          viewBox="0 0 192 380"
        >
          {[0, 1, 2, 3].map((k) => (
            <g
              key={k}
              fill="#DBEAFE"
              fillOpacity=".45"
              stroke="#BFDBFE"
              strokeWidth="1.5"
            >
              <circle cx="190" cy={50 + k * 100} r="62" />
              <circle cx="128" cy={100 + k * 100} r="62" />
            </g>
          ))}
        </svg>

        <svg
          className="absolute top-0"
          style={{ left: "33.5%", width: "52.6%" }}
          viewBox="560 0 880 260"
        >
          <defs>
            {gradBlue("gTop")}
            <clipPath id="clipTop">
              <path d="M650 0C690 92 770 152 870 172C968 150 1075 80 1135 0Z" />
            </clipPath>
          </defs>
          <path d="M580 0C610 120 750 215 940 245" {...arc} />
          <path d="M1425 0C1405 85 1330 145 1235 188" {...arc} />
          <path
            d="M650 0C690 92 770 152 870 172C968 150 1075 80 1135 0Z"
            fill="url(#gTop)"
          />
          <ellipse
            cx="770"
            cy="20"
            rx="120"
            ry="95"
            fill="#93C5FD"
            fillOpacity=".55"
            clipPath="url(#clipTop)"
          />
        </svg>

        <svg
          className="absolute bottom-0 left-0"
          style={{ width: "21.5%" }}
          viewBox="0 720 360 221"
        >
          <defs>{gradBlue("gBL")}</defs>
          <path d="M0 730C120 742 285 845 340 941H0Z" fill="url(#gBL)" />
          <path
            d="M0 800C70 815 150 860 205 941H0Z"
            fill="#1E40AF"
            fillOpacity=".55"
          />
        </svg>

        <svg
          className="absolute bottom-0 right-0"
          style={{ width: "29.4%" }}
          viewBox="1180 620 492 321"
        >
          <defs>{gradBlue("gBR")}</defs>
          <circle cx="1400" cy="975" r="190" fill="#DBEAFE" fillOpacity=".75" />
          <path
            d="M1195 941C1235 868 1340 825 1470 822C1550 822 1620 840 1672 872"
            {...arc}
          />
          <path
            d="M1505 638C1580 642 1640 665 1672 690"
            fill="none"
            stroke="#60A5FA"
            strokeWidth="2"
          />
          <path
            d="M1505 676C1590 682 1648 702 1672 720V941H1610C1606 840 1570 738 1505 702Z"
            fill="url(#gBR)"
          />
        </svg>
      </div>

      {/* MOBILE DAN TABLET */}
      <div className="lg:hidden">
        <div
          className="absolute right-0 top-[11%]"
          style={{ width: "78%", height: "34%" }}
        >
          <img
            src="/gedung-uad.jpg"
            alt=""
            className="h-full w-full object-cover"
            style={{
              objectPosition: "88% 50%",
              opacity: 0.55,
              filter: "saturate(0.45) brightness(1.05)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to left, transparent 35%, ${PAGE_BG} 100%)`,
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to bottom, ${PAGE_BG} 0%, transparent 35%, transparent 65%, ${PAGE_BG} 100%)`,
            }}
          />
        </div>

        <svg className="absolute right-0 top-0 w-full" viewBox="0 0 852 300">
          <defs>
            {gradBlue("gMT")}
            <clipPath id="clipMT">
              <path d="M430 0H852V270C780 232 650 205 565 112C520 68 470 28 430 0Z" />
            </clipPath>
          </defs>
          <path
            d="M370 0C400 120 520 205 700 242C770 257 820 272 852 292"
            {...arc}
          />
          <path
            d="M430 0H852V270C780 232 650 205 565 112C520 68 470 28 430 0Z"
            fill="url(#gMT)"
          />
          <circle
            cx="770"
            cy="150"
            r="125"
            fill="#60A5FA"
            fillOpacity=".5"
            clipPath="url(#clipMT)"
          />
        </svg>

        <svg
          className="absolute bottom-0 left-0 w-full"
          viewBox="0 1560 852 286"
        >
          <defs>{gradBlue("gMB")}</defs>
          <path d="M0 1578C130 1572 260 1630 420 1720V1846H0Z" fill="#DBEAFE" />
          <path d="M300 1846C480 1770 680 1650 852 1620" {...arc} />
          <path
            d="M852 1640C770 1650 650 1725 565 1846H852Z"
            fill="url(#gMB)"
          />
          <path
            d="M852 1735C800 1750 745 1795 712 1846H852Z"
            fill="#1E40AF"
            fillOpacity=".5"
          />
        </svg>
      </div>
    </div>
  );
}

/* ---------- Halaman Login ---------- */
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
    "flex min-w-0 items-center gap-2.5 rounded-full border border-slate-200 bg-white/70 px-4 py-3 text-slate-700 sm:gap-3 sm:px-5 " +
    "focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-500/25 lg:gap-4 lg:px-6 lg:py-[1.05rem]";

  const input =
    "min-w-0 w-full bg-transparent text-[14px] text-slate-800 placeholder:text-slate-400 focus:outline-none sm:text-[15px] lg:text-lg";

  return (
    <div
      className="relative min-h-[100svh] w-full overflow-x-hidden lg:h-[100svh] lg:min-h-0 lg:overflow-hidden"
      style={{ fontFamily: FONT, background: PAGE_BG }}
    >
      <Background />

      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1800px] flex-col px-4 pb-7 pt-5 sm:px-8 sm:pb-9 sm:pt-7 md:px-10 lg:h-full lg:min-h-0 lg:px-[5%] lg:py-5 xl:px-[6.3%]">
        {/* HEADER LOGO */}
        <header className="flex w-full flex-row items-center justify-between gap-2 sm:gap-4 lg:gap-6">
          <div className="w-[34%] min-w-0 shrink-0 sm:w-[34%] lg:w-60">
            <UadLogo />
          </div>

          <div className="min-w-0 flex-1 lg:w-[48vw] lg:flex-none lg:max-w-[560px]">
            <img
              src="/logo-unggul.png"
              alt="Akreditasi unggul dan pemeringkatan Universitas Ahmad Dahlan"
              className="block h-auto w-full object-contain"
            />
          </div>
        </header>

        <div className="flex flex-1 flex-col items-center lg:min-h-0 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          {/* BRAND CLOCKIN */}
          <section className="relative -translate-y-3 sm:-translate-y-4 lg:-translate-y-6 mt-5 flex w-full flex-col items-center text-center sm:mt-7 lg:mt-0 lg:w-auto lg:min-w-0 lg:flex-1 lg:items-start lg:text-left lg:ml-[3%] xl:ml-[7%]">
            {" "}
            <svg
              viewBox="0 0 45 50"
              className="mb-3 h-8 w-8 self-start sm:mb-4 sm:h-10 sm:w-9 lg:hidden"
              aria-hidden="true"
              fill="#60A5FA"
              fillOpacity=".85"
            >
              {[0, 1, 2, 3].map((c) =>
                [0, 1, 2, 3].map((r) => (
                  <circle
                    key={c + "-" + r}
                    cx={3 + c * 13}
                    cy={3 + r * 14}
                    r="3"
                  />
                )),
              )}
            </svg>
            <ClockInLogo />
            <p className="mt-2 text-[13px] leading-snug text-slate-800 sm:mt-3 sm:text-base lg:mt-5 lg:text-[1.9vw]">
              Sistem Presensi Mahasiswa
              <br />
              Universitas Ahmad Dahlan
            </p>
            <div className="mt-6 hidden h-[5px] w-[4.5vw] rounded-full bg-blue-600 lg:block" />
            <div className="mt-9 hidden lg:block">
              <Tagline />
            </div>
          </section>

          {/* KARTU LOGIN */}
          <section className="mt-6 w-full max-w-[440px] self-center sm:mt-8 md:max-w-[480px] lg:mt-0 lg:mr-[1%] lg:w-[39%] lg:max-w-[36rem] lg:shrink-0 lg:self-auto">
            {" "}
            <div
              className="rounded-[1.5rem] px-5 py-6 sm:rounded-[2rem] sm:px-8 sm:py-7 lg:px-[8%] lg:py-5"
              style={{
                background: "rgba(255,255,255,0.92)",
                border: "1px solid rgba(255,255,255,0.95)",
                boxShadow: "0 30px 80px -25px rgba(37,99,235,0.35)",
              }}
            >
              <div className="flex flex-col items-center text-center">
                <GroupClockIcon />

                <h1 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl lg:mt-2 lg:text-2xl xl:text-3xl">
                  Login ke Akun Anda
                </h1>

                <p className="mt-1 text-[13px] text-slate-600 sm:text-base lg:text-lg">
                  Untuk melakukan presensi mahasiswa
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                className="mt-5 space-y-3 sm:mt-6 lg:mt-5 lg:space-y-3 xl:space-y-4"
                noValidate
              >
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
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                    className="rounded-full p-0.5 text-slate-600 hover:text-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <EyeIcon off={!showPassword} />
                  </button>
                </label>

                <div className="text-right">
                  <Link to="/lupa-password" className="text-sm font-medium text-blue-600 hover:underline">
                    Lupa password?
                  </Link>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-full py-3 text-base font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:brightness-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 lg:py-[1.1rem] lg:text-xl"
                  style={{
                    background: "linear-gradient(90deg,#2563EB,#1D4ED8)",
                  }}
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

              <div className="my-4 flex items-center gap-3 text-xs text-slate-500 sm:my-5 lg:my-4 lg:gap-4 lg:text-sm">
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

        {/* TAGLINE HP */}
        <div className="mt-6 pb-2 text-center sm:mt-8 lg:hidden">
          <Tagline />
          <div className="mt-3 h-[4px] w-12 rounded-full bg-blue-600 mx-auto" />
        </div>
      </div>
    </div>
  );
}
