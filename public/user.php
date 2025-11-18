<?php
// user.php (Ini adalah endpoint API yang mengembalikan HTML)
if (session_status() == PHP_SESSION_NONE) {
    session_start();
}

// Tidak perlu header JSON, karena kita mengembalikan HTML/string

// Konten HTML yang akan dikirim kembali ke user.html
$html_output = '';

$html_output .= '<div id="commentModalContent">'; // Wrapper untuk konten

if (isset($_SESSION['username'])) {
    // Pengguna sudah login, tampilkan form
    $html_output .= '<p>Anda berkomentar sebagai: <b>' . htmlspecialchars($_SESSION['username']) . '</b></p>';
    $html_output .= '<div class="comment-box">';
    $html_output .= '<input type="hidden" id="galeri-id-input" value="[GANTI_DENGAN_ID_GALERI]">'; // Wajib ganti ID dinamis
    $html_output .= '<textarea id="comment-input" placeholder="Tulis komentar..."></textarea>';
    $html_output .= '<button id="submit-comment-btn" class="auth-btn">Kirim</button>';
    $html_output .= '</div>';
} else {
    // Pengguna belum login, tampilkan pesan
    $html_output .= '<div class="comment-box">';
    $html_output .= '<p>Silakan <a href="/login">Login</a> untuk dapat menulis komentar.</p>';
    $html_output .= '</div>';
}

$html_output .= '</div>';

echo $html_output;
?>
