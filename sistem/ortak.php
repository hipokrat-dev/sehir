<?php
declare(strict_types=1);
const KURULUM_OZET = '79bf7f5106c57697ef4a8518e18ee4acabdb349629e2707b38bc8f9f0e25f05b';
const DENEME = 8, PENCERE = 900;
date_default_timezone_set('Europe/Istanbul');
ini_set('display_errors', '0');
function vt(): PDO {
    static $d = null; if ($d) return $d;
    $k = getenv('OZLUCE_VERI') ?: dirname(__DIR__, 2) . '/ozluce_veri';
    if (!is_dir($k)) mkdir($k, 0700, true);
    $d = new PDO('sqlite:' . $k . '/oyun.sqlite', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
    $d->exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=4000; PRAGMA foreign_keys=ON');
    $d->exec('CREATE TABLE IF NOT EXISTS uye(id INTEGER PRIMARY KEY, ad TEXT NOT NULL UNIQUE, anahtar TEXT NOT NULL UNIQUE, sifre TEXT NOT NULL, yonetici INTEGER NOT NULL DEFAULT 0, aktif INTEGER NOT NULL DEFAULT 1, degistir INTEGER NOT NULL DEFAULT 0, surum INTEGER NOT NULL DEFAULT 1, olustu INTEGER NOT NULL, son_giris INTEGER, son_nabiz INTEGER, oyun_sn INTEGER NOT NULL DEFAULT 0);
        CREATE TABLE IF NOT EXISTS giris(id INTEGER PRIMARY KEY, ad TEXT NOT NULL, ip TEXT NOT NULL, zaman INTEGER NOT NULL, oldu INTEGER NOT NULL);
        CREATE INDEX IF NOT EXISTS giris_z ON giris(zaman);
        CREATE TABLE IF NOT EXISTS kayit(uye INTEGER PRIMARY KEY REFERENCES uye(id) ON DELETE CASCADE, v TEXT NOT NULL, zaman INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS ayar(anahtar TEXT PRIMARY KEY, deger TEXT NOT NULL)');
    return $d;
}
function sor(string $s, array $p = []): PDOStatement { $q = vt()->prepare($s); $q->execute($p); return $q; }
function ayar(string $k, string $v = ''): string { $r = sor('SELECT deger FROM ayar WHERE anahtar=?', [$k])->fetchColumn(); return $r === false ? $v : (string)$r; }
function ayarla(string $k, string $v): void { sor('INSERT INTO ayar VALUES(?,?) ON CONFLICT(anahtar) DO UPDATE SET deger=excluded.deger', [$k, $v]); }
function e(?string $s): string { return htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function oturum(bool $oku = false): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    session_name('ozluce');
    session_set_cookie_params(['lifetime' => 60 * 60 * 24 * 14, 'path' => '/', 'secure' => getenv('OZLUCE_YEREL') ? false : true, 'httponly' => true, 'samesite' => 'Lax']);
    ini_set('session.gc_maxlifetime', (string)(60 * 60 * 24 * 14)); ini_set('session.use_strict_mode', '1');
    $k = (getenv('OZLUCE_VERI') ?: dirname(__DIR__, 2) . '/ozluce_veri') . '/oturum'; if (!is_dir($k)) mkdir($k, 0700, true); session_save_path($k);
    session_start($oku ? ['read_and_close' => true] : []);
}
function ben(): ?array { static $b = false; if ($b !== false) return $b; $b = null; if (!empty($_SESSION['id'])) { $u = sor('SELECT * FROM uye WHERE id=?', [$_SESSION['id']])->fetch(); if ($u && $u['aktif'] && (int)$u['surum'] === (int)($_SESSION['surum'] ?? 0)) $b = $u; } return $b; }
function git(string $y): never { header('Location: ' . $y, true, 303); exit; }
function gerek(bool $yonetici = false): array { oturum(); $u = ben(); if (!$u) git('giris.php'); if ($u['degistir'] && basename($_SERVER['SCRIPT_NAME']) !== 'hesap.php') git('hesap.php'); if ($yonetici && !$u['yonetici']) { http_response_code(403); sayfa('Yetki yok', '<p>Bu sayfa yalnızca yöneticiye açık.</p><p><a class="dg" href="./">Oyuna dön</a></p>'); exit; } return $u; }
function belirtec(): string { return $_SESSION['bel'] ??= bin2hex(random_bytes(20)); }
function belAlan(): string { return '<input type="hidden" name="bel" value="' . belirtec() . '">'; }
function belKontrol(): void { if (!hash_equals($_SESSION['bel'] ?? '', (string)($_POST['bel'] ?? ''))) { http_response_code(400); sayfa('Sayfa eskimiş', '<p>Güvenlik için sayfayı yenileyip yeniden dene.</p><p><a class="dg" href="giris.php">Girişe dön</a></p>'); exit; } }
function ip(): string { $i = $_SERVER['REMOTE_ADDR'] ?? ''; return substr(hash('sha256', $i . ayarTuz()), 0, 12); }
function ayarTuz(): string { static $t = null; if ($t) return $t; $t = ayar('tuz'); if ($t === '') { $t = bin2hex(random_bytes(16)); ayarla('tuz', $t); } return $t; }
function anahtar(string $ad): string { return mb_strtolower(strtr(trim($ad), ['İ' => 'i', 'I' => 'ı']), 'UTF-8'); }
function adHata(string $ad): ?string { return preg_match('/^[\p{L}\p{N}._-]{3,24}$/u', $ad) ? null : 'Kullanıcı adı 3-24 karakter olmalı; harf, rakam, nokta, tire ve alt çizgi kullanılabilir.'; }
function sifreHata(string $s, string $ad = ''): ?string { if (mb_strlen($s) < 8) return 'Şifre en az 8 karakter olmalı.'; if (strlen($s) > 200) return 'Şifre çok uzun.'; if ($ad !== '' && anahtar($s) === anahtar($ad)) return 'Şifre kullanıcı adıyla aynı olamaz.'; if (in_array(strtolower($s), ['12345678', '123456789', 'password', 'qwertyui', 'sifre123', '11111111'], true)) return 'Bu şifre çok kolay tahmin edilir.'; return null; }
function uyeEkle(string $ad, string $sifre, bool $yon, bool $degistir): void { sor('INSERT INTO uye(ad,anahtar,sifre,yonetici,degistir,olustu) VALUES(?,?,?,?,?,?)', [trim($ad), anahtar($ad), password_hash($sifre, PASSWORD_DEFAULT), (int)$yon, (int)$degistir, time()]); }
function girisYap(array $u): void { session_regenerate_id(true); $_SESSION = ['id' => (int)$u['id'], 'surum' => (int)$u['surum']]; sor('UPDATE uye SET son_giris=? WHERE id=?', [time(), $u['id']]); }
function sure(int $s): string { return $s < 60 ? ($s ? '1 dk altı' : '0') : ($s < 3600 ? intdiv($s, 60) . ' dk' : intdiv($s, 3600) . ' sa ' . intdiv($s % 3600, 60) . ' dk'); }
function tarih(?int $t): string { return $t ? date('d.m.Y H:i', $t) : 'Hiç'; }
const UYG = '<link rel="manifest" href="uygulama.json"><link rel="apple-touch-icon" href="simge-180.png"><script src="kur.js?2"></script>';
// Yayindaki oyun surumu (dosya adindaki imza). Yayin bitmeden bildirilmez: dosya en az 90 saniyelik olmali
function oyunSurum(): string { $f = dirname(__DIR__) . '/oyun/index.html'; clearstatcache(); if (!is_file($f) || filemtime($f) > time() - 90) return ''; return preg_match('~assets/index-([\w-]+)\.js~', (string)file_get_contents($f), $m) ? $m[1] : ''; }
function oyunSayfa(string $h, string $v): string { return str_replace(['</head>', '<link rel="icon" href="data:,">', '</body>'], [UYG . '</head>', '<link rel="icon" href="simge-192.png">', '<script>window.__uye=' . $v . '</script><script src="uye.js?5" defer></script></body>'], $h); }
function sayfa(string $baslik, string $ic, bool $genis = false): void {
    header('Content-Type: text/html; charset=utf-8'); header('Cache-Control: no-store'); header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'self'; form-action 'self'; base-uri 'self'");
    echo '<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>' . e($baslik) . ' · Özlüce</title><meta name="theme-color" content="#0c1420"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Özlüce"><link rel="icon" href="simge-192.png"><link rel="stylesheet" href="stil.css?4">' . UYG . '</head><body class="' . ($genis ? 'genis' : 'dar') . '"><main>' . $ic . '</main></body></html>';
}
