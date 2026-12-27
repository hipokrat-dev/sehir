<?php require __DIR__ . '/sistem/ortak.php'; require __DIR__ . '/sistem/kayit.php'; oturum(true); $u = ben(); if (!$u) { http_response_code(401); exit; }
// Oyuncunun kaydi. Yalniz kendi hesabina ve yalniz en son acilan oyundan yazilir: 409 = oyun baska yerde acik
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !hash_equals($_SESSION['bel'] ?? '', (string)($_POST['bel'] ?? ''))) { http_response_code(400); exit; }
$v = (string)($_POST['v'] ?? ''); if (strlen($v) > KAYIT_SINIR || !is_array(json_decode($v, true))) { http_response_code(413); exit; }
$s = kayitYaz((int)$u['id'], (string)($_POST['kt'] ?? ''), $v); if ($s === null) { http_response_code(409); exit; }
header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); echo json_encode(['sira' => $s]);
