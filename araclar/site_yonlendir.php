<?php // Yerel deneme: sunucudaki .htaccess kurallarinin aynisi. Kurallar dosyadan okunur, elle kopyalanmaz.
$y = ltrim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/'); $k = $_SERVER['DOCUMENT_ROOT'];
foreach (file($k . '/.htaccess') as $s) { if (!preg_match('/^RewriteRule\s+(\S+)\s+(\S+)\s+\[(.+)\]/', trim($s), $m) || str_contains($m[2], 'HTTP_HOST')) continue; if (!preg_match('~' . $m[1] . '~', $y, $e)) continue; if (str_contains($m[3], 'F')) { http_response_code(403); exit; } [$f, $q] = explode('?', str_replace('$0', $e[0], $m[2]) . '?'); parse_str($q, $a); $_GET = $a + $_GET; $_SERVER['SCRIPT_NAME'] = '/' . $f; chdir($k); require $k . '/' . $f; exit; }
if ($y === '') { chdir($k); $_SERVER['SCRIPT_NAME'] = '/index.php'; require $k . '/index.php'; exit; }
if (is_file("$k/$y")) return false; http_response_code(404);
