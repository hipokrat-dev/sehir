<?php require __DIR__ . '/sistem/ortak.php'; require __DIR__ . '/sistem/kayit.php'; $u = gerek(); kayitTablo(); $h = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') { belKontrol(); if (kayitDon((int)$u['id'], (int)($_POST['id'] ?? 0))) git('./'); $h = 'Bu kayıt bulunamadı.'; }
$l = sor('SELECT id,v,zaman FROM kayit_gecmis WHERE uye=? ORDER BY zaman DESC, id DESC', [$u['id']])->fetchAll(); $s = sor('SELECT v,zaman FROM kayit WHERE uye=?', [$u['id']])->fetch();
$ic = '<h1>Önceki kayıtlar</h1><p>Oyun, kaydını yaklaşık 10 dakikada bir ayrıca saklar. Eski bir kayda dönersen şimdiki kaydın da bu listeye eklenir.</p>' . ($h ? '<div class="ht" role="alert">' . e($h) . '</div>' : '');
if ($s && $s['v'] !== '') $ic .= '<p><b>Şimdiki kayıt</b>, ' . tarih((int)$s['zaman']) . '<br>' . e(kayitOzet($s['v'])) . '</p>';
if (!$l) $ic .= '<p>Henüz saklanmış eski kayıt yok. Oynadıkça burada birikir.</p>';
foreach ($l as $k) $ic .= '<form method="post" class="gk">' . belAlan() . '<input type="hidden" name="id" value="' . (int)$k['id'] . '"><span><b>' . tarih((int)$k['zaman']) . '</b><br>' . e(kayitOzet($k['v'])) . '</span><button class="iki kc">Bu kayda dön</button></form>';
sayfa('Önceki kayıtlar', $ic . '<p><a class="dg" href="./">Oyuna dön</a></p>');
