<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Like extends Model
{
    use HasFactory;

    // Hanya galeri_id yang bisa diisi massal
    protected $fillable = ['galeri_id', 'ip_address'];

    // Relasi ke Galeri
    public function galeri(): BelongsTo
    {
        return $this->belongsTo(Galeri::class);
    }
}
