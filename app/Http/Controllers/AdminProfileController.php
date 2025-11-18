<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\SchoolProfile;

class AdminProfileController extends Controller
{
    public function show()
    {
        $profile = SchoolProfile::first();
        if (!$profile) {
            $profile = SchoolProfile::create([
                'school_name' => 'Kinderfield-Highfield School Bogor',
                'bio' => null,
                'photo' => null,
            ]);
        }

        return response()->json($profile);
    }

    public function update(Request $request)
    {
        // Validasi ringan agar file benar dan teks aman
        $request->validate([
            'school_name' => 'nullable|string|max:255',
            'bio' => 'nullable|string',
            'photo' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:5120',
        ]);

        $profile = SchoolProfile::first();
        if (!$profile) {
            // Pastikan field yang tidak nullable memiliki nilai default
            $profile = new SchoolProfile();
            $profile->school_name = 'Kinderfield-Highfield School Bogor';
            $profile->bio = null;
            $profile->photo = null;
        }

        if ($request->filled('school_name')) {
            $profile->school_name = $request->school_name;
        }
        if ($request->filled('bio')) {
            $profile->bio = $request->bio;
        }

        if ($request->hasFile('photo')) {
            try {
                $path = $request->file('photo')->store('profile_photos', 'public');
                $profile->photo = $path;
            } catch (\Throwable $e) {
                return response()->json(['message' => 'Gagal menyimpan foto', 'error' => $e->getMessage()], 500);
            }
        }

        $profile->save();

        return response()->json([
            'message' => 'updated',
            'school_name' => $profile->school_name,
            'bio' => $profile->bio,
            'photo' => $profile->photo,
            'photo_url' => $profile->photo ? asset('storage/'.$profile->photo) : null,
        ]);
    }
}
