<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ActivityLog extends Model
{
    protected $fillable = ['user_role', 'action', 'subject_type', 'subject_id', 'description'];
}
