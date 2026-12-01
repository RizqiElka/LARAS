export const ROLES = [
  { id: "super_admin", label: "Super Admin", name: "Kepala Subbag / Super Admin" },
  { id: "admin", label: "Admin", name: "Operator Administrasi" },
  { id: "user", label: "User", name: "Pegawai Bertugas" },
  { id: "sekretaris", label: "Sekretaris", name: "Sekretaris (Verifikator)" },
];

export const ROLE_PERMISSIONS = {
  super_admin: [
    "/dashboard",
    "/surat-tugas",
    "/sppd",
    "/perjalanan-dinas",
    "/verifikasi",
    "/pengaturan",
  ],
  admin: ["/dashboard", "/surat-tugas", "/perjalanan-dinas"],
  user: ["/dashboard", "/surat-tugas", "/sppd", "/perjalanan-dinas"],
  sekretaris: ["/dashboard", "/perjalanan-dinas", "/verifikasi"],
};

const KEY = "laras_active_role";

export function getActiveRole() {
  try {
    const rawUser = localStorage.getItem("laras_user");
    if (rawUser) {
      const parsed = JSON.parse(rawUser);
      if (parsed?.role) {
        const match = ROLES.find((r) => r.id === parsed.role);
        if (match) return match;
      }
    }
  } catch {
    // Abaikan jika JSON tidak valid
  }
  const saved = localStorage.getItem(KEY);
  return ROLES.find((r) => r.id === saved) || ROLES[2];
}

export function setActiveRole(roleId) {
  localStorage.setItem(KEY, roleId);
  window.dispatchEvent(new Event("laras-role-change"));
}

export function canAccessPath(roleId, pathname) {
  if (!pathname || pathname === "/") return true;
  const allowed = ROLE_PERMISSIONS[roleId] || ROLE_PERMISSIONS.user;
  return allowed.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}
