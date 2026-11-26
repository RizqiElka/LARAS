<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PerjalananDinas extends Model
{
    protected $table = 'perjalanan_dinas';

    protected $fillable = [
        'surat_tugas_id',
        'status',
        'catatan_revisi',
        'verified_by',
        'verified_at',
    ];

    public function suratTugas()
    {
        return $this->belongsTo(SuratTugas::class, 'surat_tugas_id');
    }

    public function sppd()
    {
        return $this->hasOne(Sppd::class, 'perjalanan_dinas_id');
    }

    public function laporan()
    {
        return $this->hasOne(Laporan::class, 'perjalanan_dinas_id');
    }
}
