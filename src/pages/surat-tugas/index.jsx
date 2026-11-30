import { useEffect, useState, useCallback } from "react";
import { Plus, Printer, Trash2, Pencil } from "lucide-react";
import { getSuratTugas, postSuratTugas, updateSuratTugas, deleteSuratTugas } from "@/service/suratTugasService";
import { getPegawai } from "@/service/pegawaiService";
import { SuccessAlert, ErrorAlert, ConfirmAlert } from "@/utils/alert";
import { formatTanggalID } from "@/lib/status";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import StatusBadge from "@/components/shared/StatusBadge";
import { TableEmpty } from "@/components/shared/EmptyState";
import { INPUT_CLASS } from "@/components/shared/FormField";
import SuratTugasFormModal from "./_FormModal";
import SuratTugasPrintModal from "./_PrintModal";

export const title = "Surat Tugas";

const todayISO = () => new Date().toISOString().slice(0, 10);

const createEmptyForm = () => ({
  jumlah_dasar: 1,
  dasar_list: [""],
  tanggal_berangkat: "",
  tanggal_kembali: "",
  tempat_tujuan: "",
  maksud_tujuan: "",
  tanggal_spt: todayISO(),
  jumlah_pegawai: 1,
  pegawai_ids: [""],
});

export default function SuratTugasPage() {
  const [rows, setRows] = useState([]);
  const [pegawaiList, setPegawaiList] = useState([]);
  const [pegawaiSource, setPegawaiSource] = useState("api");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(createEmptyForm);
  const [saving, setSaving] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [stRes, pgRes] = await Promise.all([
        getSuratTugas({ search: search || undefined }),
        getPegawai(),
      ]);
      setRows(stRes.data || []);
      setPegawaiList(pgRes.data || []);
      setPegawaiSource(pgRes.source || "api");
    } catch (err) {
      ErrorAlert("Gagal", err?.response?.data?.message || "Gagal memuat data surat tugas");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditingId(null);
    setForm(createEmptyForm());
    setModalOpen(true);
  };

  const openEdit = (row) => {
    const ids = (row.pegawai || []).map((p) => p.id);
    const dasarItems =
      Array.isArray(row.dasar_surat_list) && row.dasar_surat_list.length
        ? row.dasar_surat_list
        : [row.dasar_penugasan, row.dasar_surat_2, row.dasar_surat_3].filter(Boolean);
    setEditingId(row.id);
    setForm({
      jumlah_dasar: dasarItems.length || 1,
      dasar_list: dasarItems.length ? dasarItems : [""],
      tanggal_berangkat: row.tanggal_berangkat || "",
      tanggal_kembali: row.tanggal_kembali || "",
      tempat_tujuan: row.tempat_tujuan || "",
      maksud_tujuan: row.maksud_tujuan || "",
      tanggal_spt: row.tanggal_spt || todayISO(),
      jumlah_pegawai: ids.length || 1,
      pegawai_ids: ids.length ? ids : [""],
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanDasar = (form.dasar_list || []).map((d) => d.trim()).filter(Boolean);
    if (cleanDasar.length !== form.jumlah_dasar) {
      ErrorAlert("Validasi", `Silakan isi seluruh ${form.jumlah_dasar} dasar surat.`);
      return;
    }

    const validIds = [...new Set(form.pegawai_ids.filter(Boolean).map(Number))];
    if (validIds.length !== form.jumlah_pegawai) {
      ErrorAlert("Validasi", `Silakan pilih ${form.jumlah_pegawai} pegawai yang berbeda.`);
      return;
    }

    setSaving(true);
    const payload = {
      dasar_penugasan: cleanDasar[0],
      dasar_surat_2: cleanDasar[1] || null,
      dasar_surat_3: cleanDasar[2] || null,
      dasar_surat_list: cleanDasar,
      tanggal_berangkat: form.tanggal_berangkat,
      tanggal_kembali: form.tanggal_kembali,
      tempat_tujuan: form.tempat_tujuan,
      maksud_tujuan: form.maksud_tujuan,
      tanggal_spt: form.tanggal_spt,
      pegawai_ids: validIds,
    };

    try {
      if (editingId) {
        await updateSuratTugas(editingId, payload);
        SuccessAlert("Berhasil", "Surat Tugas berhasil diperbarui.");
      } else {
        await postSuratTugas(payload);
        SuccessAlert("Berhasil", "Surat Tugas diterbitkan & data perjalanan dinas otomatis terbentuk.");
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      ErrorAlert("Gagal", err?.response?.data?.message || "Gagal menyimpan Surat Tugas");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row) => {
    const ok = await ConfirmAlert("Batalkan Surat Tugas?", `Surat tugas ${row.nomor_surat} akan dibatalkan.`);
    if (!ok) return;
    try {
      await deleteSuratTugas(row.id);
      SuccessAlert("Berhasil", "Surat tugas dibatalkan.");
      loadData();
    } catch (err) {
      ErrorAlert("Gagal", err?.response?.data?.message || "Tidak dapat membatalkan surat tugas");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Surat Tugas"
        description="Tahap 1: Admin membuat Surat Tugas dari data pegawai API Bapperan."
        actions={
          <Button onClick={openCreate} className="gap-1.5 bg-[#7a1329] text-white hover:bg-[#631021]">
            <Plus className="h-4 w-4" /> Tambah Data Surat Tugas
          </Button>
        }
      />

      {pegawaiSource === "cache" && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
          Peringatan: API Bapperan sedang tidak tersedia. Menampilkan data pegawai terakhir yang tersimpan (cache).
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nomor surat, instansi tujuan, atau acara..."
            className={`${INPUT_CLASS} max-w-sm`}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="px-5 py-3 font-medium">No. Surat / Tgl SPT</th>
                <th className="px-5 py-3 font-medium">Pegawai Ditugaskan</th>
                <th className="px-5 py-3 font-medium">Instansi & Acara</th>
                <th className="px-5 py-3 font-medium">Tanggal Perjalanan</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {(loading || rows.length === 0) && (
                <TableEmpty colSpan={6} loading={loading} emptyText="Belum ada Surat Tugas." />
              )}
              {!loading &&
                rows.map((row) => {
                  const status = row.perjalanan_dinas?.status || "Surat tugas dibuat";
                  const locked = status !== "Surat tugas dibuat";
                  return (
                    <tr key={row.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60 dark:border-slate-800 dark:hover:bg-slate-800/30">
                      <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100">
                        <div>{row.nomor_surat}</div>
                        <div className="text-xs font-normal text-slate-400">
                          SPT: {formatTanggalID(row.tanggal_spt || row.created_at)}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap gap-1">
                          {(row.pegawai || []).map((p) => (
                            <span key={p.id} className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              {p.nama}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="font-medium text-slate-800 dark:text-slate-200">{row.tempat_tujuan}</div>
                        <div className="line-clamp-1 text-xs text-slate-500">{row.maksud_tujuan}</div>
                      </td>
                      <td className="px-5 py-3 tabular-nums text-xs text-slate-600 dark:text-slate-300">
                        {formatTanggalID(row.tanggal_berangkat)} – {formatTanggalID(row.tanggal_kembali)}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={status} />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => setPreviewItem(row)}
                            title="Cetak / PDF Surat Tugas"
                            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800"
                          >
                            <Printer className="h-4 w-4" />
                          </button>
                          {!locked && (
                            <>
                              <button
                                onClick={() => openEdit(row)}
                                title="Ubah Surat Tugas"
                                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-600 dark:hover:bg-slate-800"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(row)}
                                title="Batalkan Surat Tugas"
                                className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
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

      <SuratTugasFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editingId={editingId}
        form={form}
        setForm={setForm}
        pegawaiList={pegawaiList}
        saving={saving}
        onSubmit={handleSubmit}
        onPegawaiAdded={(newPegawai) => setPegawaiList((prev) => [newPegawai, ...prev])}
      />

      <SuratTugasPrintModal item={previewItem} onClose={() => setPreviewItem(null)} />
    </div>
  );
}
