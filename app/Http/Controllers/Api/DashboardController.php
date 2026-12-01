<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PerjalananDinas;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $baseQuery = PerjalananDinas::query();
        $user = $request->user();
        if ($user && $user->role === 'user') {
            if ($user->nip) {
                $baseQuery->whereHas('suratTugas.pegawai', fn ($q) => $q->where('nip', $user->nip));
            } else {
                $baseQuery->whereRaw('1 = 0');
            }
        }

        $stats = [
            'total' => (clone $baseQuery)->count(),
            'sppd_disusun' => (clone $baseQuery)->where('status', 'Perhitungan/SPPD disusun')->count(),
            'menunggu_laporan' => (clone $baseQuery)->whereIn('status', ['Surat tugas dibuat', 'Perhitungan/SPPD disusun', 'Menunggu laporan'])->count(),
            'menunggu_verifikasi' => (clone $baseQuery)->where('status', 'Menunggu verifikasi')->count(),
            'selesai' => (clone $baseQuery)->where('status', 'Selesai')->count(),
        ];

        $recent = (clone $baseQuery)->with(['suratTugas', 'sppd'])
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'nomor_surat' => $item->suratTugas?->nomor_surat,
                    'tempat_tujuan' => $item->suratTugas?->tempat_tujuan,
                    'tanggal_berangkat' => $item->suratTugas?->tanggal_berangkat,
                    'tanggal_kembali' => $item->suratTugas?->tanggal_kembali,
                    'total_sppd' => $item->sppd?->total_biaya,
                    'status' => $item->status,
                ];
            });

        return response()->json(['stats' => $stats, 'recent' => $recent]);
    }
}
