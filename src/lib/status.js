export const STATUS_COLORS = {
  "Surat tugas dibuat": "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300",
  "Perhitungan/SPPD disusun": "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300",
  "Menunggu laporan": "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300",
  "Laporan lengkap": "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300",
  "Menunggu verifikasi": "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300",
  "Revisi": "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300",
  "Selesai": "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300",
};

/**
 * Format angka atau string angka ke format Rupiah menggunakan Regex:
 * Contoh: 1500000 -> "Rp 1.500.000"
 */
export function formatRupiah(value) {
  if (value === null || value === undefined || value === "") return "Rp 0";
  const numStr = String(value).replace(/[^0-9.-]/g, "");
  const num = Math.round(Number(numStr) || 0);
  const formatted = String(num).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `Rp ${formatted}`;
}

/**
 * Regex formatter untuk input live (saat pengguna mengetik):
 * Contoh: "1500000" -> "1.500.000"
 */
export function formatUangRegex(value) {
  if (value === null || value === undefined || value === "") return "";
  const digits = String(value).replace(/\D/g, "");
  if (!digits) return "";
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/**
 * Regex parser untuk mengubah string uang bertitik menjadi integer angka:
 * Contoh: "1.500.000" -> 1500000
 */
export function parseUangRegex(value) {
  if (value === null || value === undefined || value === "") return 0;
  const digits = String(value).replace(/\D/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

export function formatTanggalID(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function hitungHari(mulai, selesai) {
  if (!mulai || !selesai) return 1;
  const a = new Date(mulai);
  const b = new Date(selesai);
  const diff = Math.round((b - a) / (1000 * 60 * 60 * 24)) + 1;
  return diff > 0 ? diff : 1;
}
