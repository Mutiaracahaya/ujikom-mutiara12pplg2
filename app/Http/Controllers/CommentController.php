<?php

namespace App\Http\Controllers;

use App\Models\Comment;
use App\Models\Galeri;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Schema;

class CommentController extends Controller
{
    /**
     * Store a newly created comment.
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'galeri_id' => 'required|exists:galeris,id',
            'comment' => 'required|string|max:1000',
            'author_name' => 'nullable|string|max:100',
        ]);

        $userId = Auth::id();

        $payload = [
            'galeri_id' => $request->galeri_id,
            'comment'   => $request->comment,
            'user_id'   => $userId, // Set user_id dari sesi, atau NULL jika anonim
        ];
        // Sertakan author_name hanya jika kolom ada (agar tidak error saat migrasi belum dijalankan)
        if (Schema::hasColumn('comments', 'author_name')) {
            $payload['author_name'] = $request->input('author_name');
        }

        // Pastikan kolom status selalu terisi untuk menghindari error MySQL
        if (Schema::hasColumn('comments', 'status')) {
            $payload['status'] = 'approved';
        }

        $comment = Comment::create($payload);

        // Load relasi user untuk mendapatkan nama
        $comment->load('user:id,name');

        return response()->json([
            'message' => 'Komentar berhasil ditambahkan!',
            'comment' => $comment,
            'author_name' => $comment->author_name ?: ($comment->user->name ?? 'Anonim'), // Tentukan nama penulis untuk respons
        ], 201);
    }

    /**
     * Display all comments for a gallery.
     *
     * @param int $galeriId
     * @return JsonResponse
     */
    public function index($galeriId): JsonResponse
    {
        $comments = Comment::where('galeri_id', $galeriId)
            ->with('user:id,name')
            ->latest()
            ->get();

        // Tambahkan 'author_name' ke setiap komentar untuk memudahkan frontend
        $comments = $comments->map(function ($comment) {
            $comment->author_name = $comment->author_name ?: ($comment->user->name ?? 'Anonim');
            unset($comment->user); // Bersihkan objek user dari response
            return $comment;
        });

        return response()->json($comments);
    }

    /**
     * Update the specified comment.
     *
     * @param Request $request
     * @param Comment $comment
     * @return JsonResponse
     */
    public function update(Request $request, Comment $comment): JsonResponse
    {
        // Rute ini diasumsikan membutuhkan login, jadi otorisasi diperlukan.
        $this->authorize('update', $comment);

        $request->validate([
            'comment' => 'required|string|max:255',
        ]);

        $comment->update($request->only('comment'));

        return response()->json([
            'message' => 'Komentar berhasil diperbarui!',
            'comment' => $comment,
        ]);
    }

    /**
     * Remove the specified comment.
     *
     * @param Comment $comment
     * @return JsonResponse
     */
    public function destroy(Comment $comment): JsonResponse
    {
        $comment->delete();

        return response()->json([
            'message' => 'Komentar berhasil dihapus!',
        ]);
    }
}
