<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PerjalananDinas;

class DashboardController extends Controller
{
    public function index()
    {
        $stats = [
            'total' => PerjalananDinas::count(),
            'sppd_disusun' => PerjalananDinas::where('status', 'Perhitungan/SPPD disusun')->count(),
            'menunggu_laporan' => PerjalananDinas::whereIn('status', ['Surat tugas dibuat', 'Perhitungan/SPPD disusun', 'Menunggu laporan'])->count(),
            'menunggu_verifikasi' => PerjalananDinas::where('status', 'Menunggu verifikasi')->count(),
            'selesai' => PerjalananDinas::where('status', 'Selesai')->count(),
        ];

        $recent = PerjalananDinas::with(['suratTugas', 'sppd'])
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
