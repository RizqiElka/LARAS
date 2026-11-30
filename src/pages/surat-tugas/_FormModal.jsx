import { useState } from "react";
import Modal from "@/components/shared/Modal";
import { FormField, INPUT_CLASS } from "@/components/shared/FormField";
import SearchSelect from "@/components/SearchSelect";
import DatePickerID from "@/components/DatePickerID";
import { Button } from "@/components/ui/button";
import { UserPlus } from "lucide-react";
import TambahPegawaiEksternalModal from "./_TambahPegawaiEksternalModal";

export default function SuratTugasFormModal({
  open,
  onClose,
  editingId,
  form,
  setForm,
  pegawaiList,
  saving,
  onSubmit,
  onPegawaiAdded,
}) {
  const [openEksternalModal, setOpenEksternalModal] = useState(false);

  const handleJumlahDasarChange = (val) => {
    const n = Math.max(1, Math.min(10, Number(val) || 1));
    setForm((prev) => ({
      ...prev,
      jumlah_dasar: n,
      dasar_list: Array.from({ length: n }, (_, i) => prev.dasar_list?.[i] ?? ""),
    }));
  };

  const handleDasarSlotChange = (index, value) => {
    setForm((prev) => {
      const next = [...(prev.dasar_list || [])];
      next[index] = value;
      return { ...prev, dasar_list: next };
    });
  };

  const handleJumlahChange = (val) => {
    const n = Math.max(1, Math.min(15, Number(val) || 1));
    setForm((prev) => ({
      ...prev,
      jumlah_pegawai: n,
      pegawai_ids: Array.from({ length: n }, (_, i) => prev.pegawai_ids[i] ?? ""),
    }));
  };

  const handlePegawaiSlotChange = (index, pegawaiId) => {
    setForm((prev) => {
      const next = [...prev.pegawai_ids];
      next[index] = pegawaiId;
      return { ...prev, pegawai_ids: next };
    });
  };

  const handleEksternalCreated = (newPegawai) => {
    onPegawaiAdded?.(newPegawai);
    const emptyIndex = form.pegawai_ids.findIndex((id) => !id);
    if (emptyIndex !== -1) {
      handlePegawaiSlotChange(emptyIndex, String(newPegawai.id));
    } else {
      const nextCount = Math.min(15, form.jumlah_pegawai + 1);
      setForm((prev) => ({
        ...prev,
        jumlah_pegawai: nextCount,
        pegawai_ids: [...prev.pegawai_ids, String(newPegawai.id)],
      }));
    }
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        size="xl"
        title={editingId ? "Ubah Data Surat Tugas" : "Tambah Data Surat Tugas"}
        subtitle="Isi detail penugasan dan pilih jumlah pegawai yang berangkat."
      >
        <form onSubmit={onSubmit} className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Kolom Kiri */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-800/60">
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Dasar Surat
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Pilih jumlah dasar surat penugasan
                  </p>
                </div>
                <select
                  value={form.jumlah_dasar}
                  onChange={(e) => handleJumlahDasarChange(e.target.value)}
                  className="h-8 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-[#7a1329] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                >
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n} Dasar
                    </option>
                  ))}
                </select>
              </div>

              {(form.dasar_list || [""]).map((val, idx) => (
                <FormField key={idx} label={`Dasar Surat ${idx + 1}`} required horizontal>
                  <input
                    required
                    type="text"
                    value={val}
                    onChange={(e) => handleDasarSlotChange(idx, e.target.value)}
                    placeholder={`Isikan Dasar Surat / Disposisi Notadinas ${idx + 1}`}
                    className={INPUT_CLASS}
                  />
                </FormField>
              ))}

              <FormField label="Mulai Perjalanan" required horizontal>
                <DatePickerID
                  value={form.tanggal_berangkat}
                  onChange={(val) => setForm((p) => ({ ...p, tanggal_berangkat: val }))}
                  placeholder="Pilih tanggal mulai"
                />
              </FormField>

              <FormField label="Selesai Perjalanan" required horizontal>
                <DatePickerID
                  value={form.tanggal_kembali}
                  onChange={(val) => setForm((p) => ({ ...p, tanggal_kembali: val }))}
                  placeholder="Pilih tanggal selesai"
                  minDate={form.tanggal_berangkat}
                />
              </FormField>

              <FormField label="Tempat Tujuan" required horizontal>
                <input
                  required
                  type="text"
                  value={form.tempat_tujuan}
                  onChange={(e) => setForm((p) => ({ ...p, tempat_tujuan: e.target.value }))}
                  placeholder="Kota / Lokasi Tujuan"
                  className={INPUT_CLASS}
                />
              </FormField>

              <FormField label="Maksud Perjalanan" required horizontal>
                <textarea
                  required
                  rows={2}
                  value={form.maksud_tujuan}
                  onChange={(e) => setForm((p) => ({ ...p, maksud_tujuan: e.target.value }))}
                  placeholder="Ringkasan maksud dan tujuan tugas dinas"
                  className={`${INPUT_CLASS} resize-none`}
                />
              </FormField>

              <FormField label="Tanggal SPT" required horizontal>
                <DatePickerID
                  value={form.tanggal_spt}
                  onChange={(val) => setForm((p) => ({ ...p, tanggal_spt: val }))}
                  placeholder="Pilih tanggal surat dibuat"
                />
              </FormField>

              <FormField label="Alat Angkut" horizontal>
                <input
                  type="text"
                  value={form.alat_angkut || ""}
                  onChange={(e) => setForm((p) => ({ ...p, alat_angkut: e.target.value }))}
                  placeholder="Kendaraan Dinas / Umum"
                  className={INPUT_CLASS}
                />
              </FormField>
            </div>

            {/* Kolom Kanan */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-800/60">
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Pegawai yang Ditugaskan
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Pilih jumlah pegawai yang berangkat
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setOpenEksternalModal(true)}
                    className="h-8 gap-1.5 border-dashed border-[#7a1329]/50 text-xs text-[#7a1329] hover:bg-[#7a1329]/10 dark:border-[#e07a8f]/60 dark:text-[#e07a8f]"
                    title="Tambah rekan kerja dari luar instansi"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    + Luar Instansi
                  </Button>
                  <select
                    value={form.jumlah_pegawai}
                    onChange={(e) => handleJumlahChange(e.target.value)}
                    className="h-8 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-[#7a1329] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {Array.from({ length: 15 }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n} Pegawai
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {form.pegawai_ids.map((selectedId, idx) => (
                  <div key={idx} className="space-y-1">
                    <label className="block text-[11px] font-medium text-slate-500">
                      Pegawai {idx + 1}
                    </label>
                    <SearchSelect
                      options={pegawaiList}
                      value={selectedId}
                      onChange={(val) => handlePegawaiSlotChange(idx, val)}
                      valueKey="id"
                      labelKey="nama"
                      searchKeys={["nama", "nip", "instansi", "unit_kerja", "jabatan"]}
                      placeholder={`Pilih Pegawai ${idx + 1}`}
                      searchPlaceholder="Cari nama / NIP / instansi..."
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" disabled={saving} className="bg-[#7a1329] text-white hover:bg-[#631021]">
              {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Simpan"}
            </Button>
          </div>
        </form>
      </Modal>

      <TambahPegawaiEksternalModal
        open={openEksternalModal}
        onClose={() => setOpenEksternalModal(false)}
        onSuccess={handleEksternalCreated}
      />
    </>
  );
}
