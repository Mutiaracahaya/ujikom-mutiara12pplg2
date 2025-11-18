<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Galeri extends Model
{
    // Nama tabel (opsional, kalau sama dengan plural dari nama model tidak perlu)
    protected $table = 'galeris';

    // Kolom yang bisa diisi (disesuaikan dengan struktur tabel kamu di migration)
    protected $fillable = [
        'judul',
        'deskripsi',
        'gambar',
    ];

    // Kalau tabel pakai created_at & updated_at, biarkan default true
    public $timestamps = true;

    /**
     * Get the likes for the gallery.
     */
    public function likes(): HasMany
    {
        return $this->hasMany(Like::class);
    }
}
