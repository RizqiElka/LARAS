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
    public function index(Request $request)
    {
        $query = PerjalananDinas::with(['suratTugas.pegawai', 'sppd', 'laporan'])->latest();

        $user = $request->user();
        if ($user && $user->role === 'user') {
            if ($user->nip) {
                $query->whereHas('suratTugas.pegawai', fn ($q) => $q->where('nip', $user->nip));
            } else {
                $query->whereRaw('1 = 0');
            }
        }

        return response()->json(['data' => $query->get()]);
    }

    public function hitungTarif(Request $request)
    {
        $request->validate(['perjalanan_dinas_id' => 'required|exists:perjalanan_dinas,id']);
        $pd = PerjalananDinas::with('suratTugas.pegawai')->findOrFail($request->perjalanan_dinas_id);
        $st = $pd->suratTugas;

        $hari = Carbon::parse($st->tanggal_berangkat)->diffInDays(Carbon::parse($st->tanggal_kembali)) + 1;
        $hari = max(1, $hari);
        $pegawaiCount = max(1, $st->pegawai->count());

        // Tabel jarak resmi Perwal Kota Pekalongan (hlm. 146-147) dalam km
        $jarakKotaMap = [
            'banjarnegara' => 219, 'batang' => 7, 'blora' => 247, 'boyolali' => 175,
            'brebes' => 78, 'cilacap' => 249, 'demak' => 126, 'jepara' => 170,
            'kajen' => 28, 'karanganyar' => 215, 'kebumen' => 262, 'kendal' => 71,
            'klaten' => 213, 'kudus' => 151, 'magelang' => 175, 'pati' => 175,
            'pemalang' => 35, 'purbalingga' => 159, 'purwodadi' => 168, 'purwokerto' => 179,
            'purworejo' => 225, 'rembang' => 211, 'salatiga' => 143, 'semarang' => 100,
            'slawi' => 78, 'sragen' => 229, 'sukoharjo' => 213, 'surakarta' => 202,
            'solo' => 202, 'tegal' => 65, 'temanggung' => 177, 'ungaran' => 127,
            'wonogiri' => 233, 'wonosobo' => 216,
            // Luar Provinsi Jawa Tengah yang sering dikunjungi
            'jakarta' => 384, 'bandung' => 272, 'cirebon' => 136,
            'yogyakarta' => 181, 'yogjakarta' => 181, 'jogja' => 181,
            'surabaya' => 410, 'malang' => 500,
        ];

        $tujuanLower = strtolower((string) $st->tempat_tujuan);
        $jarakKm = null;
        $kotaCocok = null;
        foreach ($jarakKotaMap as $kota => $km) {
            if (str_contains($tujuanLower, $kota)) {
                $jarakKm = $km;
                $kotaCocok = ucfirst($kota);
                break;
            }
        }

        $luarJateng = ['jakarta', 'bandung', 'cirebon', 'yogyakarta', 'yogjakarta', 'jogja', 'surabaya', 'malang'];
        $isLuarJateng = $kotaCocok && in_array(strtolower($kotaCocok), $luarJateng, true);
        $isKendaraanDinas = str_contains(strtolower((string) $st->alat_angkut), 'dinas');

        $totalUangHarian = 0;
        $totalTransport = 0;
        $totalPenginapan = 0;
        $acuan = 'Perwal SHS Kota Pekalongan';
        $adaEksternal = false;

        foreach ($st->pegawai as $p) {
            $tarif = TarifPerwal::where('golongan', $p->golongan)
                ->where('berlaku_mulai', '<=', $st->tanggal_berangkat)
                ->orderByDesc('berlaku_mulai')
                ->first();

            if ($tarif) {
                $acuan = $tarif->nomor_perwal;
                $uhStandar = (int) $tarif->uang_harian;
                $trStandar = (int) $tarif->biaya_transportasi;
                $pgStandar = (int) $tarif->biaya_penginapan;
            } else {
                // Default sesuai contoh Perwal hlm. 144 (Jateng Rp 370.000, Luar Jateng Rp 530.000)
                $uhStandar = $isLuarJateng ? 530000 : 370000;
                $trStandar = 250000;
                $pgStandar = 600000;
            }

            // Aturan Perwal: Non-ASN / Bukan Pegawai (eksternal) maksimal 75% uang harian ASN
            if (!empty($p->is_eksternal)) {
                $adaEksternal = true;
                $uhStandar = (int) round($uhStandar * 0.75);
            }

            // Aturan Perwal hlm. 144: >2 hari menggunakan 100% untuk 2 hari pertama + 60% untuk hari berikutnya
            if ($hari > 2) {
                $totalUangHarian += ($uhStandar * 2) + (int) round($uhStandar * 0.60 * ($hari - 2));
            } else {
                $totalUangHarian += $uhStandar * $hari;
            }

            // Biaya Transportasi: jika jarak kota diketahui, hitung sesuai rumus Perwal
            if ($jarakKm !== null) {
                if ($isKendaraanDinas) {
                    // Rumus BBM: ((Jarak x 2) x 110%) / 10 km/lt (<=1700cc) x Rp 10.000 (estimasi Pertalite)
                    $liter = (($jarakKm * 2) * 1.10) / 10;
                    $totalTransport += (int) round($liter * 10000);
                } else {
                    // Rumus Transportasi Umum (hlm. 147): 2 x Jarak Kota x Rp 2.350
                    $totalTransport += (int) ($jarakKm * 2 * 2350);
                }
            } else {
                $totalTransport += $trStandar;
            }

            $totalPenginapan += $pgStandar * max(0, $hari - 1);
        }

        $infoParts = ["{$hari} hari", "{$pegawaiCount} pegawai"];
        if ($kotaCocok) {
            $infoParts[] = "{$kotaCocok} ({$jarakKm} km)";
        }
        if ($adaEksternal) {
            $infoParts[] = 'Non-ASN 75%';
        }

        return response()->json([
            'uang_harian' => $totalUangHarian,
            'biaya_transportasi' => $totalTransport,
            'biaya_penginapan' => $totalPenginapan,
            'catatan_perwal' => "{$acuan} (" . implode(', ', $infoParts) . ")",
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
