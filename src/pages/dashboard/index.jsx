import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Calculator, ClipboardList, CheckCircle2, ArrowRight } from "lucide-react";
import { getDashboardSummary } from "@/service/dashboardService";
import { formatRupiah, formatTanggalID } from "@/lib/status";
import PageHeader from "@/components/shared/PageHeader";
import StatusBadge from "@/components/shared/StatusBadge";
import { TableEmpty } from "@/components/shared/EmptyState";

export const title = "Beranda";

const ALUR = [
  { step: 1, title: "Surat Tugas", desc: "Admin memilih pegawai (API Bapperan) & menerbitkan Surat Tugas", to: "/surat-tugas", icon: FileText },
  { step: 2, title: "SPPD & Biaya", desc: "Super Admin menyusun SPPD & menghitung biaya Perwal terbaru", to: "/sppd", icon: Calculator },
  { step: 3, title: "Laporan Dinas", desc: "Pegawai mengisi laporan hasil perjalanan & unggah foto dokumentasi", to: "/perjalanan-dinas", icon: ClipboardList },
  { step: 4, title: "Verifikasi", desc: "Sekretaris memeriksa checklist kelengkapan & menyetujui", to: "/verifikasi", icon: CheckCircle2 },
];

export default function Dashboard() {
  const [summary, setSummary] = useState({
    stats: { total: 0, sppd_disusun: 0, menunggu_laporan: 0, menunggu_verifikasi: 0, selesai: 0 },
    recent: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardSummary()
      .then((res) => setSummary(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: "Total Perjalanan", value: summary.stats.total },
    { label: "SPPD Disusun", value: summary.stats.sppd_disusun },
    { label: "Menunggu Laporan", value: summary.stats.menunggu_laporan },
    { label: "Menunggu Verifikasi", value: summary.stats.menunggu_verifikasi },
    { label: "Selesai", value: summary.stats.selesai },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard LARAS"
        description="Sistem Manajemen Perjalanan Dinas Terpadu (Alur: Surat Tugas → SPPD → Laporan → Verifikasi)."
      />

      {/* Statistik */}
      <dl className="grid grid-cols-2 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-5 sm:divide-x sm:divide-y-0">
        {cards.map(({ label, value }) => (
          <div key={label} className="px-5 py-4">
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {loading ? "-" : value}
            </dd>
          </div>
        ))}
      </dl>

      {/* Alur Proses */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ALUR.map(({ step, title, desc, to, icon: Icon }) => (
          <Link
            key={step}
            to={to}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-rose-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-rose-800"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-xs font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                  {step}
                </span>
                <Icon className="h-4 w-4 text-slate-400 group-hover:text-rose-700 dark:group-hover:text-rose-400" />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{desc}</p>
            </div>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-rose-700 dark:text-rose-400">
              Buka modul <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>

      {/* Aktivitas Terakhir */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Perjalanan Dinas Terbaru
          </h2>
          <Link to="/perjalanan-dinas" className="text-xs font-medium text-rose-700 hover:underline dark:text-rose-400">
            Lihat semua
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="px-5 py-2.5 font-medium">No. Surat Tugas</th>
                <th className="px-5 py-2.5 font-medium">Instansi Tujuan</th>
                <th className="px-5 py-2.5 font-medium">Tanggal</th>
                <th className="px-5 py-2.5 font-medium">Total SPPD</th>
                <th className="px-5 py-2.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {(loading || summary.recent.length === 0) && (
                <TableEmpty
                  colSpan={5}
                  loading={loading}
                  emptyText="Belum ada data perjalanan dinas. Mulai dengan membuat Surat Tugas."
                />
              )}
              {!loading &&
                summary.recent.map((row) => (
                  <tr key={row.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                    <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100">
                      {row.nomor_surat || "-"}
                    </td>
                    <td className="px-5 py-3 text-slate-600 dark:text-slate-300">{row.tempat_tujuan}</td>
                    <td className="px-5 py-3 tabular-nums text-xs text-slate-500 dark:text-slate-400">
                      {formatTanggalID(row.tanggal_berangkat)} – {formatTanggalID(row.tanggal_kembali)}
                    </td>
                    <td className="px-5 py-3 tabular-nums text-slate-700 dark:text-slate-200">
                      {row.total_sppd ? formatRupiah(row.total_sppd) : "-"}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={row.status} />
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
