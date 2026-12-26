<?php require __DIR__ . '/sistem/ortak.php'; oturum(true); $u = ben(); if (!$u) { http_response_code(401); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !hash_equals($_SESSION['bel'] ?? '', (string)($_POST['bel'] ?? ''))) { http_response_code(400); exit; }
$gec = $u['son_nabiz'] ? time() - (int)$u['son_nabiz'] : 60; sor('UPDATE uye SET son_nabiz=?, oyun_sn=oyun_sn+? WHERE id=?', [time(), max(0, min(70, (int)($_POST['sn'] ?? 0), $gec + 5)), $u['id']]); http_response_code(204);
