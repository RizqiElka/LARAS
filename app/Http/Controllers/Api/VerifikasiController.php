<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\PerjalananDinas;
use Illuminate\Http\Request;

class VerifikasiController extends Controller
{
    public function index()
    {
        $data = PerjalananDinas::with(['suratTugas.pegawai', 'sppd', 'laporan.fotos'])
            ->latest()
            ->get();

        return response()->json(['data' => $data]);
    }

    public function setujui(Request $request, PerjalananDinas $perjalananDinas)
    {
        $pd = $perjalananDinas->load(['sppd', 'laporan.fotos']);

        if (!$pd->sppd || !$pd->laporan || $pd->laporan->status !== 'dikirim' || $pd->laporan->fotos->count() < 1) {
            return response()->json([
                'message' => 'Checklist kelengkapan (Surat Tugas, SPPD, Laporan, Foto) belum terpenuhi.',
            ], 422);
        }

        $pd->update([
            'status' => 'Selesai',
            'catatan_revisi' => null,
            'verified_by' => $request->header('X-User-Role', 'sekretaris'),
            'verified_at' => now(),
        ]);

        $pd->sppd->update(['is_final' => true]);

        ActivityLog::create([
            'user_role' => $request->header('X-User-Role', 'sekretaris'),
            'action' => 'approve_verifikasi',
            'subject_type' => PerjalananDinas::class,
            'subject_id' => $pd->id,
            'description' => "Menyetujui perjalanan dinas #{$pd->id} (Status: Selesai)",
        ]);

        return response()->json(['message' => 'Disetujui', 'data' => $pd]);
    }

    public function revisi(Request $request, PerjalananDinas $perjalananDinas)
    {
        $validated = $request->validate([
            'catatan_revisi' => 'required|string',
        ]);

        $perjalananDinas->update([
            'status' => 'Revisi',
            'catatan_revisi' => $validated['catatan_revisi'],
        ]);

        ActivityLog::create([
            'user_role' => $request->header('X-User-Role', 'sekretaris'),
            'action' => 'reject_revisi',
            'subject_type' => PerjalananDinas::class,
            'subject_id' => $perjalananDinas->id,
            'description' => "Mengembalikan perjalanan dinas #{$perjalananDinas->id} untuk revisi: {$validated['catatan_revisi']}",
        ]);

        return response()->json(['message' => 'Dikembalikan untuk revisi', 'data' => $perjalananDinas]);
    }

    public function bukaKembali(Request $request, PerjalananDinas $perjalananDinas)
    {
        $perjalananDinas->update(['status' => 'Revisi']);

        ActivityLog::create([
            'user_role' => $request->header('X-User-Role', 'super_admin'),
            'action' => 'reopen_document',
            'subject_type' => PerjalananDinas::class,
            'subject_id' => $perjalananDinas->id,
            'description' => "Super Admin membuka kembali dokumen Selesai #{$perjalananDinas->id}",
        ]);

        return response()->json(['message' => 'Dokumen dibuka kembali', 'data' => $perjalananDinas]);
    }
}
