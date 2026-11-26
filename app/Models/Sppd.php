<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Sppd extends Model
{
    protected $fillable = [
        'perjalanan_dinas_id',
        'nomor_sppd',
        'uang_harian',
        'biaya_transportasi',
        'biaya_penginapan',
        'biaya_lainnya',
        'total_biaya',
        'catatan_perwal',
        'is_final',
    ];

    protected $casts = [
        'is_final' => 'boolean',
    ];

    public function perjalananDinas()
    {
        return $this->belongsTo(PerjalananDinas::class, 'perjalanan_dinas_id');
    }
}
