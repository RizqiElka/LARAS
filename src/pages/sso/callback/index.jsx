import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { exchangeSsoCode, saveAuthSession } from "@/service/authService";

export const layout = false;
export const title = "SSO Callback";

export default function SsoCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  useEffect(() => {
    const code = searchParams.get("code");
    const token = searchParams.get("token");
    if (!code && !token) {
      setError("Kode atau token SSO tidak ditemukan pada URL callback.");
      return;
    }

    let cancelled = false;

    exchangeSsoCode(code ? { code } : { token })
      .then((data) => {
        if (cancelled) return;
        saveAuthSession(data);
        navigate("/dashboard", { replace: true });
      })
      .catch((err) => {
        if (cancelled) return;
        const msg =
          err?.response?.data?.message ||
          "Gagal memverifikasi sesi SSO dengan BAPERAN.";
        setError(msg);
      });

    return () => {
      cancelled = true;
    };
  }, [searchParams, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {error ? (
          <>
            <h1 className="text-lg font-semibold text-rose-700 dark:text-rose-400">
              Login SSO Gagal
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {error}
            </p>
            <button
              type="button"
              onClick={() => navigate("/login", { replace: true })}
              className="mt-5 inline-flex items-center justify-center rounded-lg bg-rose-700 px-4 py-2 text-sm font-medium text-white hover:bg-rose-800"
            >
              Kembali ke Halaman Login
            </button>
          </>
        ) : (
          <>
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-rose-700" />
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
