import { useEffect, useState, useCallback } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {
  getTarifPerwal,
  postTarifPerwal,
  updateTarifPerwal,
  deleteTarifPerwal,
} from "@/service/tarifPerwalService";
import { SuccessAlert, ErrorAlert, ConfirmAlert } from "@/utils/alert";
import { formatRupiah, formatTanggalID, formatUangRegex, parseUangRegex } from "@/lib/status";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import Modal from "@/components/shared/Modal";
import { FormField, INPUT_CLASS } from "@/components/shared/FormField";
import { TableEmpty } from "@/components/shared/EmptyState";
import DatePickerID from "@/components/DatePickerID";

export const title = "Tarif Perwal";

const EMPTY = {
  nomor_perwal: "Perwal No. 12 Tahun 2026",
  golongan: "Golongan III",
  tujuan_zona: "Dalam Provinsi",
  uang_harian: 350000,
  biaya_transportasi: 250000,
  biaya_penginapan: 600000,
  berlaku_mulai: "2026-01-01",
};

export default function TarifPerwalPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getTarifPerwal();
      setRows(res.data || []);
    } catch {
      ErrorAlert("Gagal", "Gagal memuat data tarif Perwal");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateTarifPerwal(editingId, form);
        SuccessAlert("Berhasil", "Tarif Perwal diperbarui.");
      } else {
        await postTarifPerwal(form);
        SuccessAlert("Berhasil", "Tarif Perwal baru ditambahkan.");
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      ErrorAlert("Gagal", err?.response?.data?.message || "Gagal menyimpan tarif");
    }
  };

  const handleDelete = async (row) => {
    const ok = await ConfirmAlert("Hapus Tarif?", `Tarif ${row.golongan} (${row.tujuan_zona}) akan dihapus.`);
    if (!ok) return;
    try {
      await deleteTarifPerwal(row.id);
      SuccessAlert("Berhasil", "Tarif dihapus.");
      loadData();
    } catch {
      ErrorAlert("Gagal", "Gagal menghapus tarif");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Pengaturan Tarif Perwal"
        description="Tabel tarif biaya SPPD berdasarkan golongan, tujuan, dan tanggal berlaku (tanpa ubah kode)."
        actions={
          <Button
            onClick={() => {
              setEditingId(null);
              setForm(EMPTY);
              setModalOpen(true);
            }}
            className="gap-1.5 bg-[#7a1329] text-white hover:bg-[#631021]"
          >
            <Plus className="h-4 w-4" /> Tambah Tarif
          </Button>
        }
      />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="px-5 py-3 font-medium">Acuan Perwal</th>
                <th className="px-5 py-3 font-medium">Golongan</th>
                <th className="px-5 py-3 font-medium">Tujuan / Zona</th>
                <th className="px-5 py-3 font-medium">Uang Harian</th>
                <th className="px-5 py-3 font-medium">Transport</th>
                <th className="px-5 py-3 font-medium">Penginapan</th>
                <th className="px-5 py-3 font-medium">Berlaku Mulai</th>
                <th className="px-5 py-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {(loading || rows.length === 0) && (
                <TableEmpty colSpan={8} loading={loading} emptyText="Belum ada data tarif Perwal." />
              )}
              {!loading &&
                rows.map((row) => (
                  <tr key={row.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60 dark:border-slate-800 dark:hover:bg-slate-800/30">
                    <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100">{row.nomor_perwal}</td>
                    <td className="px-5 py-3">{row.golongan}</td>
                    <td className="px-5 py-3">{row.tujuan_zona}</td>
                    <td className="px-5 py-3 tabular-nums">{formatRupiah(row.uang_harian)}</td>
                    <td className="px-5 py-3 tabular-nums">{formatRupiah(row.biaya_transportasi)}</td>
                    <td className="px-5 py-3 tabular-nums">{formatRupiah(row.biaya_penginapan)}</td>
                    <td className="px-5 py-3 text-xs text-slate-500">{formatTanggalID(row.berlaku_mulai)}</td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          onClick={() => {
                            setEditingId(row.id);
                            setForm({ ...row });
                            setModalOpen(true);
                          }}
                          className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-600 dark:hover:bg-slate-800"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(row)}
                          className="rounded p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        size="md"
        title={editingId ? "Ubah Tarif Perwal" : "Tambah Tarif Perwal"}
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <FormField label="Nomor / Tahun Perwal" required>
            <input required type="text" value={form.nomor_perwal} onChange={(e) => setForm({ ...form, nomor_perwal: e.target.value })} className={INPUT_CLASS} />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Golongan" required>
              <input required type="text" value={form.golongan} onChange={(e) => setForm({ ...form, golongan: e.target.value })} className={INPUT_CLASS} />
            </FormField>
            <FormField label="Tujuan / Zona" required>
              <input required type="text" value={form.tujuan_zona} onChange={(e) => setForm({ ...form, tujuan_zona: e.target.value })} className={INPUT_CLASS} />
            </FormField>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <FormField label="Uang Harian" required>
              <input
                required
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={formatUangRegex(form.uang_harian)}
                onChange={(e) => setForm({ ...form, uang_harian: parseUangRegex(e.target.value) })}
                className={INPUT_CLASS}
              />
            </FormField>
            <FormField label="Transportasi" required>
              <input
                required
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={formatUangRegex(form.biaya_transportasi)}
                onChange={(e) => setForm({ ...form, biaya_transportasi: parseUangRegex(e.target.value) })}
                className={INPUT_CLASS}
              />
            </FormField>
            <FormField label="Penginapan" required>
              <input
                required
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={formatUangRegex(form.biaya_penginapan)}
                onChange={(e) => setForm({ ...form, biaya_penginapan: parseUangRegex(e.target.value) })}
                className={INPUT_CLASS}
              />
            </FormField>
          </div>
          <FormField label="Berlaku Mulai" required>
            <DatePickerID
              value={form.berlaku_mulai}
              onChange={(val) => setForm({ ...form, berlaku_mulai: val })}
              placeholder="Pilih tanggal berlaku"
              disableWeekend={false}
              disableHoliday={false}
            />
          </FormField>
          <div className="flex justify-end gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Batal</Button>
            <Button type="submit" className="bg-[#7a1329] text-white hover:bg-[#631021]">Simpan</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
