import Modal from "@/components/shared/Modal";
import { FormField, INPUT_CLASS } from "@/components/shared/FormField";
import { Button } from "@/components/ui/button";
import { formatRupiah, formatUangRegex, parseUangRegex } from "@/lib/status";

export default function SppdFormModal({ selected, onClose, form, setForm, saving, onSubmit }) {
  const totalBiaya =
    Number(form.uang_harian || 0) +
    Number(form.biaya_transportasi || 0) +
    Number(form.biaya_penginapan || 0) +
    Number(form.biaya_lainnya || 0);

  return (
    <Modal
      open={Boolean(selected)}
      onClose={onClose}
      size="md"
      title="Penyusunan SPPD & Biaya Perwal"
      subtitle={selected ? `${selected.surat_tugas?.nomor_surat || "Surat Tugas"} — ${selected.surat_tugas?.tempat_tujuan}` : ""}
    >
      <form onSubmit={onSubmit} className="space-y-3.5">
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField label="Uang Harian (Rp)">
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={formatUangRegex(form.uang_harian)}
              onChange={(e) => setForm({ ...form, uang_harian: parseUangRegex(e.target.value) })}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </FormField>
          <FormField label="Transportasi (Rp)">
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={formatUangRegex(form.biaya_transportasi)}
              onChange={(e) => setForm({ ...form, biaya_transportasi: parseUangRegex(e.target.value) })}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </FormField>
          <FormField label="Penginapan (Rp)">
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={formatUangRegex(form.biaya_penginapan)}
              onChange={(e) => setForm({ ...form, biaya_penginapan: parseUangRegex(e.target.value) })}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </FormField>
          <FormField label="Biaya Lainnya (Rp)">
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={formatUangRegex(form.biaya_lainnya)}
              onChange={(e) => setForm({ ...form, biaya_lainnya: parseUangRegex(e.target.value) })}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </FormField>
        </div>

        <FormField label="Acuan Perwal / Catatan">
          <input
            type="text"
            value={form.catatan_perwal}
            onChange={(e) => setForm({ ...form, catatan_perwal: e.target.value })}
            placeholder="Contoh: Perwal Standar Biaya Tahun 2026"
            className={INPUT_CLASS}
          />
        </FormField>

        <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3 dark:bg-slate-800/60">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Total Perhitungan SPPD (Regex)
          </span>
          <span className="text-base font-bold tabular-nums text-[#7a1329] dark:text-rose-400">
            {formatRupiah(totalBiaya)}
          </span>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <input
            type="checkbox"
            checked={form.is_final}
            onChange={(e) => setForm({ ...form, is_final: e.target.checked })}
            className="rounded border-slate-300"
          />
          Tandai perhitungan final (tidak berubah meski tarif Perwal diperbarui)
        </label>

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" disabled={saving} className="bg-[#7a1329] text-white hover:bg-[#631021]">
            {saving ? "Menyimpan..." : "Simpan SPPD"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
