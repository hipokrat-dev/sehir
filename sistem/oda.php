<?php
// Maç odası: üyeler kurar, misafirler hesapsız, yalnız link ve kodla girer. Oda en çok 4 saat yaşar.
const ODA_OMUR = 14400, ODA_KISI = 6, KOD_HARF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function odaTablo(): void { static $t = false; if ($t) return; $t = true; vt()->exec("CREATE TABLE IF NOT EXISTS oda(id INTEGER PRIMARY KEY, kod TEXT NOT NULL UNIQUE, kuran INTEGER NOT NULL, durum TEXT NOT NULL DEFAULT 'acik', zaman INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS oda_kisi(id INTEGER PRIMARY KEY, oda INTEGER NOT NULL, ad TEXT NOT NULL, uye INTEGER, teklif TEXT, yanit TEXT, sira INTEGER NOT NULL DEFAULT 0, nabiz INTEGER NOT NULL);
  CREATE INDEX IF NOT EXISTS oda_kisi_o ON oda_kisi(oda);
  CREATE TABLE IF NOT EXISTS takim_mac(id INTEGER PRIMARY KEY, oda INTEGER NOT NULL, zaman INTEGER NOT NULL, ga INTEGER NOT NULL, gb INTEGER NOT NULL, sure INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS takim_oyuncu(mac INTEGER NOT NULL, ad TEXT NOT NULL, uye INTEGER, takim INTEGER NOT NULL, gol INTEGER NOT NULL, asist INTEGER NOT NULL)"); }
function kodTemiz(string $k): string { return substr(preg_replace('/[^A-Z0-9]/', '', strtoupper($k)), 0, 6); }
function odaBul(string $kod): ?array { odaTablo(); if (strlen($kod) !== 6) return null; $o = sor("SELECT * FROM oda WHERE kod=? AND durum='acik' AND zaman>?", [$kod, time() - ODA_OMUR])->fetch(); return $o ?: null; }
// Deneme sınırı: kod tahminini engeller
function kodDenendi(bool $oldu): void { sor('INSERT INTO giris(ad,ip,zaman,oldu) VALUES(?,?,?,?)', ['*kod*', ip(), time(), (int)$oldu]); }
function kodDolu(): bool { return (int)sor("SELECT COUNT(*) FROM giris WHERE ad='*kod*' AND oldu=0 AND zaman>? AND ip=?", [time() - PENCERE, ip()])->fetchColumn() >= 12; }
function odaKisi(int $oda, string $ad, ?int $uye): ?int { sor('DELETE FROM oda_kisi WHERE oda=? AND nabiz<?', [$oda, time() - 600]); if ($uye) { $v = sor('SELECT id FROM oda_kisi WHERE oda=? AND uye=?', [$oda, $uye])->fetchColumn(); if ($v) { sor('UPDATE oda_kisi SET nabiz=? WHERE id=?', [time(), $v]); return (int)$v; } } if ((int)sor('SELECT COUNT(*) FROM oda_kisi WHERE oda=? AND nabiz>?', [$oda, time() - 90])->fetchColumn() >= ODA_KISI - 1) return null; $t = $ad; for ($i = 2; sor('SELECT 1 FROM oda_kisi k WHERE oda=? AND ad=? UNION SELECT 1 FROM oda o JOIN uye u ON u.id=o.kuran WHERE o.id=? AND u.ad=?', [$oda, $t, $oda, $t])->fetchColumn(); $i++) $t = $ad . ' ' . $i; sor('INSERT INTO oda_kisi(oda,ad,uye,nabiz) VALUES(?,?,?,?)', [$oda, $t, $uye, time()]); return (int)vt()->lastInsertId(); }
function misafir(): ?array { static $m = false; if ($m !== false) return $m; $m = null; if (!empty($_SESSION['misafir'])) { odaTablo(); $r = sor("SELECT k.*, o.kod FROM oda_kisi k JOIN oda o ON o.id=k.oda WHERE k.id=? AND o.durum='acik' AND o.zaman>?", [(int)$_SESSION['misafir'], time() - ODA_OMUR])->fetch(); if ($r) $m = $r; } return $m; }
function misafirAdi(string $a): ?string { $a = trim(preg_replace('/\s+/u', ' ', $a)); return preg_match('/^[\p{L}\p{N} ._-]{2,16}$/u', $a) ? $a : null; }
