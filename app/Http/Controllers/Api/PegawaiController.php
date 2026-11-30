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
                    ->orWhere('instansi', 'like', "%{$s}%")
                    ->orWhere('unit_kerja', 'like', "%{$s}%");
            });
        }

        return response()->json([
            'source' => $source,
            'data' => $query->orderBy('is_eksternal')->orderBy('nama')->get(),
        ]);
    }

    public function storeEksternal(Request $request)
    {
        $validated = $request->validate([
            'nama' => 'required|string|max:255',
            'instansi' => 'required|string|max:255',
            'jabatan' => 'required|string|max:255',
            'golongan' => 'nullable|string|max:100',
            'nip' => 'nullable|string|max:50',
            'unit_kerja' => 'nullable|string|max:255',
        ]);

        $nip = !empty($validated['nip']) ? trim($validated['nip']) : null;
        if ($nip) {
            $existing = PegawaiCache::where('nip', $nip)->first();
            if ($existing) {
                return response()->json([
                    'message' => "Pegawai dengan NIP {$nip} sudah terdaftar ({$existing->nama}).",
                    'data' => $existing,
                ], 422);
            }
        }

        $pegawai = PegawaiCache::create([
            'nama' => $validated['nama'],
            'instansi' => $validated['instansi'],
            'jabatan' => $validated['jabatan'],
            'golongan' => $validated['golongan'] ?: '-',
            'nip' => $nip,
            'unit_kerja' => $validated['unit_kerja'] ?: $validated['instansi'],
            'is_eksternal' => true,
        ]);

        return response()->json([
            'message' => 'Pegawai luar instansi berhasil ditambahkan',
            'data' => $pegawai,
        ], 201);
    }

    public function sync()
    {
        $ok = $this->fetchAndCacheFromBapperan();

        if (!$ok) {
            return response()->json([
                'source' => 'cache',
                'message' => 'API Bapperan tidak tersedia, menampilkan data cache terakhir.',
                'data' => PegawaiCache::orderBy('is_eksternal')->orderBy('nama')->get(),
            ], 503);
        }

        return response()->json([
            'source' => 'api',
            'message' => 'Sinkronisasi dari API Bapperan berhasil.',
            'data' => PegawaiCache::orderBy('is_eksternal')->orderBy('nama')->get(),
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
                        'instansi' => 'Bapperida Kota Pekalongan',
                        'email' => $email,
                        'jabatan' => (string) $jabatan,
                        'golongan' => (string) $golongan,
                        'unit_kerja' => (string) $unitKerja,
                        'is_eksternal' => false,
                    ]
                );
            }

            return true;
        } catch (Throwable) {
            return false;
        }
    }
}
