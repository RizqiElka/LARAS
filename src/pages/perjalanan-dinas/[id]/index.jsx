import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Upload, Trash2, Send, Save, Printer, CheckCircle2 } from "lucide-react";
import {
  getPerjalananDinasById,
  saveLaporan,
  submitLaporan,
  deleteFotoLaporan,
} from "@/service/perjalananDinasService";
import { SuccessAlert, ErrorAlert, ConfirmAlert } from "@/utils/alert";
import { formatRupiah, formatTanggalID } from "@/lib/status";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/shared/StatusBadge";
import ProcessTimeline from "@/components/shared/ProcessTimeline";
import { FormField, INPUT_CLASS, TEXTAREA_CLASS } from "@/components/shared/FormField";

export const title = "Detail & Laporan Perjalanan Dinas";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:8000/api/").replace(/\/api\/?$/, "");

export default function PerjalananDinasDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    dasar_pelaksanaan: "",
    tujuan: "",
    waktu_pelaksanaan: "",
    tempat: "",
    hasil: "",
  });
  const [files, setFiles] = useState([]);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getPerjalananDinasById(id);
      const item = res.data;
      setData(item);
      const st = item.surat_tugas || {};
      const lap = item.laporan;
      setForm({
        dasar_pelaksanaan: lap?.dasar_pelaksanaan || st.dasar_penugasan || "",
        tujuan: lap?.tujuan || st.maksud_tujuan || "",
        waktu_pelaksanaan:
          lap?.waktu_pelaksanaan ||
          `${formatTanggalID(st.tanggal_berangkat)} s.d. ${formatTanggalID(st.tanggal_kembali)}`,
        tempat: lap?.tempat || st.tempat_tujuan || "",
        hasil: lap?.hasil || "",
      });
    } catch {
      ErrorAlert("Gagal", "Gagal memuat detail perjalanan dinas");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      files.forEach((f) => fd.append("fotos[]", f));
      await saveLaporan(id, fd);
      setFiles([]);
      SuccessAlert("Berhasil", "Draf laporan berhasil disimpan.");
      loadDetail();
    } catch (err) {
      ErrorAlert("Gagal", err?.response?.data?.message || "Gagal menyimpan laporan");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitLaporan = async () => {
    const ok = await ConfirmAlert("Kirim Laporan?", "Pastikan minimal 1 foto dokumentasi sudah diunggah.");
    if (!ok) return;
    try {
      await submitLaporan(id);
      SuccessAlert("Berhasil", "Laporan lengkap dan siap diverifikasi.");
      loadDetail();
    } catch (err) {
      ErrorAlert("Gagal", err?.response?.data?.message || "Gagal mengirim laporan");
    }
  };

  const handleDeleteFoto = async (fotoId) => {
    try {
      await deleteFotoLaporan(id, fotoId);
      SuccessAlert("Berhasil", "Foto dihapus.");
      loadDetail();
    } catch {
      ErrorAlert("Gagal", "Gagal menghapus foto");
    }
  };

  if (loading) return <div className="p-6 text-sm text-slate-500">Memuat detail...</div>;
  if (!data) return <div className="p-6 text-sm text-slate-500">Data tidak ditemukan.</div>;

  const st = data.surat_tugas || {};
  const isLocked = data.status === "Selesai";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link to="/perjalanan-dinas" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar
        </Link>
        <Button variant="outline" size="sm" onClick={() => window.print()} className="gap-1.5">
          <Printer className="h-4 w-4" /> Cetak / PDF Laporan
        </Button>
      </div>

      {/* Ringkasan Surat Tugas & SPPD */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {st.nomor_surat || "Belum ada nomor surat"} — {st.tempat_tujuan}
            </h1>
            <p className="text-xs text-slate-500">
              {formatTanggalID(st.tanggal_berangkat)} – {formatTanggalID(st.tanggal_kembali)} · Pegawai: {(st.pegawai || []).map((p) => p.nama).join(", ")}
            </p>
          </div>
          <StatusBadge status={data.status} />
        </div>

        {data.sppd && (
          <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-800/50 sm:grid-cols-4">
            <div><span className="text-slate-500">No. SPPD:</span> <strong className="block">{data.sppd.nomor_sppd}</strong></div>
            <div><span className="text-slate-500">Uang Harian:</span> <strong className="block">{formatRupiah(data.sppd.uang_harian)}</strong></div>
            <div><span className="text-slate-500">Transport & Inap:</span> <strong className="block">{formatRupiah(Number(data.sppd.biaya_transportasi) + Number(data.sppd.biaya_penginapan))}</strong></div>
            <div><span className="text-slate-500">Total Biaya:</span> <strong className="block text-[#7a1329] dark:text-rose-400">{formatRupiah(data.sppd.total_biaya)}</strong></div>
          </div>
        )}
      </div>

      {/* Timeline Status Perjalanan Dinas */}
      <div className="print:hidden">
        <ProcessTimeline status={data.status} />
      </div>

      {/* Form Laporan Perjalanan Dinas */}
      <form onSubmit={handleSave} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Laporan Perjalanan Dinas
          </h2>
          {data.laporan?.status === "dikirim" && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
              <CheckCircle2 className="h-4 w-4" /> Laporan Terkirim
            </span>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Dasar Pelaksanaan" required>
            <input disabled={isLocked} required type="text" value={form.dasar_pelaksanaan} onChange={(e) => setForm({ ...form, dasar_pelaksanaan: e.target.value })} className={INPUT_CLASS} />
          </FormField>
          <FormField label="Tujuan Perjalanan" required>
            <input disabled={isLocked} required type="text" value={form.tujuan} onChange={(e) => setForm({ ...form, tujuan: e.target.value })} className={INPUT_CLASS} />
          </FormField>
          <FormField label="Waktu Pelaksanaan" required>
            <input disabled={isLocked} required type="text" value={form.waktu_pelaksanaan} onChange={(e) => setForm({ ...form, waktu_pelaksanaan: e.target.value })} className={INPUT_CLASS} />
          </FormField>
          <FormField label="Tempat" required>
            <input disabled={isLocked} required type="text" value={form.tempat} onChange={(e) => setForm({ ...form, tempat: e.target.value })} className={INPUT_CLASS} />
          </FormField>
        </div>

        <FormField label="Hasil Perjalanan Dinas" required>
          <textarea
            disabled={isLocked}
            required
            rows={4}
            value={form.hasil}
            onChange={(e) => setForm({ ...form, hasil: e.target.value })}
            placeholder="Tuliskan ringkasan hasil kegiatan perjalanan dinas..."
            className={TEXTAREA_CLASS}
          />
        </FormField>

        <div className="space-y-3">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Foto Dokumentasi (minimal 1 foto)
          </label>
          {!isLocked && (
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 p-4 text-xs text-slate-500 hover:border-[#7a1329] dark:border-slate-700">
              <Upload className="h-4 w-4" />
              <span>Pilih foto dokumentasi (JPG/PNG, maks 5MB)</span>
              <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => setFiles(Array.from(e.target.files || []))} />
            </label>
          )}
          {files.length > 0 && (
            <p className="text-xs text-blue-600">{files.length} file baru dipilih (klik Simpan Draf untuk mengunggah).</p>
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(data.laporan?.fotos || []).map((f) => (
              <div key={f.id} className="group relative overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
                <img src={`${API_BASE}/storage/${f.file_path}`} alt="Dokumentasi" className="h-28 w-full object-cover" />
                {!isLocked && (
                  <button
                    type="button"
                    onClick={() => handleDeleteFoto(f.id)}
                    className="absolute right-1.5 top-1.5 rounded bg-black/60 p-1 text-white hover:bg-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {!isLocked && (
          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800 print:hidden">
            <Button type="submit" variant="outline" disabled={saving} className="gap-1.5">
              <Save className="h-4 w-4" /> {saving ? "Menyimpan..." : "Simpan Draf"}
            </Button>
            {data.laporan && (
              <Button type="button" onClick={handleSubmitLaporan} className="gap-1.5 bg-[#7a1329] text-white hover:bg-[#631021]">
                <Send className="h-4 w-4" /> Kirim Laporan Lengkap
              </Button>
            )}
          </div>
        )}
      </form>
    </div>
  );
}
