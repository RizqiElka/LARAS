import { useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { exchangeSsoCode, saveAuthSession } from "@/service/authService";

export const layout = false;
export const title = "SSO Callback";

export default function SsoCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const exchangedRef = useRef(false);

  useEffect(() => {
    const code = searchParams.get("code");
    const token = searchParams.get("token");

    if (!code && !token) {
      setError("Kode atau token SSO tidak ditemukan pada URL callback.");
      return;
    }

    if (exchangedRef.current) return;
    exchangedRef.current = true;

    // Timeout pengaman 10 detik agar tidak loading selamanya jika server tidak merespons
    const timer = setTimeout(() => {
      setError("Proses verifikasi SSO memakan waktu terlalu lama. Silakan coba login kembali.");
    }, 10000);

    exchangeSsoCode(code ? { code } : { token })
      .then((data) => {
        clearTimeout(timer);
        saveAuthSession(data);
        navigate("/dashboard", { replace: true });
      })
      .catch((err) => {
        clearTimeout(timer);
        const msg =
          err?.response?.data?.message ||
          "Gagal memverifikasi sesi SSO dengan BAPERAN. Kode mungkin sudah kedaluwarsa atau tidak valid.";
        setError(msg);
      });

    return () => {
      clearTimeout(timer);
    };
  }, [searchParams, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {error ? (
          <>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h1 className="mt-3 text-lg font-semibold text-rose-700 dark:text-rose-400">
              Login SSO Gagal
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {error}
            </p>
            <button
              type="button"
              onClick={() => navigate("/login", { replace: true })}
              className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#7a1329] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#631021]"
            >
              Kembali ke Halaman Login
            </button>
          </>
        ) : (
          <>
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#7a1329]" />
            <h1 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
              Memproses Login SSO BAPERAN...
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Mohon tunggu sebentar, sedang menyinkronkan akun Anda.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
