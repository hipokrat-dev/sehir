<?php require __DIR__ . '/sistem/ortak.php'; oturum(true); $u = ben(); if (!$u) { http_response_code(401); exit; }
// Oyuncunun kaydi: para, isler, enerji, beden. Yalniz kendi hesabina yazar, 16 KB siniri var
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !hash_equals($_SESSION['bel'] ?? '', (string)($_POST['bel'] ?? ''))) { http_response_code(400); exit; }
$v = (string)($_POST['v'] ?? ''); if (strlen($v) > 16384 || !is_array(json_decode($v, true))) { http_response_code(413); exit; }
sor('INSERT INTO kayit(uye,v,zaman) VALUES(?,?,?) ON CONFLICT(uye) DO UPDATE SET v=excluded.v, zaman=excluded.zaman', [$u['id'], $v, time()]); http_response_code(204);
