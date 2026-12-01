<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Laporan;
use App\Models\LaporanFoto;
use App\Models\PerjalananDinas;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PerjalananDinasController extends Controller
{
    public function index(Request $request)
    {
        $query = PerjalananDinas::with(['suratTugas.pegawai', 'sppd', 'laporan.fotos'])->latest();

        $user = $request->user();
        if ($user && $user->role === 'user') {
            if ($user->nip) {
                $query->whereHas('suratTugas.pegawai', fn ($q) => $q->where('nip', $user->nip));
            } else {
                $query->whereRaw('1 = 0');
            }
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $s = $request->search;
            $query->whereHas('suratTugas', function ($q) use ($s) {
                $q->where('nomor_surat', 'like', "%{$s}%")
                    ->orWhere('tempat_tujuan', 'like', "%{$s}%")
                    ->orWhere('maksud_tujuan', 'like', "%{$s}%");
            });
        }

        if ($request->filled('tanggal_dari')) {
            $query->whereHas('suratTugas', fn ($q) => $q->whereDate('tanggal_berangkat', '>=', $request->tanggal_dari));
        }

        if ($request->filled('tanggal_sampai')) {
            $query->whereHas('suratTugas', fn ($q) => $q->whereDate('tanggal_kembali', '<=', $request->tanggal_sampai));
        }

        return response()->json(['data' => $query->get()]);
    }

    public function show(PerjalananDinas $perjalananDinas)
    {
        return response()->json([
            'data' => $perjalananDinas->load(['suratTugas.pegawai', 'sppd', 'laporan.fotos']),
        ]);
    }

    public function saveLaporan(Request $request, PerjalananDinas $perjalananDinas)
    {
        if ($perjalananDinas->status === 'Selesai') {
            return response()->json(['message' => 'Dokumen sudah selesai dan terkunci.'], 422);
        }

        $validated = $request->validate([
            'dasar_pelaksanaan' => 'required|string',
            'tujuan' => 'required|string',
            'waktu_pelaksanaan' => 'required|string|max:255',
            'tempat' => 'required|string|max:255',
            'hasil' => 'required|string',
            'fotos.*' => 'nullable|image|max:5120',
        ]);

        $laporan = Laporan::updateOrCreate(
            ['perjalanan_dinas_id' => $perjalananDinas->id],
            [
                'dasar_pelaksanaan' => $validated['dasar_pelaksanaan'],
                'tujuan' => $validated['tujuan'],
                'waktu_pelaksanaan' => $validated['waktu_pelaksanaan'],
                'tempat' => $validated['tempat'],
                'hasil' => $validated['hasil'],
            ]
        );

        if ($request->hasFile('fotos')) {
            foreach ($request->file('fotos') as $file) {
                $path = $file->store('laporan-fotos', 'public');
                LaporanFoto::create([
                    'laporan_id' => $laporan->id,
                    'file_path' => $path,
                ]);
            }
        }

        ActivityLog::create([
            'user_role' => $request->header('X-User-Role', 'user'),
            'action' => 'save_laporan',
            'subject_type' => Laporan::class,
            'subject_id' => $laporan->id,
            'description' => "Menyimpan draf laporan perjalanan dinas #{$perjalananDinas->id}",
        ]);

        return response()->json(['data' => $laporan->load('fotos')]);
    }

    public function submitLaporan(Request $request, PerjalananDinas $perjalananDinas)
    {
        $laporan = $perjalananDinas->laporan;
        if (!$laporan) {
            return response()->json(['message' => 'Laporan belum dibuat.'], 422);
        }

        if ($laporan->fotos()->count() < 1) {
            return response()->json(['message' => 'Laporan wajib memuat minimal 1 foto dokumentasi.'], 422);
        }

        $laporan->update(['status' => 'dikirim']);
        $perjalananDinas->update(['status' => 'Laporan lengkap']);

        ActivityLog::create([
            'user_role' => $request->header('X-User-Role', 'user'),
            'action' => 'submit_laporan',
            'subject_type' => Laporan::class,
            'subject_id' => $laporan->id,
            'description' => "Mengirim laporan lengkap perjalanan dinas #{$perjalananDinas->id}",
        ]);

        return response()->json(['message' => 'Laporan lengkap dikirim', 'data' => $perjalananDinas]);
    }

    public function deleteFoto(PerjalananDinas $perjalananDinas, LaporanFoto $foto)
    {
        if ($perjalananDinas->status === 'Selesai') {
            return response()->json(['message' => 'Dokumen terkunci.'], 422);
        }

        Storage::disk('public')->delete($foto->file_path);
        $foto->delete();

        return response()->json(['message' => 'Foto dihapus']);
    }
}
