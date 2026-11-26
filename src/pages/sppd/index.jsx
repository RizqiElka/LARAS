import { useEffect, useState, useCallback } from "react";
import { Calculator, Printer, Send, Lock } from "lucide-react";
import { getSppd, postSppd, hitungOtomatisSppd, kirimVerifikasiSppd } from "@/service/sppdService";
import { SuccessAlert, ErrorAlert, ConfirmAlert } from "@/utils/alert";
import { formatRupiah, formatTanggalID, hitungHari } from "@/lib/status";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import StatusBadge from "@/components/shared/StatusBadge";
import { TableEmpty } from "@/components/shared/EmptyState";
import SppdFormModal from "./_FormModal";
import SppdPrintModal from "./_PrintModal";

export const title = "SPPD & Perhitungan Biaya";

const EMPTY_SPPD = {
  uang_harian: 0,
  biaya_transportasi: 0,
  biaya_penginapan: 0,
  biaya_lainnya: 0,
  catatan_perwal: "",
  is_final: false,
};

export default function SppdPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY_SPPD);
  const [saving, setSaving] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getSppd();
      setRows(res.data || []);
    } catch {
      ErrorAlert("Gagal", "Gagal memuat data SPPD");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openSppdModal = async (row) => {
    setSelected(row);
    if (row.sppd) {
      setForm({
        uang_harian: Number(row.sppd.uang_harian || 0),
        biaya_transportasi: Number(row.sppd.biaya_transportasi || 0),
        biaya_penginapan: Number(row.sppd.biaya_penginapan || 0),
        biaya_lainnya: Number(row.sppd.biaya_lainnya || 0),
        catatan_perwal: row.sppd.catatan_perwal || "",
        is_final: Boolean(row.sppd.is_final),
      });
      return;
    }

    try {
      const calc = await hitungOtomatisSppd({ perjalanan_dinas_id: row.id });
      setForm({
        uang_harian: Number(calc.uang_harian || 0),
        biaya_transportasi: Number(calc.biaya_transportasi || 0),
        biaya_penginapan: Number(calc.biaya_penginapan || 0),
        biaya_lainnya: 0,
        catatan_perwal: calc.catatan_perwal || "Mengacu Tarif Perwal berlaku",
        is_final: false,
      });
    } catch {
      setForm(EMPTY_SPPD);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await postSppd({ perjalanan_dinas_id: selected.id, ...form });
      SuccessAlert("Berhasil", "SPPD & Perhitungan Biaya berhasil disimpan.");
      setSelected(null);
      loadData();
    } catch (err) {
      ErrorAlert("Gagal", err?.response?.data?.message || "Gagal menyimpan SPPD");
    } finally {
      setSaving(false);
    }
  };

  const handleKirimVerifikasi = async (row) => {
    const ok = await ConfirmAlert(
      "Kirim ke Sekretaris?",
      `SPPD & laporan untuk ${row.surat_tugas?.nomor_surat} akan dikirim untuk verifikasi akhir.`
    );
    if (!ok) return;
    try {
      await kirimVerifikasiSppd(row.sppd.id);
      SuccessAlert("Berhasil", "Dikirim ke Sekretaris untuk verifikasi.");
      loadData();
    } catch (err) {
      ErrorAlert("Gagal", err?.response?.data?.message || "Gagal mengirim verifikasi");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="SPPD & Perhitungan Biaya"
        description="Tahap 2: Super Admin menyusun SPPD dan menghitung biaya sesuai Tarif Perwal sebelum/saat laporan perjalanan."
      />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="px-5 py-3 font-medium">No. Surat Tugas</th>
                <th className="px-5 py-3 font-medium">Tujuan & Lama</th>
                <th className="px-5 py-3 font-medium">Pegawai</th>
                <th className="px-5 py-3 font-medium">Total Biaya SPPD</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {(loading || rows.length === 0) && (
                <TableEmpty
                  colSpan={6}
                  loading={loading}
                  emptyText="Belum ada data perjalanan dinas. Buat Surat Tugas terlebih dahulu."
                />
              )}
              {!loading &&
                rows.map((row) => {
                  const st = row.surat_tugas || {};
                  const hari = hitungHari(st.tanggal_berangkat, st.tanggal_kembali);
                  const canSend =
                    row.sppd && ["Perhitungan/SPPD disusun", "Laporan lengkap", "Revisi"].includes(row.status);
                  return (
                    <tr key={row.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60 dark:border-slate-800 dark:hover:bg-slate-800/30">
                      <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100">
                        <div>{st.nomor_surat || "-"}</div>
                        {row.sppd?.nomor_sppd && (
                          <div className="text-xs font-normal text-slate-400">SPPD: {row.sppd.nomor_sppd}</div>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <div className="font-medium text-slate-800 dark:text-slate-200">{st.tempat_tujuan}</div>
                        <div className="text-xs text-slate-500">
                          {formatTanggalID(st.tanggal_berangkat)} ({hari} hari)
                        </div>
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-600 dark:text-slate-300">
                        {(st.pegawai || []).map((p) => p.nama).join(", ")}
                      </td>
                      <td className="px-5 py-3 tabular-nums font-medium text-slate-900 dark:text-slate-100">
                        {row.sppd ? (
                          <span className="inline-flex items-center gap-1">
                            {formatRupiah(row.sppd.total_biaya)}
                            {row.sppd.is_final && <Lock className="h-3.5 w-3.5 text-emerald-600" title="Perhitungan Final" />}
                          </span>
                        ) : (
                          <span className="text-xs font-normal text-slate-400">Belum disusun</span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {row.status !== "Selesai" && (
                            <Button size="sm" variant="outline" onClick={() => openSppdModal(row)} className="gap-1 text-xs">
                              <Calculator className="h-3.5 w-3.5" />
                              {row.sppd ? "Ubah SPPD" : "Susun SPPD"}
                            </Button>
                          )}
                          {row.sppd && (
                            <button
                              onClick={() => setPreviewItem(row)}
                              title="Cetak Lampiran SPPD"
                              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800"
                            >
                              <Printer className="h-4 w-4" />
                            </button>
                          )}
                          {canSend && (
                            <Button
                              size="sm"
                              onClick={() => handleKirimVerifikasi(row)}
                              className="gap-1 bg-[#7a1329] text-xs text-white hover:bg-[#631021]"
                            >
                              <Send className="h-3.5 w-3.5" /> Kirim Verifikasi
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      <SppdFormModal
        selected={selected}
        onClose={() => setSelected(null)}
        form={form}
        setForm={setForm}
        saving={saving}
        onSubmit={handleSave}
      />

      <SppdPrintModal item={previewItem} onClose={() => setPreviewItem(null)} />
    </div>
  );
}
