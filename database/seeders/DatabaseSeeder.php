<?php

namespace Database\Seeders;

use App\Models\PegawaiCache;
use App\Models\TarifPerwal;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            ['name' => 'Kepala Subbag', 'email' => 'superadmin@laras.local', 'nip' => '198001012005011001', 'role' => 'super_admin'],
            ['name' => 'Operator Admin', 'email' => 'admin@laras.local', 'nip' => '198502022010011002', 'role' => 'admin'],
            ['name' => 'Budi Santoso', 'email' => 'budi@laras.local', 'nip' => '199003032015011003', 'role' => 'user'],
            ['name' => 'Sekretaris Dinas', 'email' => 'sekretaris@laras.local', 'nip' => '197804042003122001', 'role' => 'sekretaris'],
        ];

        foreach ($users as $u) {
            User::updateOrCreate(['email' => $u['email']], [
                'name' => $u['name'],
                'nip' => $u['nip'],
                'role' => $u['role'],
                'password' => Hash::make('password'),
            ]);
        }

        $pegawais = [
            ['nip' => '198001012005011001', 'nama' => 'Dr. Ahmad Fauzi, M.Si', 'jabatan' => 'Kepala Bidang Perencanaan', 'golongan' => 'Golongan IV', 'unit_kerja' => 'Bidang Perencanaan'],
            ['nip' => '198502022010011002', 'nama' => 'Siti Aminah, S.E., M.M', 'jabatan' => 'Analis Kebijakan Ahli Muda', 'golongan' => 'Golongan III', 'unit_kerja' => 'Sekretariat'],
            ['nip' => '199003032015011003', 'nama' => 'Budi Santoso, S.Kom', 'jabatan' => 'Pranata Komputer', 'golongan' => 'Golongan III', 'unit_kerja' => 'Bidang Data & Informasi'],
            ['nip' => '199205052018012004', 'nama' => 'Rina Kartika, S.Sos', 'jabatan' => 'Analis Perencanaan', 'golongan' => 'Golongan III', 'unit_kerja' => 'Bidang Ekonomi'],
            ['nip' => '199506062020121005', 'nama' => 'Dimas Prasetyo, A.Md', 'jabatan' => 'Pengadministrasi Umum', 'golongan' => 'Golongan II', 'unit_kerja' => 'Sekretariat'],
        ];

        foreach ($pegawais as $p) {
            PegawaiCache::updateOrCreate(['nip' => $p['nip']], $p);
        }

        $tarifs = [
            ['nomor_perwal' => 'Perwal No. 12 Tahun 2026', 'golongan' => 'Golongan IV', 'tujuan_zona' => 'Dalam Provinsi', 'uang_harian' => 450000, 'biaya_transportasi' => 300000, 'biaya_penginapan' => 850000, 'berlaku_mulai' => '2026-01-01'],
            ['nomor_perwal' => 'Perwal No. 12 Tahun 2026', 'golongan' => 'Golongan III', 'tujuan_zona' => 'Dalam Provinsi', 'uang_harian' => 350000, 'biaya_transportasi' => 250000, 'biaya_penginapan' => 650000, 'berlaku_mulai' => '2026-01-01'],
            ['nomor_perwal' => 'Perwal No. 12 Tahun 2026', 'golongan' => 'Golongan II', 'tujuan_zona' => 'Dalam Provinsi', 'uang_harian' => 300000, 'biaya_transportasi' => 200000, 'biaya_penginapan' => 500000, 'berlaku_mulai' => '2026-01-01'],
            ['nomor_perwal' => 'Perwal No. 12 Tahun 2026', 'golongan' => 'Golongan IV', 'tujuan_zona' => 'Luar Provinsi', 'uang_harian' => 550000, 'biaya_transportasi' => 1200000, 'biaya_penginapan' => 1200000, 'berlaku_mulai' => '2026-01-01'],
            ['nomor_perwal' => 'Perwal No. 12 Tahun 2026', 'golongan' => 'Golongan III', 'tujuan_zona' => 'Luar Provinsi', 'uang_harian' => 450000, 'biaya_transportasi' => 1000000, 'biaya_penginapan' => 950000, 'berlaku_mulai' => '2026-01-01'],
        ];

        foreach ($tarifs as $t) {
            TarifPerwal::updateOrCreate(
                ['nomor_perwal' => $t['nomor_perwal'], 'golongan' => $t['golongan'], 'tujuan_zona' => $t['tujuan_zona']],
                $t
            );
        }
    }
}
