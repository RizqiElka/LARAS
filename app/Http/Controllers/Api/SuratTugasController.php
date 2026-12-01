<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\PerjalananDinas;
use App\Models\SuratTugas;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SuratTugasController extends Controller
{
    public function index(Request $request)
    {
        $query = SuratTugas::with(['pegawai', 'perjalananDinas'])->latest();

        $user = $request->user();
        if ($user && $user->role === 'user') {
            if ($user->nip) {
                $query->whereHas('pegawai', fn ($q) => $q->where('nip', $user->nip));
            } else {
                $query->whereRaw('1 = 0');
            }
        }

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('nomor_surat', 'like', "%{$s}%")
                    ->orWhere('tempat_tujuan', 'like', "%{$s}%")
                    ->orWhere('maksud_tujuan', 'like', "%{$s}%");
            });
        }

        return response()->json(['data' => $query->get()]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'dasar_penugasan' => 'required|string',
            'dasar_surat_2' => 'nullable|string',
            'dasar_surat_3' => 'nullable|string',
            'dasar_surat_list' => 'nullable|array|min:1',
            'dasar_surat_list.*' => 'required|string',
            'maksud_tujuan' => 'required|string',
            'tempat_tujuan' => 'required|string|max:255',
            'tanggal_berangkat' => 'required|date',
            'tanggal_kembali' => 'required|date|after_or_equal:tanggal_berangkat',
            'tanggal_spt' => 'required|date',
            'alat_angkut' => 'nullable|string|max:255',
            'pegawai_ids' => 'required|array|min:1',
            'pegawai_ids.*' => 'exists:pegawai_caches,id',
        ]);

        $dasarList = collect($validated['dasar_surat_list'] ?? [
            $validated['dasar_penugasan'],
            $validated['dasar_surat_2'] ?? null,
            $validated['dasar_surat_3'] ?? null,
        ])->filter(fn ($v) => is_string($v) && trim($v) !== '')->values()->all();

        $suratTugas = DB::transaction(function () use ($validated, $dasarList, $request) {
            $nomor = $request->input('nomor_surat') ?: null;

            $st = SuratTugas::create([
                'nomor_surat' => $nomor,
                'dasar_penugasan' => $dasarList[0] ?? $validated['dasar_penugasan'],
                'dasar_surat_2' => $dasarList[1] ?? null,
                'dasar_surat_3' => $dasarList[2] ?? null,
                'dasar_surat_list' => $dasarList,
                'maksud_tujuan' => $validated['maksud_tujuan'],
                'tempat_tujuan' => $validated['tempat_tujuan'],
                'tanggal_berangkat' => $validated['tanggal_berangkat'],
                'tanggal_kembali' => $validated['tanggal_kembali'],
                'tanggal_spt' => $validated['tanggal_spt'],
                'alat_angkut' => $validated['alat_angkut'] ?? 'Kendaraan Dinas',
                'created_by' => $request->header('X-User-Role', 'admin'),
            ]);

            $st->pegawai()->sync($validated['pegawai_ids']);

            PerjalananDinas::create([
                'surat_tugas_id' => $st->id,
                'status' => 'Surat tugas dibuat',
            ]);

            ActivityLog::create([
                'user_role' => $request->header('X-User-Role', 'admin'),
                'action' => 'create_surat_tugas',
                'subject_type' => SuratTugas::class,
                'subject_id' => $st->id,
                'description' => $nomor ? "Menerbitkan Surat Tugas {$nomor}" : 'Membuat Surat Tugas baru (menunggu nomor API)',
            ]);

            return $st;
        });

        return response()->json(['data' => $suratTugas->load(['pegawai', 'perjalananDinas'])], 201);
    }

    public function show(SuratTugas $suratTugas)
    {
        return response()->json(['data' => $suratTugas->load(['pegawai', 'perjalananDinas'])]);
    }

    public function update(Request $request, SuratTugas $suratTugas)
    {
        if ($suratTugas->perjalananDinas && $suratTugas->perjalananDinas->status !== 'Surat tugas dibuat') {
            return response()->json(['message' => 'Surat tugas tidak dapat diubah karena SPPD sudah diproses.'], 422);
        }

        $validated = $request->validate([
            'dasar_penugasan' => 'required|string',
            'dasar_surat_2' => 'nullable|string',
            'dasar_surat_3' => 'nullable|string',
            'dasar_surat_list' => 'nullable|array|min:1',
            'dasar_surat_list.*' => 'required|string',
            'maksud_tujuan' => 'required|string',
            'tempat_tujuan' => 'required|string|max:255',
            'tanggal_berangkat' => 'required|date',
            'tanggal_kembali' => 'required|date|after_or_equal:tanggal_berangkat',
            'tanggal_spt' => 'required|date',
            'alat_angkut' => 'nullable|string|max:255',
            'pegawai_ids' => 'required|array|min:1',
            'pegawai_ids.*' => 'exists:pegawai_caches,id',
        ]);

        $dasarList = collect($validated['dasar_surat_list'] ?? [
            $validated['dasar_penugasan'],
            $validated['dasar_surat_2'] ?? null,
            $validated['dasar_surat_3'] ?? null,
        ])->filter(fn ($v) => is_string($v) && trim($v) !== '')->values()->all();

        $suratTugas->update([
            ...$validated,
            'dasar_penugasan' => $dasarList[0] ?? $validated['dasar_penugasan'],
            'dasar_surat_2' => $dasarList[1] ?? null,
            'dasar_surat_3' => $dasarList[2] ?? null,
            'dasar_surat_list' => $dasarList,
            'alat_angkut' => $validated['alat_angkut'] ?? $suratTugas->alat_angkut ?? 'Kendaraan Dinas',
        ]);
        $suratTugas->pegawai()->sync($validated['pegawai_ids']);

        ActivityLog::create([
            'user_role' => $request->header('X-User-Role', 'admin'),
            'action' => 'update_surat_tugas',
            'subject_type' => SuratTugas::class,
            'subject_id' => $suratTugas->id,
            'description' => "Mengubah Surat Tugas {$suratTugas->nomor_surat}",
        ]);

        return response()->json(['data' => $suratTugas->load(['pegawai', 'perjalananDinas'])]);
    }

    public function destroy(Request $request, SuratTugas $suratTugas)
    {
        if ($suratTugas->perjalananDinas && $suratTugas->perjalananDinas->status !== 'Surat tugas dibuat') {
            return response()->json(['message' => 'Surat tugas tidak dapat dibatalkan karena SPPD sudah diproses.'], 422);
        }

        $nomor = $suratTugas->nomor_surat;
        $suratTugas->delete();

        ActivityLog::create([
            'user_role' => $request->header('X-User-Role', 'admin'),
            'action' => 'delete_surat_tugas',
            'subject_type' => SuratTugas::class,
            'subject_id' => $suratTugas->id,
            'description' => "Membatalkan Surat Tugas {$nomor}",
        ]);

        return response()->json(['message' => 'Surat tugas dibatalkan']);
    }
}
