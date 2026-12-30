<?php
// Oyuncuya hatirlatma: yonetici yazar, oyuncu oyundayken ekranin ortasinda cikar, "tamam" isaretlenince kapanir.
// uye=0 ise "kim" ile eslesen kullanici adina gider (hazir not dosyasindan gelir). goster: bu andan once cikmaz.
// tekrar=1: "tamam" yalnizca sozdur; ertesi gun "yaptin mi" diye sorulur, "yaptim" denene kadar her gun doner.
function hatTablo(): void { static $t = false; if ($t) return; $t = true;
    vt()->exec("CREATE TABLE IF NOT EXISTS hatirlat(id INTEGER PRIMARY KEY, uye INTEGER NOT NULL DEFAULT 0, kim TEXT NOT NULL DEFAULT '', kimden TEXT NOT NULL DEFAULT '', metin TEXT NOT NULL, zaman INTEGER NOT NULL, gordu INTEGER, tamam INTEGER)");
    $var = array_column(vt()->query('PRAGMA table_info(hatirlat)')->fetchAll(), 'name');
    foreach (['goster' => 'INTEGER NOT NULL DEFAULT 0', 'saat' => "TEXT NOT NULL DEFAULT ''", 'tekrar' => 'INTEGER NOT NULL DEFAULT 0', 'soz' => 'INTEGER', 'tur' => 'INTEGER NOT NULL DEFAULT 0'] as $k => $v) if (!in_array($k, $var, true)) { try { vt()->exec("ALTER TABLE hatirlat ADD COLUMN $k $v"); } catch (PDOException) { /* es zamanli istek ekledi */ } }
    $f = (getenv('OZLUCE_VERI') ?: dirname(__DIR__, 2) . '/ozluce_veri') . '/hatirlat.json';
    if (is_file($f)) { $g = $f . '.' . bin2hex(random_bytes(4)); if (@rename($f, $g)) { $l = json_decode((string)file_get_contents($g), true); @unlink($g); foreach (is_array($l) ? array_slice($l, 0, 20) : [] as $q) if (!empty($q['kim']) && !empty($q['metin'])) hatEkle(0, anahtar((string)$q['kim']), (string)($q['kimden'] ?? ''), (string)$q['metin']); } } }
function hatEkle(int $uye, string $kim, string $kimden, string $metin, int $goster = 0, bool $tekrar = false): void { sor('INSERT INTO hatirlat(uye,kim,kimden,metin,zaman,goster,saat,tekrar) VALUES(?,?,?,?,?,?,?,?)', [$uye, mb_substr($kim, 0, 24), mb_substr($kimden, 0, 24), mb_substr(trim($metin), 0, 160), time(), $goster, $goster ? date('H:i', $goster) : '', $tekrar ? 1 : 0]); }
// Panelden gelen "2026-12-30T18:00": bos = hemen (0), okunamiyorsa null
function hatZaman(string $s): ?int { $s = trim($s); if ($s === '') return 0; $d = DateTime::createFromFormat('!Y-m-d\TH:i', substr($s, 0, 16)); return $d && $d->format('Y-m-d\TH:i') === substr($s, 0, 16) && $d->getTimestamp() < time() + 366 * 86400 ? $d->getTimestamp() : null; }
// Ertesi gun: saat secildiyse o saatte, secilmediyse sabahtan itibaren ilk giriste
function hatYarin(string $saat): int { return (int)strtotime('tomorrow ' . ($saat ?: '06:00')); }
const HAT_BENIM = "(uye=:u OR (uye=0 AND kim<>'' AND instr(:a, kim)>0 AND (kim=:a OR NOT EXISTS(SELECT 1 FROM uye x WHERE x.anahtar=kim AND x.aktif=1))))";
function hatVar(array $u): ?array { hatTablo(); $h = sor('SELECT id,metin,kimden,tur,soz FROM hatirlat WHERE tamam IS NULL AND goster<=:t AND ' . HAT_BENIM . ' ORDER BY id LIMIT 1', ['t' => time(), 'u' => (int)$u['id'], 'a' => $u['anahtar']])->fetch(); return $h ? ['id' => (int)$h['id'], 'metin' => $h['metin'], 'kimden' => $h['kimden'], 'tur' => (int)$h['tur'], 'sor' => $h['soz'] !== null] : null; }
// $is: hatGor | hatTamam (soz) | hatYaptim | hatDaha. Yalniz sirasi gelmis nota islenir; ayni istek iki kez gelirse ikincisi bir sey yapmaz.
function hatIsaret(array $u, int $id, string $is): void { hatTablo(); $t = time(); $h = sor('SELECT * FROM hatirlat WHERE id=:i AND tamam IS NULL AND goster<=:t AND ' . HAT_BENIM, ['i' => $id, 't' => $t, 'u' => (int)$u['id'], 'a' => $u['anahtar']])->fetch(); if (!$h) return;
    sor('UPDATE hatirlat SET uye=?, gordu=COALESCE(gordu,?) WHERE id=?', [(int)$u['id'], $t, $id]); if ($is === 'hatGor') return;
    if ($is === 'hatYaptim' || !$h['tekrar']) sor('UPDATE hatirlat SET tamam=? WHERE id=?', [$t, $id]);
    else sor('UPDATE hatirlat SET soz=COALESCE(soz,?), tur=tur+1, goster=? WHERE id=?', [$t, hatYarin($h['saat']), $id]); }
// Panelden ac/kapat: kapanmis nota "yarin yine sor" denirse yeniden acilir
function hatTekrar(int $id): ?bool { hatTablo(); $h = sor('SELECT * FROM hatirlat WHERE id=?', [$id])->fetch(); if (!$h) return null;
    if ($h['tekrar'] && !$h['tamam']) { sor('UPDATE hatirlat SET tekrar=0, tamam=soz WHERE id=?', [$id]); return false; }
    if ($h['tamam']) sor('UPDATE hatirlat SET tekrar=1, soz=tamam, tamam=NULL, tur=tur+1, goster=? WHERE id=?', [hatYarin($h['saat']), $id]); else sor('UPDATE hatirlat SET tekrar=1 WHERE id=?', [$id]); return true; }
function hatDurum(array $h): array { $k = fn($t) => date('d.m H.i', (int)$t); if ($h['tamam']) return ['a', ($h['tekrar'] ? 'Yaptı, ' : 'Tamam dedi, ') . $k($h['tamam'])];
    if ($h['soz']) return ['p', 'Söz verdi, ' . ($h['goster'] > time() ? $k($h['goster']) . ' sonrası sorulacak' : 'yanıtı bekleniyor') . ($h['tur'] > 1 ? ' (' . ($h['tur'] - 1) . ' kez erteledi)' : '')];
    return ['p', $h['gordu'] ? 'Gördü, ' . $k($h['gordu']) : ($h['goster'] > time() ? $k($h['goster']) . ' olunca çıkacak' : 'Bekliyor')]; }
