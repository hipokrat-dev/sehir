<?php
// Oyuncuya hatirlatma: yonetici yazar, oyuncu oyundayken ekranin ortasinda cikar, "tamam" isaretlenince kapanir.
// uye=0 ise "kim" ile eslesen kullanici adina gider (hazir not dosyasindan gelir).
function hatTablo(): void { static $t = false; if ($t) return; $t = true;
    vt()->exec("CREATE TABLE IF NOT EXISTS hatirlat(id INTEGER PRIMARY KEY, uye INTEGER NOT NULL DEFAULT 0, kim TEXT NOT NULL DEFAULT '', kimden TEXT NOT NULL DEFAULT '', metin TEXT NOT NULL, zaman INTEGER NOT NULL, gordu INTEGER, tamam INTEGER)");
    $f = (getenv('OZLUCE_VERI') ?: dirname(__DIR__, 2) . '/ozluce_veri') . '/hatirlat.json';
    if (is_file($f)) { $g = $f . '.' . bin2hex(random_bytes(4)); if (@rename($f, $g)) { $l = json_decode((string)file_get_contents($g), true); @unlink($g); foreach (is_array($l) ? array_slice($l, 0, 20) : [] as $q) if (!empty($q['kim']) && !empty($q['metin'])) hatEkle(0, anahtar((string)$q['kim']), (string)($q['kimden'] ?? ''), (string)$q['metin']); } } }
function hatEkle(int $uye, string $kim, string $kimden, string $metin): void { sor('INSERT INTO hatirlat(uye,kim,kimden,metin,zaman) VALUES(?,?,?,?,?)', [$uye, mb_substr($kim, 0, 24), mb_substr($kimden, 0, 24), mb_substr(trim($metin), 0, 160), time()]); }
const HAT_BENIM = "(uye=:u OR (uye=0 AND kim<>'' AND instr(:a, kim)>0 AND (kim=:a OR NOT EXISTS(SELECT 1 FROM uye x WHERE x.anahtar=kim AND x.aktif=1))))";
function hatVar(array $u): ?array { hatTablo(); $h = sor('SELECT id,metin,kimden FROM hatirlat WHERE tamam IS NULL AND ' . HAT_BENIM . ' ORDER BY id LIMIT 1', ['u' => (int)$u['id'], 'a' => $u['anahtar']])->fetch(); return $h ? ['id' => (int)$h['id'], 'metin' => $h['metin'], 'kimden' => $h['kimden']] : null; }
function hatIsaret(array $u, int $id, string $alan): void { hatTablo(); $alan = $alan === 'tamam' ? 'tamam' : 'gordu'; sor("UPDATE hatirlat SET $alan=COALESCE($alan,:t), uye=:u WHERE id=:i AND " . HAT_BENIM, ['t' => time(), 'u' => (int)$u['id'], 'i' => $id, 'a' => $u['anahtar']]); }
