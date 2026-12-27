<?php require __DIR__ . '/sistem/ortak.php';
if (!(int)sor('SELECT COUNT(*) FROM uye')->fetchColumn()) { oturum(); sayfa('Kurulum bekleniyor', '<h1>Özlüce</h1><p>Site hazır. İlk yönetici hesabı henüz açılmadı. Yönetici, kendisine verilen kurulum bağlantısını açmalı.</p>'); exit; }
if (isset($_GET['oda'])) { oturum(); if (!ben()) git('m.php?k=' . urlencode((string)$_GET['oda'])); }
$u = gerek();
if (ayar('kapali') === '1' && !$u['yonetici']) { sayfa('Oyun kapalı', '<h1>Oyun şu an kapalı</h1><p>' . nl2br(e(ayar('duyuru', 'Kısa bir bakım var. Daha sonra yeniden dene.'))) . '</p><p><a class="dg iki" href="cikis.php">Çıkış</a></p>'); exit; }
$h = file_get_contents(__DIR__ . '/oyun/index.html');
$ky = sor('SELECT v FROM kayit WHERE uye=?', [$u['id']])->fetchColumn();
$v = json_encode(['kimlik' => (int)$u['id'], 'kayit' => $ky ? json_decode((string)$ky, true) : null, 'ad' => $u['ad'], 'yonetici' => (bool)$u['yonetici'], 'bel' => belirtec(), 'duyuru' => ayar('duyuru')], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);
header('Content-Type: text/html; charset=utf-8'); header('Cache-Control: no-store');
echo str_replace('</body>', '<script>window.__uye=' . $v . '</script><script src="uye.js?4" defer></script></body>', $h);
