<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\GaleriController;
use App\Http\Controllers\AdminAuthController;
use App\Http\Controllers\LikeController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserStatusController;
use App\Http\Controllers\VideoController;
use App\Http\Controllers\AdminProfileController;
use App\Models\Galeri;
use App\Models\Like;
use App\Models\Comment;
use App\Models\Video;
use Illuminate\Support\Facades\DB;


// ========================
// Rute Publik (tidak perlu login)
// ========================

// Galeri publik
Route::get('/galeri', [GaleriController::class, 'indexPublik']);
// Video publik
Route::get('/videos', [VideoController::class, 'index']);

// Rute untuk like dan komentar
// Rute ini sekarang berada di luar middleware otentikasi
Route::post('/galeri/like', [LikeController::class, 'toggleLike']);
Route::get('/galeri/like', [LikeController::class, 'index']);
Route::get('/galeri/like/count', [LikeController::class, 'count']); // ambil total like
Route::get('/galeri/{galeriId}/comment', [CommentController::class, 'index']);
Route::post('/galeri/comment', [CommentController::class, 'store']);

// Profile publik (GET saja)
Route::get('/admin/profile', [AdminProfileController::class, 'show']);

// ========================
// Rute untuk Autentikasi Admin (publik)
// ========================

Route::post('/admin/login', [AdminAuthController::class, 'login'])->name('admin.login');
Route::post('/admin/logout', [AdminAuthController::class, 'logout'])->name('admin.logout');
Route::get('/statistik', function () {
    return response()->json([
        'total_foto' => Galeri::count(),
        'total_like' => Like::count(),
        'total_komentar' => Comment::count(),
        'upload_per_bulan' => Galeri::select(
            DB::raw('MONTH(created_at) as bulan'),
            DB::raw('COUNT(*) as total')
        )->groupBy('bulan')->get(),
    ]);
});

// ========================
// Rute yang membutuhkan autentikasi (hanya admin)
// ========================

Route::middleware('auth:sanctum')->group(function () {
    // Grup rute khusus admin
    Route::prefix('admin')->group(function () {
        // CRUD Galeri khusus admin
        Route::get('/galeri', [GaleriController::class, 'index'])->name('admin.galeri.index');
        Route::post('/galeri', [GaleriController::class, 'store'])->name('admin.galeri.store');
        Route::match(['put', 'patch'], '/galeri/{id}', [GaleriController::class, 'update'])->name('admin.galeri.update');
        Route::delete('/galeri/{id}', [GaleriController::class, 'destroy'])->name('admin.galeri.destroy');
        Route::get('/galeri/{id}', [GaleriController::class, 'show'])->name('admin.galeri.show');
        Route::get('/videos', [VideoController::class, 'index']);
        Route::post('/videos', [VideoController::class, 'store']);
        Route::delete('/videos/{id}', [VideoController::class, 'destroy']);
        // Hapus komentar oleh admin
        Route::delete('/comment/{comment}', [CommentController::class, 'destroy'])->name('admin.comment.destroy');
        // Admin Profile (POST update, but GET sudah publik di atas)
        Route::post('/profile', [AdminProfileController::class, 'update']);
    });
});
