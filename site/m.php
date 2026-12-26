<?php require __DIR__ . '/sistem/ortak.php'; require __DIR__ . '/sistem/oda.php'; oturum(); odaTablo(); $u = ben(); $h = ''; $kod = kodTemiz((string)($_POST['kod'] ?? $_GET['k'] ?? '')); $ad = trim((string)($_POST['ad'] ?? ''));
if (ayar('kapali') === '1') { sayfa('Oyun kapalı', '<h1>Oyun şu an kapalı</h1><p>Maçı kuran arkadaşına haber ver, daha sonra yeniden deneyin.</p>'); exit; }
if ($_SERVER['REQUEST_METHOD'] === 'POST') { belKontrol(); $o = null;
    if (kodDolu()) $h = 'Çok fazla hatalı kod denendi. 15 dakika sonra yeniden dene.';
    elseif (!($o = odaBul($kod))) { kodDenendi(false); $h = 'Bu kodla açık bir maç yok. Kodu kontrol et ya da arkadaşından yenisini iste.'; }
    elseif ($u) git('./?oda=' . $kod);
    elseif (!($a = misafirAdi($ad))) $h = 'Adın 2-16 karakter olsun; harf ve rakam kullan.';
    elseif (!($k = odaKisi((int)$o['id'], $a, null))) $h = 'Maç dolu. En çok altı kişi oynayabilir.';
    else { kodDenendi(true); session_regenerate_id(true); $_SESSION = ['misafir' => $k]; git('m.php'); } }
elseif ($u && $kod !== '' && odaBul($kod)) git('./?oda=' . $kod);
elseif (($m = misafir()) && ($kod === '' || $kod === $m['kod'])) { $s = file_get_contents(__DIR__ . '/oyun/index.html'); $v = json_encode(['ad' => $m['ad'], 'misafir' => (int)$m['id'], 'kod' => $m['kod'], 'bel' => belirtec()], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT); header('Content-Type: text/html; charset=utf-8'); header('Cache-Control: no-store'); echo str_replace('</body>', '<script>window.__uye=' . $v . '</script><script src="uye.js?4" defer></script></body>', $s); exit; }
elseif ($kod !== '' && !odaBul($kod)) $h = 'Bu maç kapanmış. Arkadaşından yeni kod iste.';
sayfa('Maça katıl', '<h1>Halı saha maçına katıl</h1><p>Hesap gerekmez. Adını ve arkadaşının verdiği maç kodunu yaz.</p>' . ($h ? '<div class="ht" role="alert">' . e($h) . '</div>' : '') . '<form method="post" action="m.php" class="kt">' . belAlan() . ($u ? '' : '<label>Adın<input type="text" name="ad" value="' . e($ad) . '" maxlength="16" autocomplete="nickname" required autofocus></label>') . '<label>Maç kodu<input type="text" name="kod" value="' . e($kod) . '" maxlength="7" autocapitalize="characters" autocomplete="off" spellcheck="false" required style="letter-spacing:.2em;text-transform:uppercase"></label><button>Maça gir</button></form>');
