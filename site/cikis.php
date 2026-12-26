<?php require __DIR__ . '/sistem/ortak.php'; oturum(); $_SESSION = []; session_destroy(); setcookie('ozluce', '', ['expires' => 1, 'path' => '/']); git('giris.php');
