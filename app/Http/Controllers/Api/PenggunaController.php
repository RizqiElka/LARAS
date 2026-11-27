<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\PegawaiCache;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Throwable;

class PenggunaController extends Controller
{
    /**
     * Menampilkan daftar seluruh pegawai dari API Bapperan dan status peran akses di LARAS.
     */
    public function index(Request $request)
    {
        // Sinkronisasi data dari API Bapperan jika diminta atau cache kosong
        $this->syncFromBapperan($request->boolean('sync'));

        $query = PegawaiCache::query();
        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('nama', 'like', "%{$s}%")
                    ->orWhere('nip', 'like', "%{$s}%")
                    ->orWhere('jabatan', 'like', "%{$s}%")
                    ->orWhere('unit_kerja', 'like', "%{$s}%")
                    ->orWhere('email', 'like', "%{$s}%");
            });
        }

        $pegawaiList = $query->orderBy('nama')->get();

        // Ambil semua local users untuk pencocokan NIP & Email
        $users = User::all()->keyBy('nip');
        $matchedUserIds = [];

        $result = [];
        foreach ($pegawaiList as $p) {
            $user = $p->nip ? $users->get($p->nip) : null;
            if ($user) {
                $matchedUserIds[] = $user->id;
            }

            // Tentukan email murni (JANGAN gunakan NIP sebagai email)
            $email = null;
            if ($user && !empty($user->email) && !str_ends_with($user->email, '@laras.local') && !str_contains($user->email, (string) $p->nip)) {
                $email = $user->email;
            } elseif (!empty($p->email)) {
                $email = $p->email;
            }

            $result[] = [
                'pegawai_id' => $p->id,
                'nip' => $p->nip,
                'nama' => $p->nama,
                'jabatan' => $p->jabatan,
                'golongan' => $p->golongan,
                'unit_kerja' => $p->unit_kerja,
                'user_id' => $user?->id,
                'email' => $email ?: '-',
                'role' => $user?->role ?? 'user',
                'is_active' => (bool) $user,
            ];
        }

        // Tambahkan local user yang mungkin belum terdaftar di cache pegawai
        $unmatchedUsers = User::whereNotIn('id', $matchedUserIds)->get();
        foreach ($unmatchedUsers as $u) {
            $userEmail = (!empty($u->email) && !str_ends_with($u->email, '@laras.local')) ? $u->email : '-';
            $result[] = [
                'pegawai_id' => null,
                'nip' => $u->nip,
                'nama' => $u->name,
                'jabatan' => '-',
                'golongan' => '-',
                'unit_kerja' => 'Internal LARAS',
                'user_id' => $u->id,
                'email' => $userEmail,
                'role' => $u->role,
                'is_active' => true,
            ];
        }

        // Filter berdasarkan peran jika diminta
        if ($request->filled('role') && $request->role !== 'all') {
            $result = array_values(array_filter($result, fn ($item) => $item['role'] === $request->role));
        }

        // Hitung statistik peran
        $allRoles = array_column($result, 'role');
        $stats = [
            'total' => count($result),
            'super_admin' => count(array_filter($allRoles, fn ($r) => $r === 'super_admin')),
            'admin' => count(array_filter($allRoles, fn ($r) => $r === 'admin')),
            'sekretaris' => count(array_filter($allRoles, fn ($r) => $r === 'sekretaris')),
            'user' => count(array_filter($allRoles, fn ($r) => $r === 'user')),
        ];

        return response()->json([
            'data' => $result,
            'stats' => $stats,
        ]);
    }

    /**
     * Mengatur hak akses (role) seorang pegawai.
     */
    public function updateRole(Request $request)
    {
        $validated = $request->validate([
            'nip' => 'nullable|string',
            'user_id' => 'nullable|integer',
            'role' => 'required|in:super_admin,admin,user,sekretaris',
            'email' => 'nullable|string',
            'nama' => 'nullable|string',
        ]);

        $user = null;
        if (!empty($validated['user_id'])) {
            $user = User::find($validated['user_id']);
        }

        if (!$user && !empty($validated['nip'])) {
            $user = User::where('nip', $validated['nip'])->first();
        }

        $pegawai = !empty($validated['nip']) ? PegawaiCache::where('nip', $validated['nip'])->first() : null;
        $nama = $pegawai?->nama ?? $validated['nama'] ?? ($user?->name ?? 'Pegawai');

        // Cari email asli
        $realEmail = null;
        if (!empty($validated['email']) && $validated['email'] !== '-' && filter_var($validated['email'], FILTER_VALIDATE_EMAIL)) {
            $realEmail = $validated['email'];
        } elseif (!empty($pegawai?->email)) {
            $realEmail = $pegawai->email;
        } elseif ($user && !empty($user->email) && !str_ends_with($user->email, '@laras.local') && !str_contains($user->email, (string) ($validated['nip'] ?? ''))) {
            $realEmail = $user->email;
        }

        // Jika user belum punya akun, butuh email unik untuk database
        $dbEmail = $realEmail ?: ($user?->email ?: ('pegawai_' . substr(md5($validated['nip'] ?? uniqid()), 0, 8) . '@laras.local'));

        if ($user) {
            $user->update([
                'role' => $validated['role'],
                'name' => $nama,
                'nip' => $validated['nip'] ?? $user->nip,
                'email' => $realEmail ?: $user->email,
            ]);
        } else {
            $user = User::create([
                'name' => $nama,
                'nip' => $validated['nip'] ?? null,
                'email' => $dbEmail,
                'role' => $validated['role'],
                'password' => Hash::make('password'),
            ]);
        }

        ActivityLog::create([
            'user_role' => $request->header('X-User-Role', 'super_admin'),
            'action' => 'update_role',
            'subject_type' => User::class,
            'subject_id' => $user->id,
            'description' => "Mengatur hak akses pegawai {$nama} (NIP: {$user->nip}) menjadi {$validated['role']}",
        ]);

        return response()->json([
            'message' => "Hak akses {$nama} berhasil diatur menjadi {$validated['role']}.",
            'data' => $user,
        ]);
    }

    /**
     * Sinkronisasi data pegawai langsung dari API Bapperan.
     */
    public function sync()
    {
        $ok = $this->syncFromBapperan(true);
        return response()->json([
            'message' => $ok ? 'Sinkronisasi dengan API Bapperan berhasil.' : 'Gagal sinkronisasi dari API Bapperan, menampilkan data lokal.',
            'data' => PegawaiCache::orderBy('nama')->get(),
        ]);
    }

    private function syncFromBapperan(bool $force = false): bool
    {
        $url = env('BAPPERAN_PEGAWAI_URL', 'http://localhost:8000/api/sso/master-pegawai');
        if (!$url) {
            return false;
        }

        try {
            $response = Http::timeout(5)->acceptJson()->get($url);
            if (!$response->successful()) {
                return false;
            }

            $json = $response->json();
            $items = is_array($json) && array_is_list($json)
                ? $json
                : ($json['data'] ?? []);

            if (!is_array($items) || count($items) === 0) {
                return false;
            }

            foreach ($items as $item) {
                $nip = $item['nip'] ?? null;
                $nama = $item['nama_lengkap'] ?? $item['nama'] ?? $item['name'] ?? null;
                if (!$nip || !$nama) continue;

                $jabatanRaw = $item['jabatan'] ?? null;
                $jabatan = is_array($jabatanRaw) ? ($jabatanRaw['nama_jabatan'] ?? '-') : ($jabatanRaw ?: '-');

                $bidangRaw = $item['bidang'] ?? null;
                $unitKerja = is_array($bidangRaw) ? ($bidangRaw['nama_bidang'] ?? $bidangRaw['singkatan'] ?? '-') : ($item['unit_kerja'] ?? '-');

                $golongan = $item['golongan'] ?? $item['golongan_pangkat'] ?? 'Golongan III';

                // Ambil email akun jika disediakan oleh Bapperan (JANGAN buat email dari NIP)
                $userObj = $item['user'] ?? [];
                $email = $userObj['email'] ?? $item['email'] ?? null;

                PegawaiCache::updateOrCreate(
                    ['nip' => (string) $nip],
                    [
                        'nama' => (string) $nama,
                        'email' => $email,
                        'jabatan' => (string) $jabatan,
                        'golongan' => (string) $golongan,
                        'unit_kerja' => (string) $unitKerja,
                    ]
                );
            }

            return true;
        } catch (Throwable) {
            return false;
        }
    }

    public function store(Request $request)
    {
        return $this->updateRole($request);
    }

    public function update(Request $request, User $pengguna)
    {
        $request->merge(['user_id' => $pengguna->id]);
        return $this->updateRole($request);
    }

    public function destroy(User $pengguna)
    {
        $pengguna->delete();
        return response()->json(['message' => 'Pengguna dihapus']);
    }
}
