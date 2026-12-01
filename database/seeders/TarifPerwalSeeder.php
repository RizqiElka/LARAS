<?php

namespace Database\Seeders;

use App\Models\TarifPerwal;
use Illuminate\Database\Seeder;

class TarifPerwalSeeder extends Seeder
{
    public function run(): void
    {
        $nomorPerwal = 'Perwal SHS Kota Pekalongan';
        $berlakuMulai = '2026-01-01';

        $rows = [
            // Dalam Provinsi Jawa Tengah (Uang Harian Rp 370.000 sesuai hlm. 144)
            [
                'nomor_perwal' => $nomorPerwal,
                'golongan' => 'Golongan IV',
                'tujuan_zona' => 'Dalam Provinsi (Jawa Tengah)',
                'uang_harian' => 370000,
                'biaya_transportasi' => 470000, // Semarang 100km x 2 x 2.350
                'biaya_penginapan' => 850000,
                'berlaku_mulai' => $berlakuMulai,
            ],
            [
                'nomor_perwal' => $nomorPerwal,
                'golongan' => 'Golongan III',
                'tujuan_zona' => 'Dalam Provinsi (Jawa Tengah)',
                'uang_harian' => 370000,
                'biaya_transportasi' => 470000,
                'biaya_penginapan' => 650000,
                'berlaku_mulai' => $berlakuMulai,
            ],
            [
                'nomor_perwal' => $nomorPerwal,
                'golongan' => 'Golongan II',
                'tujuan_zona' => 'Dalam Provinsi (Jawa Tengah)',
                'uang_harian' => 370000,
                'biaya_transportasi' => 470000,
                'biaya_penginapan' => 500000,
                'berlaku_mulai' => $berlakuMulai,
            ],
            [
                'nomor_perwal' => $nomorPerwal,
                'golongan' => 'Golongan I',
                'tujuan_zona' => 'Dalam Provinsi (Jawa Tengah)',
                'uang_harian' => 370000,
                'biaya_transportasi' => 470000,
                'biaya_penginapan' => 400000,
                'berlaku_mulai' => $berlakuMulai,
            ],
            [
                'nomor_perwal' => $nomorPerwal,
                'golongan' => 'Non ASN / Eksternal (75%)',
                'tujuan_zona' => 'Dalam Provinsi (Jawa Tengah)',
                'uang_harian' => 277500, // 75% x 370.000
                'biaya_transportasi' => 470000,
                'biaya_penginapan' => 500000,
                'berlaku_mulai' => $berlakuMulai,
            ],

            // Luar Provinsi Jawa Tengah (Uang Harian Rp 530.000 sesuai contoh Jakarta hlm. 144)
            [
                'nomor_perwal' => $nomorPerwal,
                'golongan' => 'Golongan IV',
                'tujuan_zona' => 'Luar Provinsi (Jakarta / Luar Jateng)',
                'uang_harian' => 530000,
                'biaya_transportasi' => 1804800, // Jakarta 384km x 2 x 2.350
                'biaya_penginapan' => 1200000,
                'berlaku_mulai' => $berlakuMulai,
            ],
            [
                'nomor_perwal' => $nomorPerwal,
                'golongan' => 'Golongan III',
                'tujuan_zona' => 'Luar Provinsi (Jakarta / Luar Jateng)',
                'uang_harian' => 530000,
                'biaya_transportasi' => 1804800,
                'biaya_penginapan' => 950000,
                'berlaku_mulai' => $berlakuMulai,
            ],
            [
                'nomor_perwal' => $nomorPerwal,
                'golongan' => 'Golongan II',
                'tujuan_zona' => 'Luar Provinsi (Jakarta / Luar Jateng)',
                'uang_harian' => 530000,
                'biaya_transportasi' => 1804800,
                'biaya_penginapan' => 750000,
                'berlaku_mulai' => $berlakuMulai,
            ],
            [
                'nomor_perwal' => $nomorPerwal,
                'golongan' => 'Golongan I',
                'tujuan_zona' => 'Luar Provinsi (Jakarta / Luar Jateng)',
                'uang_harian' => 530000,
                'biaya_transportasi' => 1804800,
                'biaya_penginapan' => 600000,
                'berlaku_mulai' => $berlakuMulai,
            ],
            [
                'nomor_perwal' => $nomorPerwal,
                'golongan' => 'Non ASN / Eksternal (75%)',
                'tujuan_zona' => 'Luar Provinsi (Jakarta / Luar Jateng)',
                'uang_harian' => 397500, // 75% x 530.000
                'biaya_transportasi' => 1804800,
                'biaya_penginapan' => 750000,
                'berlaku_mulai' => $berlakuMulai,
            ],
        ];

        TarifPerwal::truncate();

        foreach ($rows as $row) {
            TarifPerwal::create($row);
        }
    }
}
