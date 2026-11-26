<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TarifPerwal extends Model
{
    protected $fillable = [
        'nomor_perwal',
        'golongan',
        'tujuan_zona',
        'uang_harian',
        'biaya_transportasi',
        'biaya_penginapan',
        'berlaku_mulai',
    ];
}
