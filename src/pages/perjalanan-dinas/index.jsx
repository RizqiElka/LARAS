import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { FileText, Download, Calendar, MapPin, Users } from "lucide-react";
import { getPerjalananDinas } from "@/service/perjalananDinasService";
import { ErrorAlert } from "@/utils/alert";
import { formatRupiah, formatTanggalID } from "@/lib/status";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import ProcessTimeline from "@/components/shared/ProcessTimeline";
import StatusBadge from "@/components/shared/StatusBadge";
import { CardEmpty } from "@/components/shared/EmptyState";
import { INPUT_CLASS } from "@/components/shared/FormField";
import DatePickerID from "@/components/DatePickerID";


export const title = "Perjalanan Dinas & Laporan";

const STATUS_OPTIONS = [
  "",
  "Surat tugas dibuat",
  "Perhitungan/SPPD disusun",
  "Menunggu laporan",
  "Laporan lengkap",
  "Menunggu verifikasi",
  "Revisi",
  "Selesai",
];

export default function PerjalananDinasPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: "", status: "", tanggal_dari: "", tanggal_sampai: "" });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getPerjalananDinas({
        search: filters.search || undefined,
        status: filters.status || undefined,
        tanggal_dari: filters.tanggal_dari || undefined,
        tanggal_sampai: filters.tanggal_sampai || undefined,
      });
      setRows(res.data || []);
    } catch {
      ErrorAlert("Gagal", "Gagal memuat data perjalanan dinas");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const exportCsv = () => {
    const header = ["No Surat Tugas", "Instansi Tujuan", "Berangkat", "Kembali", "Pegawai", "Total SPPD", "Status"];
    const csvRows = rows.map((r) => [
      r.surat_tugas?.nomor_surat || "",
      r.surat_tugas?.tempat_tujuan || "",
      r.surat_tugas?.tanggal_berangkat || "",
      r.surat_tugas?.tanggal_kembali || "",
      (r.surat_tugas?.pegawai || []).map((p) => p.nama).join("; "),
      r.sppd?.total_biaya || 0,
      r.status,
    ]);
    const csv = [header, ...csvRows]
      .map((line) => line.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rekap-perjalanan-dinas.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Perjalanan Dinas & Laporan"
        description="Tahap 3: Pantau timeline perjalanan & isi laporan hasil perjalanan (teks dan foto dokumentasi)."
        actions={
          <Button variant="outline" onClick={exportCsv} className="gap-1.5">
            <Download className="h-4 w-4" /> Ekspor Rekap (CSV/Excel)
          </Button>
        }
      />

      {/* Filter */}
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-4">
        <input
          type="text"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          placeholder="Cari tujuan, nomor surat, acara..."
          className={INPUT_CLASS}
        />
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className={INPUT_CLASS}
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s || "Semua Status"}</option>
          ))}
        </select>
        <DatePickerID
          value={filters.tanggal_dari}
          onChange={(val) => setFilters({ ...filters, tanggal_dari: val })}
          placeholder="Dari tanggal"
          disableWeekend={false}
          disableHoliday={false}
        />
        <DatePickerID
          value={filters.tanggal_sampai}
          onChange={(val) => setFilters({ ...filters, tanggal_sampai: val })}
          placeholder="Sampai tanggal"
          disableWeekend={false}
          disableHoliday={false}
        />
      </div>

      {/* Timeline / List */}
      <div className="space-y-3">
        {(loading || rows.length === 0) && (
          <CardEmpty loading={loading} emptyText="Belum ada data perjalanan dinas." />
        )}
        {!loading &&
          rows.map((row) => {
            const st = row.surat_tugas || {};
            return (
              <div
                key={row.id}
                className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {st.nomor_surat || "Belum ada nomor surat"}
                      </span>
                      <StatusBadge status={row.status} />
                      {row.sppd && (
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          SPPD: {formatRupiah(row.sppd.total_biaya)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300">{st.maksud_tujuan}</p>
                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> {st.tempat_tujuan}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" /> {formatTanggalID(st.tanggal_berangkat)} – {formatTanggalID(st.tanggal_kembali)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" /> {(st.pegawai || []).map((p) => p.nama).join(", ")}
                      </span>
                    </div>
                    {row.catatan_revisi && row.status === "Revisi" && (
                      <p className="rounded bg-rose-50 px-3 py-1.5 text-xs text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                        Catatan Revisi: {row.catatan_revisi}
                      </p>
                    )}
                  </div>

                  <Link
                    to={`/perjalanan-dinas/${row.id}`}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#7a1329] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#631021]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    {row.laporan ? "Lihat / Ubah Laporan" : "Isi Laporan"}
                  </Link>
                </div>

                <ProcessTimeline status={row.status} compact />
              </div>
            );
          })}
      </div>
    </div>
  );
}
