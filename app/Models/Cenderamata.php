<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Cenderamata extends Model
{
    use HasFactory;

    protected $fillable = [
        'nama',
        'slug',
        'kategori',
        'asal',
        'tanggal_diterima',
        'deskripsi',
        'foto',
        'created_by',
    ];

    protected $casts = [
        'tanggal_diterima' => 'date',
    ];
}
