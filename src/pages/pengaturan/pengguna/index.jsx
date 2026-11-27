import { useEffect, useState, useCallback, useMemo } from "react";
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
  Search,
  RefreshCw,
  Building2,
  Briefcase,
  Check,
  Mail,
} from "lucide-react";
import { getPengguna, updateRolePengguna, syncPengguna } from "@/service/penggunaService";
import { SuccessAlert, ErrorAlert } from "@/utils/alert";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import Modal from "@/components/shared/Modal";
import { TableEmpty } from "@/components/shared/EmptyState";

export const title = "Pengguna & Hak Akses";

const ROLE_CONFIG = {
  super_admin: {
    label: "Super Admin",
    color: "bg-rose-50 text-[#7a1329] border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/60",
    badge: "bg-[#7a1329] text-white",
    desc: "Akses penuh seluruh sistem: SPPD, Tarif Perwal, Pengaturan Hak Akses, Surat Tugas & Verifikasi.",
    icon: ShieldAlert,
  },
  admin: {
    label: "Admin",
    color: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900/60",
    badge: "bg-blue-600 text-white",
    desc: "Membuat, mengedit, dan mengelola penerbitan Surat Tugas serta monitoring Perjalanan Dinas.",
    icon: ShieldCheck,
  },
  sekretaris: {
    label: "Sekretaris",
    color: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-900/60",
    badge: "bg-purple-600 text-white",
    desc: "Meninjau laporan dinas & verifikasi akhir kelengkapan administrasi perjalanan dinas.",
    icon: Shield,
  },
  user: {
    label: "User (Pegawai)",
    color: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    badge: "bg-slate-600 text-white",
    desc: "Melihat riwayat perjalanan dinas sendiri, mengisi laporan kegiatan, dan mengunggah foto.",
    icon: UserCheck,
  },
};

export default function PenggunaPage() {
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState({ total: 0, super_admin: 0, admin: 0, sekretaris: 0, user: 0 });
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedRoleFilter, setSelectedRoleFilter] = useState("all");

  // Modal Atur Role
  const [selectedPegawai, setSelectedPegawai] = useState(null);
  const [targetRole, setTargetRole] = useState("user");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async (isSync = false) => {
    setLoading(true);
    try {
      const res = await getPengguna({ sync: isSync ? 1 : 0 });
      setRows(res.data || []);
      if (res.stats) setStats(res.stats);
    } catch {
      ErrorAlert("Gagal", "Gagal memuat data master pegawai dari API BAPERAN");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await syncPengguna();
      SuccessAlert("Sinkronisasi Selesai", res.message || "Data master pegawai BAPERAN berhasil diperbarui.");
      loadData(true);
    } catch {
      ErrorAlert("Gagal", "Tidak dapat terhubung ke API BAPERAN.");
    } finally {
      setSyncing(false);
    }
  };

  const openRoleModal = (pegawai) => {
    setSelectedPegawai(pegawai);
    setTargetRole(pegawai.role || "user");
  };

  const handleSaveRole = async (e) => {
    e.preventDefault();
    if (!selectedPegawai) return;
    setSaving(true);
    try {
      const payload = {
        nip: selectedPegawai.nip,
        user_id: selectedPegawai.user_id,
        role: targetRole,
        nama: selectedPegawai.nama,
        email: selectedPegawai.email !== "-" ? selectedPegawai.email : null,
      };
      const res = await updateRolePengguna(payload);
      SuccessAlert("Berhasil", res.message || `Peran ${selectedPegawai.nama} berhasil diatur ke ${ROLE_CONFIG[targetRole]?.label}.`);
      setSelectedPegawai(null);
      loadData();
    } catch (err) {
      ErrorAlert("Gagal", err?.response?.data?.message || "Gagal memperbarui hak akses pengguna.");
    } finally {
      setSaving(false);
    }
  };

  // Filter client-side
  const filteredRows = useMemo(() => {
    return rows.filter((r) => {
      const matchRole = selectedRoleFilter === "all" || r.role === selectedRoleFilter;
      const s = search.toLowerCase().trim();
      const matchSearch =
        !s ||
        (r.nama && r.nama.toLowerCase().includes(s)) ||
        (r.nip && r.nip.toLowerCase().includes(s)) ||
        (r.jabatan && r.jabatan.toLowerCase().includes(s)) ||
        (r.unit_kerja && r.unit_kerja.toLowerCase().includes(s)) ||
        (r.email && r.email !== "-" && r.email.toLowerCase().includes(s));
      return matchRole && matchSearch;
    });
  }, [rows, selectedRoleFilter, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengaturan Hak Akses & Pengguna"
        description="Data master pegawai diambil langsung dari API BAPERAN Kota Pekalongan. Tentukan hak akses (Super Admin, Admin, Sekretaris, User) untuk setiap pegawai."
        actions={
          <Button
            onClick={handleSync}
            disabled={syncing || loading}
            variant="outline"
            className="gap-2 border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin text-[#7a1329]" : ""}`} />
            {syncing ? "Menyinkronkan..." : "Sinkronkan dari BAPERAN"}
          </Button>
        }
      />

      {/* Ringkasan Peran Akses */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
        <button
          onClick={() => setSelectedRoleFilter("all")}
          className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
            selectedRoleFilter === "all"
              ? "border-[#7a1329] bg-[#7a1329]/5 ring-1 ring-[#7a1329]/30 dark:bg-[#7a1329]/15"
              : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900"
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Semua Pegawai</p>
            <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{stats.total || rows.length}</p>
          </div>
        </button>

        <button
          onClick={() => setSelectedRoleFilter("super_admin")}
          className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
            selectedRoleFilter === "super_admin"
              ? "border-[#7a1329] bg-rose-50/70 ring-1 ring-[#7a1329]/30 dark:bg-rose-950/30"
              : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900"
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-100 text-[#7a1329] dark:bg-rose-950 dark:text-rose-300">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Super Admin</p>
            <p className="text-lg font-bold text-[#7a1329] dark:text-rose-400">{stats.super_admin || 0}</p>
          </div>
        </button>

        <button
          onClick={() => setSelectedRoleFilter("admin")}
          className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
            selectedRoleFilter === "admin"
              ? "border-blue-600 bg-blue-50/70 ring-1 ring-blue-600/30 dark:bg-blue-950/30"
              : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900"
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Admin ST</p>
            <p className="text-lg font-bold text-blue-700 dark:text-blue-400">{stats.admin || 0}</p>
          </div>
        </button>

        <button
          onClick={() => setSelectedRoleFilter("sekretaris")}
          className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
            selectedRoleFilter === "sekretaris"
              ? "border-purple-600 bg-purple-50/70 ring-1 ring-purple-600/30 dark:bg-purple-950/30"
              : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900"
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Sekretaris</p>
            <p className="text-lg font-bold text-purple-700 dark:text-purple-400">{stats.sekretaris || 0}</p>
          </div>
        </button>

        <button
          onClick={() => setSelectedRoleFilter("user")}
          className={`col-span-2 flex items-center gap-3 rounded-xl border p-4 text-left transition-all sm:col-span-1 ${
            selectedRoleFilter === "user"
              ? "border-slate-600 bg-slate-100/70 ring-1 ring-slate-600/30 dark:bg-slate-800"
              : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900"
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">User (Pegawai)</p>
            <p className="text-lg font-bold text-slate-800 dark:text-slate-200">{stats.user || 0}</p>
          </div>
        </button>
      </div>

      {/* Toolbar Pencarian & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari berdasarkan nama, NIP, jabatan, bidang..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-4 text-sm outline-none transition focus:border-[#7a1329] focus:ring-2 focus:ring-[#7a1329]/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
        <div className="text-xs text-slate-500">
          Menampilkan <span className="font-semibold text-slate-800 dark:text-slate-200">{filteredRows.length}</span> dari {rows.length} pegawai
        </div>
      </div>

      {/* Tabel Master Pegawai & Hak Akses (Jabatan & Bidang Terpisah) */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/75 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3 font-semibold">Pegawai (BAPERAN)</th>
                <th className="px-4 py-3 font-semibold">Jabatan</th>
                <th className="px-4 py-3 font-semibold">Bidang / Unit Kerja</th>
                <th className="px-4 py-3 font-semibold">Email Akun SSO</th>
                <th className="px-4 py-3 font-semibold">Peran Akses LARAS</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {(loading || filteredRows.length === 0) && (
                <TableEmpty colSpan={6} loading={loading} emptyText="Tidak ada data pegawai yang sesuai." />
              )}
              {!loading &&
                filteredRows.map((pegawai) => {
                  const roleConfig = ROLE_CONFIG[pegawai.role] || ROLE_CONFIG.user;
                  const RoleIcon = roleConfig.icon;
                  const initial = (pegawai.nama || "P").charAt(0).toUpperCase();
                  const hasEmail = pegawai.email && pegawai.email !== "-";

                  return (
                    <tr
                      key={pegawai.nip || pegawai.user_id || pegawai.nama}
                      className="transition-colors hover:bg-slate-50/60 dark:hover:bg-slate-800/30"
                    >
                      {/* Pegawai (Nama & NIP) */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {initial}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-slate-100">
                              {pegawai.nama}
                            </p>
                            <p className="font-mono text-xs text-slate-500">
                              NIP. {pegawai.nip || "-"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Jabatan (Kolom Terpisah) */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-200">
                          <Briefcase className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span>{pegawai.jabatan || "-"}</span>
                        </div>
                      </td>

                      {/* Bidang / Unit Kerja (Kolom Terpisah) */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                          <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span>{pegawai.unit_kerja || "-"}</span>
                        </div>
                      </td>

                      {/* Email SSO murni (tidak ada NIP) */}
                      <td className="px-4 py-3.5 text-xs">
                        {hasEmail ? (
                          <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                            <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span>{pegawai.email}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">-</span>
                        )}
                      </td>

                      {/* Peran Akses */}
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${roleConfig.color}`}
                        >
                          <RoleIcon className="h-3.5 w-3.5" />
                          {roleConfig.label}
                        </span>
                      </td>

                      {/* Tombol Aksi */}
                      <td className="px-4 py-3.5 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openRoleModal(pegawai)}
                          className="gap-1.5 border-slate-300 text-xs font-medium text-slate-700 hover:border-[#7a1329] hover:bg-[#7a1329]/5 hover:text-[#7a1329] dark:border-slate-700 dark:text-slate-300"
                        >
                          <Shield className="h-3.5 w-3.5" />
                          Atur Role
                        </Button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Atur Hak Akses Pegawai */}
      <Modal
        open={Boolean(selectedPegawai)}
        onClose={() => setSelectedPegawai(null)}
        size="md"
        title="Atur Hak Akses Pegawai"
        subtitle="Pilih peran akses sistem LARAS untuk pegawai dari master data BAPERAN."
      >
        {selectedPegawai && (
          <form onSubmit={handleSaveRole} className="space-y-5">
            {/* Kartu Profil Pegawai */}
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
              <p className="font-semibold text-slate-900 dark:text-slate-100">{selectedPegawai.nama}</p>
              <p className="font-mono text-xs text-slate-500">NIP. {selectedPegawai.nip || "-"}</p>
              <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
                <div>
                  <span className="block font-medium text-slate-400">Jabatan:</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{selectedPegawai.jabatan || "-"}</span>
                </div>
                <div>
                  <span className="block font-medium text-slate-400">Bidang / Unit Kerja:</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{selectedPegawai.unit_kerja || "-"}</span>
                </div>
                <div className="col-span-2">
                  <span className="block font-medium text-slate-400">Email Akun SSO:</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{selectedPegawai.email !== "-" ? selectedPegawai.email : "Tidak ada email"}</span>
                </div>
              </div>
            </div>

            {/* Pilihan Peran */}
            <div className="space-y-2.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Pilih Peran Akses LARAS
              </label>

              <div className="grid gap-2.5">
                {Object.entries(ROLE_CONFIG).map(([roleKey, config]) => {
                  const Icon = config.icon;
                  const isSelected = targetRole === roleKey;

                  return (
                    <label
                      key={roleKey}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-all ${
                        isSelected
                          ? "border-[#7a1329] bg-[#7a1329]/5 ring-1 ring-[#7a1329]/30 dark:bg-[#7a1329]/15"
                          : "border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
                      }`}
                    >
                      <input
                        type="radio"
                        name="targetRole"
                        value={roleKey}
                        checked={isSelected}
                        onChange={() => setTargetRole(roleKey)}
                        className="sr-only"
                      />
                      <div
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                          isSelected ? "bg-[#7a1329] text-white" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                        }`}
                      >
                        {isSelected ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {config.label}
                          </span>
                          {selectedPegawai.role === roleKey && (
                            <span className="rounded bg-slate-200 px-1.5 py-0.2 text-[10px] font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                              Saat Ini
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{config.desc}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Tombol Simpan */}
            <div className="flex justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
              <Button type="button" variant="outline" onClick={() => setSelectedPegawai(null)}>
                Batal
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="gap-1.5 bg-[#7a1329] text-white hover:bg-[#631021]"
              >
                {saving ? "Menyimpan..." : "Simpan Hak Akses"}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
