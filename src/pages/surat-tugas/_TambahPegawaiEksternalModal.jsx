import { useState } from "react";
import Modal from "@/components/shared/Modal";
import { FormField, INPUT_CLASS } from "@/components/shared/FormField";
import { Button } from "@/components/ui/button";
import { tambahPegawaiEksternal } from "@/service/pegawaiService";
import { SuccessAlert, ErrorAlert } from "@/utils/alert";
import { Building2 } from "lucide-react";

export default function TambahPegawaiEksternalModal({
  open,
  onClose,
  onSuccess,
}) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    nama: "",
    instansi: "",
    jabatan: "",
    golongan: "-",
    nip: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nama.trim() || !form.instansi.trim() || !form.jabatan.trim()) {
      ErrorAlert("Validasi Gagal", "Nama, Instansi, dan Jabatan wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const res = await tambahPegawaiEksternal({
        nama: form.nama.trim(),
        instansi: form.instansi.trim(),
        jabatan: form.jabatan.trim(),
        golongan: form.golongan?.trim() || "-",
        nip: form.nip?.trim() || null,
        unit_kerja: form.instansi.trim(),
      });

      SuccessAlert("Berhasil", res.message || "Pegawai luar instansi berhasil ditambahkan.");
      setForm({
        nama: "",
        instansi: "",
        jabatan: "",
        golongan: "-",
        nip: "",
      });
      onSuccess?.(res.data);
      onClose?.();
    } catch (err) {
      ErrorAlert(
        "Gagal Menambahkan",
        err?.response?.data?.message || "Terjadi kesalahan saat menambahkan pegawai luar instansi."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title="Tambah Rekan / Pegawai Luar Instansi"
      subtitle="Daftarkan rekan kerja atau tenaga ahli dari instansi/lembaga lain untuk perjalanan dinas."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-300">
          <Building2 className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <p>
            Data ini akan tersimpan ke database sehingga dapat dipilih kembali pada surat tugas berikutnya.
          </p>
        </div>

        <FormField label="Nama Lengkap & Gelar" required>
          <input
            required
            type="text"
            value={form.nama}
            onChange={(e) => setForm((p) => ({ ...p, nama: e.target.value }))}
            placeholder="Contoh: Dr. Ir. Budi Santoso, MT"
            className={INPUT_CLASS}
          />
        </FormField>

        <FormField label="Asal Instansi / Lembaga" required>
          <input
            required
            type="text"
            value={form.instansi}
            onChange={(e) => setForm((p) => ({ ...p, instansi: e.target.value }))}
            placeholder="Contoh: Dinas PUPR Kota Pekalongan / Universitas Diponegoro"
            className={INPUT_CLASS}
          />
        </FormField>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField label="Jabatan" required>
            <input
              required
              type="text"
              value={form.jabatan}
              onChange={(e) => setForm((p) => ({ ...p, jabatan: e.target.value }))}
              placeholder="Contoh: Tenaga Ahli / Dosen"
              className={INPUT_CLASS}
            />
          </FormField>

          <FormField label="Pangkat / Golongan">
            <input
              type="text"
              value={form.golongan}
              onChange={(e) => setForm((p) => ({ ...p, golongan: e.target.value }))}
              placeholder="Contoh: Pembina / IVa atau -"
              className={INPUT_CLASS}
            />
          </FormField>
        </div>

        <FormField label="NIP / NIK (Opsional)">
          <input
            type="text"
            value={form.nip}
            onChange={(e) => setForm((p) => ({ ...p, nip: e.target.value }))}
            placeholder="Isi jika ASN atau memiliki NIP/NIK (boleh kosong)"
            className={INPUT_CLASS}
          />
        </FormField>

        <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
            Batal
          </Button>
          <Button
            type="submit"
            disabled={loading}
            className="bg-[#7a1329] text-white hover:bg-[#631021]"
          >
            {loading ? "Menyimpan..." : "Simpan Pegawai Luar"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
