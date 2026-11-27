<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\PerjalananDinas;
use App\Models\Sppd;
use App\Models\TarifPerwal;
use Carbon\Carbon;
use Illuminate\Http\Request;

class SppdController extends Controller
{
    public function index()
    {
        $data = PerjalananDinas::with(['suratTugas.pegawai', 'sppd', 'laporan'])
            ->latest()
            ->get();

        return response()->json(['data' => $data]);
    }

    public function hitungTarif(Request $request)
    {
        $request->validate(['perjalanan_dinas_id' => 'required|exists:perjalanan_dinas,id']);
        $pd = PerjalananDinas::with('suratTugas.pegawai')->findOrFail($request->perjalanan_dinas_id);
        $st = $pd->suratTugas;

        $hari = Carbon::parse($st->tanggal_berangkat)->diffInDays(Carbon::parse($st->tanggal_kembali)) + 1;
        $hari = max(1, $hari);
        $pegawaiCount = max(1, $st->pegawai->count());

        $totalUangHarian = 0;
        $totalTransport = 0;
        $totalPenginapan = 0;
        $acuan = 'Perwal Standar Biaya';

        foreach ($st->pegawai as $p) {
            $tarif = TarifPerwal::where('golongan', $p->golongan)
                ->where('berlaku_mulai', '<=', $st->tanggal_berangkat)
                ->orderByDesc('berlaku_mulai')
                ->first();

            if ($tarif) {
                $acuan = $tarif->nomor_perwal;
                $totalUangHarian += $tarif->uang_harian * $hari;
                $totalTransport += $tarif->biaya_transportasi;
                $totalPenginapan += $tarif->biaya_penginapan * max(0, $hari - 1);
            } else {
                $totalUangHarian += 350000 * $hari;
                $totalTransport += 250000;
                $totalPenginapan += 600000 * max(0, $hari - 1);
            }
        }

        return response()->json([
            'uang_harian' => $totalUangHarian,
            'biaya_transportasi' => $totalTransport,
            'biaya_penginapan' => $totalPenginapan,
            'catatan_perwal' => "{$acuan} ({$hari} hari, {$pegawaiCount} pegawai)",
        ]);
    }

    public function store(Request $request)
    {
        // Bersihkan format titik/simbol mata uang menggunakan regex
        foreach (['uang_harian', 'biaya_transportasi', 'biaya_penginapan', 'biaya_lainnya'] as $key) {
            if ($request->has($key)) {
                $cleaned = preg_replace('/[^\d]/', '', (string) $request->input($key));
                $request->merge([$key => $cleaned !== '' ? (int) $cleaned : 0]);
            }
        }

        $validated = $request->validate([
            'perjalanan_dinas_id' => 'required|exists:perjalanan_dinas,id',
            'uang_harian' => 'required|numeric|min:0',
            'biaya_transportasi' => 'required|numeric|min:0',
            'biaya_penginapan' => 'required|numeric|min:0',
            'biaya_lainnya' => 'nullable|numeric|min:0',
            'catatan_perwal' => 'nullable|string|max:255',
            'is_final' => 'boolean',
        ]);

        $pd = PerjalananDinas::findOrFail($validated['perjalanan_dinas_id']);
        if ($pd->status === 'Selesai') {
            return response()->json(['message' => 'Dokumen sudah selesai dan terkunci.'], 422);
        }

        $total =
            (int) $validated['uang_harian'] +
            (int) $validated['biaya_transportasi'] +
            (int) $validated['biaya_penginapan'] +
            (int) ($validated['biaya_lainnya'] ?? 0);

        $existing = Sppd::where('perjalanan_dinas_id', $pd->id)->first();
        $nomor = $existing?->nomor_sppd ?? sprintf('094/%03d/SPPD/%s', Sppd::count() + 1, date('Y'));

        $sppd = Sppd::updateOrCreate(
            ['perjalanan_dinas_id' => $pd->id],
            [
                'nomor_sppd' => $nomor,
                'uang_harian' => (int) $validated['uang_harian'],
                'biaya_transportasi' => (int) $validated['biaya_transportasi'],
                'biaya_penginapan' => (int) $validated['biaya_penginapan'],
                'biaya_lainnya' => (int) ($validated['biaya_lainnya'] ?? 0),
                'total_biaya' => $total,
                'catatan_perwal' => $validated['catatan_perwal'] ?? null,
                'is_final' => (bool) ($validated['is_final'] ?? false),
            ]
        );

        if ($pd->status === 'Surat tugas dibuat') {
            $pd->update(['status' => 'Perhitungan/SPPD disusun']);
        }

        ActivityLog::create([
            'user_role' => $request->header('X-User-Role', 'super_admin'),
            'action' => 'save_sppd',
            'subject_type' => Sppd::class,
            'subject_id' => $sppd->id,
            'description' => "Menyusun SPPD {$nomor} dengan total Rp {$total}",
        ]);

        return response()->json(['data' => $sppd]);
    }

    public function kirimVerifikasi(Request $request, Sppd $sppd)
    {
        $pd = $sppd->perjalananDinas;
        $pd->update(['status' => 'Menunggu verifikasi']);

        ActivityLog::create([
            'user_role' => $request->header('X-User-Role', 'super_admin'),
            'action' => 'send_verification',
            'subject_type' => PerjalananDinas::class,
            'subject_id' => $pd->id,
            'description' => "Mengirim SPPD {$sppd->nomor_sppd} ke Sekretaris untuk verifikasi",
        ]);

        return response()->json(['message' => 'Dikirim ke Sekretaris', 'data' => $pd]);
    }
}
