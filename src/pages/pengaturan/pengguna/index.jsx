import { useEffect, useState, useCallback } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { getPengguna, postPengguna, updatePengguna, deletePengguna } from "@/service/penggunaService";
import { SuccessAlert, ErrorAlert, ConfirmAlert } from "@/utils/alert";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import Modal from "@/components/shared/Modal";
import { FormField, INPUT_CLASS } from "@/components/shared/FormField";
import { TableEmpty } from "@/components/shared/EmptyState";

export const title = "Pengguna & Hak Akses";

const EMPTY = { name: "", email: "", nip: "", role: "user" };
const ROLE_LABELS = {
  super_admin: "Super Admin",
  admin: "Admin",
  user: "User (Pegawai)",
  sekretaris: "Sekretaris",
};

export default function PenggunaPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getPengguna();
      setRows(res.data || []);
    } catch {
      ErrorAlert("Gagal", "Gagal memuat data pengguna");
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
        await updatePengguna(editingId, form);
        SuccessAlert("Berhasil", "Pengguna diperbarui.");
      } else {
        await postPengguna(form);
        SuccessAlert("Berhasil", "Pengguna ditambahkan.");
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      ErrorAlert("Gagal", err?.response?.data?.message || "Gagal menyimpan pengguna");
    }
  };

  const handleDelete = async (row) => {
    const ok = await ConfirmAlert("Hapus Pengguna?", `Akun ${row.name} akan dihapus.`);
    if (!ok) return;
    try {
      await deletePengguna(row.id);
      SuccessAlert("Berhasil", "Pengguna dihapus.");
      loadData();
    } catch {
      ErrorAlert("Gagal", "Gagal menghapus pengguna");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Pengaturan Pengguna & Peran"
        description="Kelola akun pengguna dan pembagian hak akses (Super Admin, Admin, User, Sekretaris)."
        actions={
          <Button
            onClick={() => {
              setEditingId(null);
              setForm(EMPTY);
              setModalOpen(true);
            }}
            className="gap-1.5 bg-[#7a1329] text-white hover:bg-[#631021]"
          >
            <Plus className="h-4 w-4" /> Tambah Pengguna
          </Button>
        }
      />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="px-5 py-3 font-medium">Nama</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">NIP</th>
                <th className="px-5 py-3 font-medium">Peran</th>
                <th className="px-5 py-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {(loading || rows.length === 0) && (
                <TableEmpty colSpan={5} loading={loading} emptyText="Belum ada data pengguna." />
              )}
              {!loading &&
                rows.map((row) => (
                  <tr key={row.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60 dark:border-slate-800 dark:hover:bg-slate-800/30">
                    <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100">{row.name}</td>
                    <td className="px-5 py-3 text-slate-600 dark:text-slate-300">{row.email}</td>
                    <td className="px-5 py-3 tabular-nums text-slate-500">{row.nip || "-"}</td>
                    <td className="px-5 py-3">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {ROLE_LABELS[row.role] || row.role}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          onClick={() => {
                            setEditingId(row.id);
                            setForm({ name: row.name, email: row.email, nip: row.nip || "", role: row.role });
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
        size="sm"
        title={editingId ? "Ubah Pengguna" : "Tambah Pengguna"}
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <FormField label="Nama Lengkap" required>
            <input required type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={INPUT_CLASS} />
          </FormField>
          <FormField label="Email" required>
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={INPUT_CLASS} />
          </FormField>
          <FormField label="NIP">
            <input type="text" value={form.nip} onChange={(e) => setForm({ ...form, nip: e.target.value })} className={INPUT_CLASS} />
          </FormField>
          <FormField label="Peran" required>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={INPUT_CLASS}>
              <option value="super_admin">Super Admin</option>
              <option value="admin">Admin</option>
              <option value="user">User (Pegawai)</option>
              <option value="sekretaris">Sekretaris</option>
            </select>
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
