<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class UserStatusController extends Controller
{
    /**
     * Mengecek status autentikasi user dan mengembalikan HTML yang sesuai.
     * Ini digunakan untuk memuat form komentar secara dinamis.
     *
     * @return \Illuminate\Http\Response
     */
    public function getCommentFormStatus()
    {
        // Pengecekan status login
        if (Auth::check()) {
            // Jika user sudah login, kembalikan form komentar yang bersih (tanpa input nama)
            return response($this->getLoggedInFormHtml(), 200)
                ->header('Content-Type', 'text/html');
        } else {
            // Jika user belum login, kembalikan pesan dan tautan login
            return response($this->getLoggedOutMessageHtml(), 200)
                ->header('Content-Type', 'text/html');
        }
    }

    /**
     * Mengembalikan HTML form untuk user yang sudah login.
     * Menggunakan input tersembunyi untuk ID galeri.
     */
    private function getLoggedInFormHtml()
    {
        // ID input komentar harus "comment-input" dan tombol harus "submit-comment-btn"
        // agar sesuai dengan script.js
        return <<<HTML
            <div id="comment-message"></div>
            <textarea id="comment-input" rows="3" placeholder="Tulis komentar..."
                class="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-700"></textarea>

            <div class="mt-2 flex justify-end">
                <button id="submit-comment-btn"
                    class="px-4 py-2 bg-red-800 text-white rounded-md hover:bg-red-700 transition duration-150 shadow-md">
                    Kirim Komentar
                </button>
            </div>
        HTML;
    }

    /**
     * Mengembalikan HTML pesan untuk user yang belum login.
     */
    private function getLoggedOutMessageHtml()
    {
        // Tautan harus memanggil fungsi openLoginModal() di script.js
        return <<<HTML
            <p class="text-sm text-center py-4 px-2">
                Silakan
                <a href='#' onclick='openLoginModal()' class='text-red-900 font-semibold underline hover:text-red-700 transition duration-150'>Login</a>
                untuk dapat menulis komentar.
            </p>
        HTML;
    }
}
