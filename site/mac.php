<?php require __DIR__ . '/sistem/ortak.php'; oturum(true); header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store');
function ver(array $v, int $k = 200): never { http_response_code($k); echo json_encode($v, JSON_UNESCAPED_UNICODE); exit; }
$u = ben(); if (!$u) ver(['hata' => 'Giriş gerekli.'], 401);
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !hash_equals($_SESSION['bel'] ?? '', (string)($_POST['bel'] ?? ''))) ver(['hata' => 'Sayfayı yenile.'], 400);
vt()->exec("CREATE TABLE IF NOT EXISTS mac(id INTEGER PRIMARY KEY, kuran INTEGER NOT NULL, rakip INTEGER NOT NULL, durum TEXT NOT NULL, sure INTEGER NOT NULL, teklif TEXT, yanit TEXT, zaman INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS sonuc(id INTEGER PRIMARY KEY, a TEXT NOT NULL, b TEXT NOT NULL, ga INTEGER NOT NULL, gb INTEGER NOT NULL, zaman INTEGER NOT NULL)");
$ben = (int)$u['id']; $id = (int)($_POST['id'] ?? 0); $is = (string)($_POST['is'] ?? ''); $tz = time();
$al = function (string $alan) use ($id, $ben) { $m = sor("SELECT * FROM mac WHERE id=? AND $alan=?", [$id, $ben])->fetch(); if (!$m) ver(['hata' => 'Davet artık geçerli değil.'], 404); return $m; };
$sdp = function (string $k): string { $s = (string)($_POST[$k] ?? ''); $j = json_decode($s, true); if (strlen($s) > 20000 || !is_array($j) || !isset($j['sdp'], $j['type'])) ver(['hata' => 'Bağlantı bilgisi okunamadı.'], 422); return $s; };
switch ($is) {
    case 'liste': sor('UPDATE uye SET son_nabiz=MAX(COALESCE(son_nabiz,0),?) WHERE id=?', [$tz - 60, $ben]); $l = []; foreach (sor('SELECT id,ad,son_nabiz FROM uye WHERE aktif=1 AND degistir=0 AND id<>? ORDER BY ad LIMIT 100', [$ben]) as $k) $l[] = ['id' => (int)$k['id'], 'ad' => $k['ad'], 'acik' => $k['son_nabiz'] > $tz - 130]; usort($l, fn($a, $b) => $b['acik'] <=> $a['acik']); ver(['uye' => $l, 'son' => sor('SELECT a,b,ga,gb,zaman FROM sonuc ORDER BY id DESC LIMIT 5')->fetchAll()]);
    case 'davet': $r = (int)($_POST['rakip'] ?? 0); if ($r === $ben || !sor('SELECT 1 FROM uye WHERE id=? AND aktif=1', [$r])->fetchColumn()) ver(['hata' => 'Oyuncu bulunamadı.'], 404); $t = $sdp('teklif'); $s = max(60, min(600, (int)($_POST['sure'] ?? 180))); sor('DELETE FROM mac WHERE kuran=? OR zaman<?', [$ben, $tz - 3600]); sor("INSERT INTO mac(kuran,rakip,durum,sure,teklif,zaman) VALUES(?,?,'bekliyor',?,?,?)", [$ben, $r, $s, $t, $tz]); ver(['id' => (int)vt()->lastInsertId()]);
    case 'bak': sor('UPDATE uye SET son_nabiz=? WHERE id=? AND COALESCE(son_nabiz,0)<?', [$tz, $ben, $tz - 40]); $m = sor("SELECT m.id,m.sure,u.ad FROM mac m JOIN uye u ON u.id=m.kuran WHERE m.rakip=? AND m.durum='bekliyor' AND m.zaman>? ORDER BY m.id DESC LIMIT 1", [$ben, $tz - 90])->fetch(); ver(['davet' => $m ? ['id' => (int)$m['id'], 'sure' => (int)$m['sure'], 'ad' => $m['ad']] : null]);
    case 'kabul': $m = $al('rakip'); if ($m['durum'] !== 'bekliyor' || $m['zaman'] < $tz - 100) ver(['hata' => 'Davetin süresi geçti.'], 410); sor("UPDATE mac SET durum='kabul' WHERE id=?", [$id]); ver(['teklif' => $m['teklif']]);
    case 'yanit': $al('rakip'); sor("UPDATE mac SET yanit=?, durum='hazir' WHERE id=?", [$sdp('yanit'), $id]); ver(['tamam' => 1]);
    case 'red': $al('rakip'); sor("UPDATE mac SET durum='red' WHERE id=?", [$id]); ver(['tamam' => 1]);
    case 'durum': $m = $al('kuran'); ver(['durum' => $m['durum'], 'yanit' => $m['yanit']]);
    case 'iptal': sor('DELETE FROM mac WHERE id=? AND kuran=?', [$id, $ben]); ver(['tamam' => 1]);
    case 'sonuc': $m = $al('kuran'); if ($m['durum'] !== 'hazir') ver(['hata' => 'Kayıt yapılamadı.'], 409); $ad = fn(int $i) => (string)sor('SELECT ad FROM uye WHERE id=?', [$i])->fetchColumn(); sor('INSERT INTO sonuc(a,b,ga,gb,zaman) VALUES(?,?,?,?,?)', [$ad((int)$m['kuran']), $ad((int)$m['rakip']), max(0, min(99, (int)$_POST['ga'])), max(0, min(99, (int)$_POST['gb'])), $tz]); sor("UPDATE mac SET durum='bitti' WHERE id=?", [$id]); ver(['tamam' => 1]);
} ver(['hata' => 'Bilinmeyen istek.'], 400);
