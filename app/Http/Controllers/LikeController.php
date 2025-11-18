<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Like;
use Illuminate\Support\Facades\DB;

class LikeController extends Controller
{
    // GET /api/galeri/like -> daftar galeri_id yang sudah dilike oleh IP saat ini
    public function index(Request $request)
    {
        $ip = $request->ip();
        $likes = Like::where('ip_address', $ip)->pluck('galeri_id');
        return response()->json($likes);
    }

    public function getLikes(Request $request)
    {
        $ip = $request->ip(); // pakai IP untuk identifikasi kalau belum ada login
        $likes = Like::where('ip_address', $ip)->pluck('galeri_id');
        return response()->json($likes);
    }

    public function toggleLike(Request $request)
    {
        $ip = $request->ip();
        $galeriId = $request->galeri_id;

        $like = Like::where('ip_address', $ip)
                    ->where('galeri_id', $galeriId)
                    ->first();

        if ($like) {
            $like->delete();
            return response()->json(['status' => 'unliked']);
        } else {
            Like::create([
                'ip_address' => $ip,
                'galeri_id' => $galeriId
            ]);
            return response()->json(['status' => 'liked']);
        }
    }

    // GET /api/galeri/like/count -> total like per galeri
    public function count()
    {
        $counts = Like::select('galeri_id', DB::raw('COUNT(*) as total'))
            ->groupBy('galeri_id')
            ->get()
            ->map(function ($row) {
                return ['galeri_id' => (int) $row->galeri_id, 'count' => (int) $row->total];
            });

        return response()->json($counts);
    }
}
