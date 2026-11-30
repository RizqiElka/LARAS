<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PegawaiCache;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Throwable;

class SsoController extends Controller
{
    /**
     * Tukar SSO authorization code dari BAPERAN menjadi token & user lokal LARAS.
     */
    public function exchange(Request $request)
    {
        $request->validate([
            'code' => 'nullable|string',
            'token' => 'nullable|string',
        ]);

        if (!$request->filled('code') && !$request->filled('token')) {
            return response()->json([
                'message' => 'Kode atau token SSO wajib diisi.',
            ], 422);
        }

        $bapperanUrl = rtrim(env('BAPPERAN_SSO_URL', 'http://localhost:8000'), '/');

        try {
            if ($request->filled('code')) {
                $response = Http::timeout(8)
                    ->acceptJson()
                    ->post($bapperanUrl . '/api/sso/token', [
                        'code' => $request->input('code'),
                    ]);
            } else {
                $response = Http::timeout(8)
                    ->acceptJson()
                    ->withToken($request->input('token'))
                    ->get($bapperanUrl . '/api/user/me');
            }

            if (!$response->successful()) {
                $msg = $response->json('message') ?? 'Sesi SSO tidak valid atau kedaluwarsa.';
                return response()->json([
                    'message' => $msg,
                ], $response->status());
            }

            $payload = $response->json();
            $remoteUser = $payload['user'] ?? (isset($payload['email']) ? $payload : null);
            $pegawai = $payload['pegawai'] ?? null;

            if (!$remoteUser) {
                return response()->json([
                    'message' => 'Data user dari BAPERAN tidak valid.',
                ], 422);
            }

            $email = $remoteUser['email']
                ?? (!empty($remoteUser['username']) ? $remoteUser['username'] . '@bapperida.pekalongankota.go.id' : null);

            if (!$email) {
                return response()->json([
                    'message' => 'Email atau username akun BAPERAN tidak ditemukan.',
                ], 422);
            }

            $name = $pegawai['nama_lengkap']
                ?? $pegawai['nama']
                ?? $remoteUser['username']
                ?? $email;

            $existingUser = User::where('email', $email)
                ->orWhere(function ($q) use ($pegawai) {
                    if (!empty($pegawai['nip'])) {
                        $q->where('nip', $pegawai['nip']);
                    }
                })->first();

            $role = $existingUser ? $existingUser->role : $this->mapRole($remoteUser['role'] ?? 'user');

            $user = User::updateOrCreate(
                ['email' => $email],
                [
                    'name' => $name,
                    'nip' => $pegawai['nip'] ?? $existingUser?->nip,
                    'role' => $role,
                    'password' => $existingUser ? $existingUser->password : Hash::make(Str::random(32)),
                ]
            );

            // Auto-cache data pegawai ke tabel lokal
            if ($pegawai && !empty($pegawai['nip'])) {
                $jabatan = is_array($pegawai['jabatan'] ?? null)
                    ? ($pegawai['jabatan']['nama_jabatan'] ?? '-')
                    : ($pegawai['jabatan'] ?? '-');
                $bidang = is_array($pegawai['bidang'] ?? null)
                    ? ($pegawai['bidang']['nama_bidang'] ?? $pegawai['bidang']['singkatan'] ?? '-')
                    : ($pegawai['bidang'] ?? '-');

                PegawaiCache::updateOrCreate(
                    ['nip' => (string) $pegawai['nip']],
                    [
                        'nama' => (string) ($pegawai['nama_lengkap'] ?? $pegawai['nama'] ?? $name),
                        'instansi' => 'Bapperida Kota Pekalongan',
                        'email' => $remoteUser['email'] ?? null,
                        'jabatan' => (string) $jabatan,
                        'golongan' => (string) ($pegawai['golongan'] ?? $pegawai['golongan_pangkat'] ?? 'Golongan III'),
                        'unit_kerja' => (string) $bidang,
                        'is_eksternal' => false,
                    ]
                );
            }

            $token = $user->createToken('laras-sso')->plainTextToken;

            return response()->json([
                'token' => $token,
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'nip' => $user->nip,
                    'role' => $user->role,
                ],
                'pegawai' => $pegawai,
            ]);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Gagal menghubungi server SSO BAPERAN (' . $e->getMessage() . ')',
            ], 502);
        }
    }

    private function mapRole(string $bapperanRole): string
    {
        return match (strtolower(trim($bapperanRole))) {
            'superadmin', 'super_admin' => 'super_admin',
            'admin' => 'admin',
            'sekretaris' => 'sekretaris',
            default => 'user',
        };
    }
}
