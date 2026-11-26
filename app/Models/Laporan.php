<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Laporan extends Model
{
    protected $fillable = [
        'perjalanan_dinas_id',
        'dasar_pelaksanaan',
        'tujuan',
        'waktu_pelaksanaan',
        'tempat',
        'hasil',
        'status',
    ];

    public function perjalananDinas()
    {
        return $this->belongsTo(PerjalananDinas::class, 'perjalanan_dinas_id');
    }

    public function fotos()
    {
        return $this->hasMany(LaporanFoto::class, 'laporan_id');
    }
}
