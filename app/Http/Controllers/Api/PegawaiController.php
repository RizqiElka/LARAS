<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PegawaiCache;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Throwable;

class PegawaiController extends Controller
{
    public function index(Request $request)
    {
        $source = 'cache';

        if (!$request->filled('search')) {
            if ($this->fetchAndCacheFromBapperan()) {
                $source = 'api';
            }
        }

        $query = PegawaiCache::query();
        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('nama', 'like', "%{$s}%")
                    ->orWhere('nip', 'like', "%{$s}%")
                    ->orWhere('unit_kerja', 'like', "%{$s}%");
            });
        }

        return response()->json([
            'source' => $source,
            'data' => $query->orderBy('nama')->get(),
        ]);
    }

    public function sync()
    {
        $ok = $this->fetchAndCacheFromBapperan();

        if (!$ok) {
            return response()->json([
                'source' => 'cache',
                'message' => 'API Bapperan tidak tersedia, menampilkan data cache terakhir.',
                'data' => PegawaiCache::orderBy('nama')->get(),
            ], 503);
        }

        return response()->json([
            'source' => 'api',
            'message' => 'Sinkronisasi dari API Bapperan berhasil.',
            'data' => PegawaiCache::orderBy('nama')->get(),
        ]);
    }

    private function fetchAndCacheFromBapperan(): bool
    {
        $url = env('BAPPERAN_PEGAWAI_URL', 'http://localhost:8002/api/sso/master-pegawai');
        if (!$url) {
            return false;
        }

        try {
            $http = Http::timeout(4)->acceptJson();
            $apiKey = env('BAPPERAN_API_KEY');
            if ($apiKey) {
                $http = $http->withToken($apiKey);
            }

            $response = $http->get($url);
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
                if (!$nip || !$nama) {
                    continue;
                }

                $jabatanRaw = $item['jabatan'] ?? null;
                $jabatan = is_array($jabatanRaw)
                    ? ($jabatanRaw['nama_jabatan'] ?? '-')
                    : ($jabatanRaw ?: '-');

                $bidangRaw = $item['bidang'] ?? null;
                $unitKerja = is_array($bidangRaw)
                    ? ($bidangRaw['nama_bidang'] ?? $bidangRaw['singkatan'] ?? '-')
                    : ($item['unit_kerja'] ?? '-');

                $golongan = $item['golongan'] ?? $item['golongan_pangkat'] ?? 'Golongan III';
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
}
