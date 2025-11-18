<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('likes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('galeri_id')->constrained('galeris')->onDelete('cascade');
            $table->timestamps(); // created_at otomatis tercatat

            // Kalau mau, bisa pakai kombinasi unique untuk galeri_id + created_at (opsional)
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('likes');
    }
};
