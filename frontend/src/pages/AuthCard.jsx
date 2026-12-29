import { Link } from "react-router-dom";

export const field =
  "w-full rounded-full border border-slate-200 bg-white px-5 py-3 text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/25";

export const button =
  "w-full rounded-full bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60";

export default function AuthCard({ title, children }) {
  return (
    <main className="flex min-h-[100svh] items-center justify-center bg-[#F2F7FF] px-4 py-8">
      <div className="w-full max-w-[440px] rounded-[2rem] bg-white px-6 py-8 shadow-xl shadow-blue-600/10 sm:px-8">
        <img src="/logo-uad-color.png" alt="Universitas Ahmad Dahlan" className="mx-auto w-44" />
        <h1 className="my-5 text-center text-2xl font-bold text-slate-900">{title}</h1>
        {children}
        <p className="mt-5 text-center text-sm">
          <Link to="/login" className="font-medium text-blue-600 hover:underline">
            Kembali ke login
          </Link>
        </p>
      </div>
    </main>
  );
}
