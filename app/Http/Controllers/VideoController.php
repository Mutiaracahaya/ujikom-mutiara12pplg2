<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Video;
use Illuminate\Support\Facades\Storage;

class VideoController extends Controller
{
    /**
     * Tampilkan semua video
     */
    public function index()
    {
        $videos = Video::latest()->get();

        return response()->json($videos);
    }

    /**
     * Upload video baru
     */
    public function store(Request $request)
    {
        // Normalisasi nama field file agar lebih toleran (menerima 'file' sebagai alias 'video')
        if (!$request->hasFile('video') && $request->hasFile('file')) {
            $request->files->set('video', $request->file('file'));
        }

        $request->validate([
            'video' => 'required|mimes:mp4,mov,avi,webm|max:204800', // 200MB max
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
        ]);

        if ($request->hasFile('video')) {
            $file = $request->file('video');
            $filename = 'videos/' . time() . '_' . $file->getClientOriginalName();
            $file->storeAs('public', $filename);

            $video = Video::create([
                'title' => $request->title,
                'description' => $request->description,
                'filename' => $filename,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Video berhasil diupload!',
                'video' => $video
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'Gagal upload video.'
        ], 400);
    }

    /**
     * Hapus video
     */
    public function destroy($id)
    {
        $video = Video::findOrFail($id);

        if (Storage::disk('public')->exists($video->filename)) {
            Storage::disk('public')->delete($video->filename);
        }

        $video->delete();

        return response()->json([
            'success' => true,
            'message' => 'Video berhasil dihapus.'
        ]);
    }
}
