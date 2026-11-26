import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, XCircle, RotateCcw, Eye, Check, AlertCircle } from "lucide-react";
import {
  getVerifikasi,
  setujuiVerifikasi,
  revisiVerifikasi,
  bukaKembaliDokumen,
} from "@/service/verifikasiService";
import { SuccessAlert, ErrorAlert, ConfirmAlert } from "@/utils/alert";
import { formatRupiah, formatTanggalID } from "@/lib/status";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import StatusBadge from "@/components/shared/StatusBadge";
import Modal from "@/components/shared/Modal";
import { CardEmpty } from "@/components/shared/EmptyState";
import { TEXTAREA_CLASS } from "@/components/shared/FormField";

export const title = "Verifikasi Sekretaris";

export default function VerifikasiPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [revisiTarget, setRevisiTarget] = useState(null);
  const [catatanRevisi, setCatatanRevisi] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getVerifikasi();
      setRows(res.data || []);
    } catch {
      ErrorAlert("Gagal", "Gagal memuat data verifikasi");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSetujui = async (row) => {
    const ok = await ConfirmAlert(
      "Setujui Perjalanan Dinas?",
      `Semua dokumen untuk ${row.surat_tugas?.nomor_surat} akan dikunci dengan status Selesai.`
    );
    if (!ok) return;
    try {
      await setujuiVerifikasi(row.id);
      SuccessAlert("Disetujui", "Status perjalanan dinas kini Selesai dan terkunci.");
      loadData();
    } catch (err) {
      ErrorAlert("Gagal", err?.response?.data?.message || "Checklist kelengkapan belum terpenuhi");
    }
  };

  const handleRevisiSubmit = async (e) => {
    e.preventDefault();
    try {
      await revisiVerifikasi(revisiTarget.id, { catatan_revisi: catatanRevisi });
      SuccessAlert("Dikembalikan", "Dokumen dikembalikan dengan catatan revisi.");
      setRevisiTarget(null);
      setCatatanRevisi("");
      loadData();
    } catch (err) {
      ErrorAlert("Gagal", err?.response?.data?.message || "Gagal mengembalikan dokumen");
    }
  };

  const handleBukaKembali = async (row) => {
    const ok = await ConfirmAlert(
      "Buka Kembali Dokumen?",
      "Super Admin membuka kembali dokumen Selesai untuk perubahan (akan tercatat di log aktivitas)."
    );
    if (!ok) return;
    try {
      await bukaKembaliDokumen(row.id);
      SuccessAlert("Dibuka Kembali", "Dokumen dapat diubah kembali.");
      loadData();
    } catch (err) {
      ErrorAlert("Gagal", err?.response?.data?.message || "Gagal membuka kembali dokumen");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Verifikasi Sekretaris"
        description="Tahap 4: Pemeriksaan checklist kelengkapan (Surat Tugas, SPPD, Perhitungan, Laporan, Foto) sebelum status Selesai."
      />

      <div className="space-y-3">
        {(loading || rows.length === 0) && (
          <CardEmpty loading={loading} emptyText="Belum ada data perjalanan dinas untuk diverifikasi." />
        )}
        {!loading &&
          rows.map((row) => {
            const st = row.surat_tugas || {};
            const checklist = [
              { label: "Surat Tugas", ok: Boolean(row.surat_tugas_id) },
              { label: "SPPD", ok: Boolean(row.sppd) },
              { label: "Perhitungan Biaya", ok: Boolean(row.sppd && Number(row.sppd.total_biaya) > 0) },
              { label: "Laporan Teks", ok: Boolean(row.laporan && row.laporan.status === "dikirim") },
              { label: "Foto Dokumentasi", ok: Boolean(row.laporan?.fotos?.length > 0) },
            ];
            const allComplete = checklist.every((c) => c.ok);

            return (
              <div key={row.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {st.nomor_surat}
                      </span>
                      <StatusBadge status={row.status} />
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300">
                      {st.tempat_tujuan} · {formatTanggalID(st.tanggal_berangkat)} – {formatTanggalID(st.tanggal_kembali)}
                    </p>
                    <p className="text-xs text-slate-500">
                      Total SPPD: <strong>{row.sppd ? formatRupiah(row.sppd.total_biaya) : "-"}</strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/perjalanan-dinas/${row.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                    >
                      <Eye className="h-3.5 w-3.5" /> Detail
                    </Link>

                    {row.status !== "Selesai" ? (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setRevisiTarget(row);
                            setCatatanRevisi("");
                          }}
                          className="gap-1 text-xs text-rose-600 hover:bg-rose-50"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Revisi
                        </Button>
                        <Button
                          size="sm"
                          disabled={!allComplete}
                          onClick={() => handleSetujui(row)}
                          className="gap-1 bg-emerald-600 text-xs text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Setujui (Selesai)
                        </Button>
                      </>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => handleBukaKembali(row)} className="gap-1 text-xs">
                        <RotateCcw className="h-3.5 w-3.5" /> Buka Kembali (Super Admin)
                      </Button>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  {checklist.map((c) => (
                    <span
                      key={c.label}
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                        c.ok
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                          : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      {c.ok ? <Check className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
                      {c.label}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
      </div>

      <Modal
        open={Boolean(revisiTarget)}
        onClose={() => setRevisiTarget(null)}
        size="sm"
        title={`Catatan Revisi (${revisiTarget?.surat_tugas?.nomor_surat || ""})`}
      >
        <form onSubmit={handleRevisiSubmit} className="space-y-4">
          <textarea
            required
            rows={3}
            value={catatanRevisi}
            onChange={(e) => setCatatanRevisi(e.target.value)}
            placeholder="Tuliskan alasan pengembalian / hal yang perlu diperbaiki..."
            className={TEXTAREA_CLASS}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setRevisiTarget(null)}>Batal</Button>
            <Button type="submit" className="bg-rose-600 text-white hover:bg-rose-700">Kembalikan untuk Revisi</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
