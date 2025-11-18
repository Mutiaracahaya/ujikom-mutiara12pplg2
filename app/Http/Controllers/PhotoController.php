<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class PhotoController extends Controller
{
    /**
     * Upload photo
     */
    public function store(Request $request)
    {
        // Validasi file - Nama input diubah dari 'photo' menjadi 'image'
        $validator = Validator::make($request->all(), [
            'image' => 'required|image|mimes:jpeg,png,jpg|max:2048', // hanya gambar max 2MB
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        // Simpan foto ke folder public/uploads/photos - Menggunakan 'image'
        $path = $request->file('image')->store('uploads/photos', 'public');

        return response()->json([
            'message' => 'Foto berhasil diupload',
            'path' => asset('storage/' . $path), // URL lengkap untuk akses foto
        ], 201);
    }
}
