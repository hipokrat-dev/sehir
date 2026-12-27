<?php require __DIR__ . '/sistem/ortak.php'; oturum(true); if (!ben()) { http_response_code(401); exit; }
// Bursa'nin o anki havasi: Open-Meteo'dan en cok 20 dakikada bir sorulur, sonuc sunucuda saklanir
header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: private, max-age=600'); $f = sys_get_temp_dir() . '/ozluce_hava_' . md5(__DIR__) . '.json'; if (is_file($f) && filemtime($f) > time() - 1200) { readfile($f); exit; }
$j = @file_get_contents('https://api.open-meteo.com/v1/forecast?latitude=40.23&longitude=28.92&current=temperature_2m,weather_code', false, stream_context_create(['http' => ['timeout' => 5, 'ignore_errors' => true]])); $d = $j ? json_decode($j, true) : null; $k = $d['current']['weather_code'] ?? null;
if (!is_numeric($k)) { if (is_file($f)) { readfile($f); exit; } http_response_code(502); echo '{}'; exit; }
$c = json_encode(['kod' => (int)$k, 'derece' => round((float)($d['current']['temperature_2m'] ?? 0))]); @file_put_contents($f, $c, LOCK_EX); echo $c;
