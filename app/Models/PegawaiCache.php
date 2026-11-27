<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PegawaiCache extends Model
{
    protected $fillable = ['nip', 'nama', 'email', 'jabatan', 'golongan', 'unit_kerja'];
}
