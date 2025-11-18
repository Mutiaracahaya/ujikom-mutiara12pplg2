<?php

namespace App\Http\Middleware;

use Illuminate\Auth\Middleware\Authenticate as Middleware;

class Authenticate extends Middleware
{
    /**
     * Get the path the user should be redirected to when they are not authenticated.
     */
    protected function redirectTo($request): ?string
    {
        if ($request->expectsJson()) {
            // untuk request API, cukup balikin null agar Laravel return JSON 401
            return null;
        }

        // kalau request web, arahkan ke URL login manual
        return '/login'; // ganti sesuai URL halaman login kamu
    }
}
