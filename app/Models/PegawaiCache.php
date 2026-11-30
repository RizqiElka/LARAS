<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PegawaiCache extends Model
{
    protected $fillable = [
        'nip',
        'nama',
        'instansi',
        'email',
        'jabatan',
        'golongan',
        'unit_kerja',
        'is_eksternal',
    ];

    protected $casts = [
        'is_eksternal' => 'boolean',
    ];
}
