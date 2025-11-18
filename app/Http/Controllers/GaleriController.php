<?php

namespace App\Http\Controllers;

use App\Models\Galeri;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class GaleriController extends Controller
{
    /**
     * Tampilkan daftar galeri secara publik (tanpa otorisasi).
     * Rute: GET /api/galeri
     */
    public function indexPublik()
{
    return response()->json(Galeri::latest()->get(), 200);
}


    /**
     * Tampilkan daftar galeri (khusus admin).
     * Rute: GET /api/admin/galeri
     */
    public function index()
{
    return response()->json(Galeri::latest()->get(), 200);
}


    /**
     * Simpan galeri baru.
     * Rute: POST /api/admin/galeri
     */
    public function store(Request $request)
    {
        $request->validate([
            'judul'     => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'gambar'    => 'required|image|mimes:jpeg,png,jpg|max:2048',
        ]);

        // Simpan file gambar ke storage/app/public/galeri
        $path = $request->file('gambar')->store('galeri', 'public');

        $galeri = Galeri::create([
            'judul'     => $request->judul,
            'deskripsi' => $request->deskripsi,
            'gambar'    => $path,
        ]);

        return response()->json([
            'message' => 'Galeri berhasil ditambahkan',
            'data'    => $galeri
        ], 201);
    }

    /**
     * Tampilkan detail galeri.
     * Rute: GET /api/admin/galeri/{id}
     */
    public function show($id)
    {
        $galeri = Galeri::find($id);

        if (!$galeri) {
            return response()->json(['message' => 'Galeri tidak ditemukan'], 404);
        }

        return response()->json($galeri, 200);
    }

    /**
     * Update galeri.
     * Rute: PUT/PATCH /api/admin/galeri/{id}
     */
    public function update(Request $request, $id)
    {
        $galeri = Galeri::find($id);

        if (!$galeri) {
            return response()->json(['message' => 'Galeri tidak ditemukan'], 404);
        }

        $request->validate([
            'judul'     => 'sometimes|required|string|max:255',
            'deskripsi' => 'nullable|string',
            'gambar'    => 'sometimes|image|mimes:jpeg,png,jpg|max:2048',
        ]);

        if ($request->has('judul')) {
            $galeri->judul = $request->judul;
        }
        if ($request->has('deskripsi')) {
            $galeri->deskripsi = $request->deskripsi;
        }

        // Update gambar jika ada upload baru
        if ($request->hasFile('gambar')) {
            // Hapus file lama
            if ($galeri->gambar && Storage::disk('public')->exists($galeri->gambar)) {
                Storage::disk('public')->delete($galeri->gambar);
            }

            $path = $request->file('gambar')->store('galeri', 'public');
            $galeri->gambar = $path;
        }

        $galeri->save();

        return response()->json([
            'message' => 'Galeri berhasil diperbarui',
            'data'    => $galeri
        ], 200);
    }

    /**
     * Hapus galeri.
     * Rute: DELETE /api/admin/galeri/{id}
     */
    public function destroy($id)
    {
        $galeri = Galeri::find($id);

        if (!$galeri) {
            return response()->json(['message' => 'Galeri tidak ditemukan'], 404);
        }

        if ($galeri->gambar && Storage::disk('public')->exists($galeri->gambar)) {
            Storage::disk('public')->delete($galeri->gambar);
        }

        $galeri->delete();

        return response()->json(['message' => 'Galeri berhasil dihapus'], 200);
    }
}
