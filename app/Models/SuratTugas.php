<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SuratTugas extends Model
{
    protected $table = 'surat_tugas';

    protected $fillable = [
        'nomor_surat',
        'dasar_penugasan',
        'dasar_surat_2',
        'dasar_surat_3',
        'dasar_surat_list',
        'maksud_tujuan',
        'tempat_tujuan',
        'tanggal_berangkat',
        'tanggal_kembali',
        'tanggal_spt',
        'alat_angkut',
        'created_by',
    ];

    protected $casts = [
        'dasar_surat_list' => 'array',
    ];

    public function pegawai()
    {
        return $this->belongsToMany(PegawaiCache::class, 'surat_tugas_pegawai', 'surat_tugas_id', 'pegawai_id');
    }

    public function perjalananDinas()
    {
        return $this->hasOne(PerjalananDinas::class, 'surat_tugas_id');
    }
}
