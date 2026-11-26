import { LogIn, ExternalLink, ShieldCheck } from "lucide-react";
import { getSsoAuthorizeUrl } from "@/service/authService";

export const layout = false;
export const title = "Masuk via BAPERAN";

export default function LoginPage() {
  const portalUrl = (
    import.meta.env.VITE_SSO_URL || "http://localhost:8002"
  ).replace(/\/+$/, "");

  const handleSsoLogin = () => {
    window.location.href = getSsoAuthorizeUrl();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-700 text-white shadow-sm">
          <ShieldCheck className="h-7 w-7" />
        </div>

        <h1 className="mt-5 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          LARAS BAPERAN
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Laporan Administrasi Rekap Anggaran Surat Tugas
        </p>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
          Akses aplikasi <strong>LARAS</strong> terintegrasi menggunakan akun
          pusat <strong>BAPERAN</strong>. Silakan masuk melalui portal BAPERAN
          atau lanjutkan dengan SSO di bawah ini.
        </div>

        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={handleSsoLogin}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-800"
          >
            <LogIn className="h-4 w-4" />
            Masuk dengan SSO BAPERAN
          </button>

          <a
            href={`${portalUrl}/welcome`}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ExternalLink className="h-4 w-4" />
            Kembali ke Portal Aplikasi BAPERAN
          </a>
        </div>
      </div>
    </div>
  );
}
