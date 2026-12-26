<?php require __DIR__ . '/sistem/ortak.php'; require __DIR__ . '/sistem/oda.php'; oturum(true); if (!ben() && !misafir()) { http_response_code(401); exit; }
$y = (string)($_GET['y'] ?? ''); if (!preg_match('~^(assets|model|veri)/[A-Za-z0-9._-]+$~', $y) || str_contains($y, '..')) { http_response_code(404); exit; }
$f = __DIR__ . '/oyun/' . $y; if (!is_file($f)) { http_response_code(404); exit; }
$t = ['js' => 'text/javascript; charset=utf-8', 'css' => 'text/css; charset=utf-8', 'json' => 'application/json; charset=utf-8', 'glb' => 'model/gltf-binary', 'jpg' => 'image/jpeg', 'woff2' => 'font/woff2'][pathinfo($f, PATHINFO_EXTENSION)] ?? 'application/octet-stream';
$et = '"' . substr(sha1($y . filemtime($f) . filesize($f)), 0, 20) . '"'; header('Content-Type: ' . $t); header('ETag: ' . $et); header(str_starts_with($y, 'assets/') ? 'Cache-Control: private, max-age=31536000, immutable' : 'Cache-Control: private, no-cache');
if (trim((string)($_SERVER['HTTP_IF_NONE_MATCH'] ?? ''), 'W/') === $et) { http_response_code(304); exit; }
if (is_file($f . '.gz') && str_contains($_SERVER['HTTP_ACCEPT_ENCODING'] ?? '', 'gzip')) { ini_set('zlib.output_compression', '0'); header('Content-Encoding: gzip'); header('Vary: Accept-Encoding'); $f .= '.gz'; }
header('Content-Length: ' . filesize($f)); while (ob_get_level()) ob_end_clean(); readfile($f);
