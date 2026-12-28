<?php
/*
 * Админка Ecomatras. База данных не нужна: всё хранится в папке new/data рядом.
 * Забыли пароль: удалите файл new/data/auth.php и откройте админку, она предложит задать новый.
 */
define('DATA', dirname(__DIR__) . '/data');
define('GUARD', "<?php exit; ?>\n"); // файл с таким началом нельзя прочитать через браузер
define('KEEP', 20);                   // сколько прошлых версий хранить

header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
header('Referrer-Policy: same-origin');
header('Cache-Control: no-store');

$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https');
ini_set('session.use_strict_mode', '1');
ini_set('session.cookie_httponly', '1');
ini_set('session.cookie_samesite', 'Strict');
ini_set('session.cookie_secure', $https ? '1' : '0');
session_name('eco_admin');
session_start();
if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16));

// ---------- файлы ----------
function writeFile($file, $text) {
    $tmp = $file . '.' . bin2hex(random_bytes(4)) . '.tmp';
    if (@file_put_contents($tmp, $text, LOCK_EX) === false) return false;
    return @rename($tmp, $file);
}
function readGuarded($file) {
    if (!is_file($file)) return null;
    return json_decode(substr((string) file_get_contents($file), strlen(GUARD)), true);
}
function prepare() {
    foreach ([DATA, DATA . '/img', DATA . '/backup'] as $d) if (!is_dir($d)) @mkdir($d, 0755, true);
    $deny = "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n";
    if (!is_file(DATA . '/.htaccess')) @file_put_contents(DATA . '/.htaccess', "Options -Indexes\n<FilesMatch \"\\.(php\\d?|phtml|phar|tmp)$\">\n$deny</FilesMatch>\n");
    if (!is_file(DATA . '/backup/.htaccess')) @file_put_contents(DATA . '/backup/.htaccess', $deny);
    return is_dir(DATA . '/img') && is_dir(DATA . '/backup') && is_writable(DATA);
}
function version() { return is_file(DATA . '/config.js') ? md5_file(DATA . '/config.js') : ''; }

// ---------- вход ----------
function authHash() { $a = readGuarded(DATA . '/auth.php'); return isset($a['hash']) ? $a['hash'] : ''; }
function setPassword($p) { return writeFile(DATA . '/auth.php', GUARD . json_encode(['hash' => password_hash($p, PASSWORD_DEFAULT)])); }
function enter() { session_regenerate_id(true); $_SESSION['ok'] = md5(authHash()); $_SESSION['csrf'] = bin2hex(random_bytes(16)); }
function logged() { return !empty($_SESSION['ok']) && authHash() !== '' && hash_equals(md5(authHash()), $_SESSION['ok']); }
function tries($fail) { // не больше 6 неверных паролей за 15 минут с одного адреса
    $f = DATA . '/tries.php'; $t = readGuarded($f) ?: []; $now = time();
    foreach ($t as $k => $list) { $t[$k] = array_values(array_filter($list, function ($x) use ($now) { return $x > $now - 900; })); if (!$t[$k]) unset($t[$k]); }
    $ip = md5($_SERVER['REMOTE_ADDR'] ?? '');
    if ($fail === true) { $t[$ip][] = $now; writeFile($f, GUARD . json_encode($t)); }
    if ($fail === false && isset($t[$ip])) { unset($t[$ip]); writeFile($f, GUARD . json_encode($t)); }
    return isset($t[$ip]) ? count($t[$ip]) : 0;
}

// ---------- проверка данных ----------
function str($v, $max = 300) {
    $v = is_scalar($v) ? trim((string) $v) : '';
    if (!preg_match('//u', $v)) return '';
    return preg_match('/^.{0,' . (int) $max . '}/us', $v, $m) ? $m[0] : '';
}
function num($v, $max = 1000000000) { return max(0, min($max, (int) round((float) (is_scalar($v) ? $v : 0)))); }
function pic($v) { $v = str($v); return preg_match('~^(img|data/img)/[\w.\-]+$~', $v) ? $v : ''; }
function day($v) { $v = str($v, 10); return preg_match('/^\d{4}-\d\d-\d\d$/', $v) ? $v : ''; }
function pickOne($v, $list) { return in_array($v, $list, true) ? $v : $list[0]; }
function rows($v, $max = 200) { return is_array($v) ? array_slice(array_values(array_filter($v, 'is_array')), 0, $max) : []; }
function get($a, $k) { return isset($a[$k]) ? $a[$k] : null; }

function check($d) {
    $o = [];
    $o['phone'] = preg_replace('/[^\d+]/', '', str(get($d, 'phone'), 30));
    if (strlen($o['phone']) < 7) return 'Проверьте номер телефона.';
    $o['address'] = str(get($d, 'address')); $o['hours'] = str(get($d, 'hours'));
    $m = (array) get($d, 'map');
    $o['map'] = ['lat' => max(-90, min(90, (float) get($m, 'lat'))), 'lon' => max(-180, min(180, (float) get($m, 'lon'))), 'zoom' => max(5, min(19, num(get($m, 'zoom'))))];
    $f = (array) get($d, 'facts'); $o['facts'] = [];
    foreach (['years', 'happy', 'delivery', 'warranty'] as $k) $o['facts'][$k] = num(get($f, $k), 999);
    $s = (array) get($d, 'sale'); $end = str(get($s, 'end'), 30);
    $o['sale'] = ['end' => preg_match('/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?\+05:00$/', $end) ? $end : '', 'label' => str(get($s, 'label'), 80), 'bar' => str(get($s, 'bar'), 80)];
    $o['heroMode'] = pickOne(get($d, 'heroMode'), ['standard', 'code']);
    $o['season'] = pickOne(get($d, 'season'), ['', 'newyear']);
    $o['bannerSeconds'] = max(3, min(60, num(get($d, 'bannerSeconds'))));
    $o['codes'] = [];
    foreach (rows(get($d, 'codes'), 30) as $b) {
        $code = is_string(get($b, 'code')) ? $b['code'] : '';
        if (strlen($code) > 400000) return 'Код баннера слишком большой. Попросите ИИ сделать его короче и не вставлять картинки внутрь кода.';
        $o['codes'][] = ['on' => !empty($b['on']), 'name' => str(get($b, 'name'), 80), 'code' => $code, 'from' => day(get($b, 'from')), 'to' => day(get($b, 'to'))];
    }
    $o['banners'] = [];
    foreach (rows(get($d, 'banners'), 20) as $b) {
        $link = str(get($b, 'link'));
        $o['banners'][] = ['on' => !empty($b['on']), 'title' => str(get($b, 'title'), 120), 'text' => str(get($b, 'text')), 'button' => str(get($b, 'button'), 60),
            'link' => preg_match('~^(#[\w-]+|https?://\S+)$~', $link) ? $link : '#catalog', 'image' => pic(get($b, 'image')), 'alt' => str(get($b, 'alt')), 'photo' => !empty($b['photo']),
            'tag' => str(get($b, 'tag'), 12), 'timer' => !empty($b['timer']), 'from' => day(get($b, 'from')), 'to' => day(get($b, 'to'))];
    }
    $o['sizes'] = []; $seen = [];
    foreach (rows(get($d, 'sizes'), 40) as $z) {
        $w = num(get($z, 'w'), 400); $l = num(get($z, 'l'), 400);
        if ($w < 30 || $l < 30) return 'Проверьте размеры: ширина и длина указываются в сантиметрах.';
        if (isset($seen["$w-$l"])) return "Размер $w × $l указан дважды.";
        $seen["$w-$l"] = 1; $o['sizes'][] = ['w' => $w, 'l' => $l, 'from' => num(get($z, 'from'))];
    }
    if (!$o['sizes']) return 'Нужен хотя бы один размер.';
    $o['models'] = []; $names = [];
    foreach (rows(get($d, 'models')) as $x) {
        $name = str(get($x, 'name'), 80);
        if ($name === '') return 'У одного из матрасов нет названия.';
        if (isset($names[$name])) return "Матрас «{$name}» указан дважды. Дайте им разные названия.";
        $names[$name] = 1; $prices = [];
        foreach ((array) get($x, 'prices') as $k => $v) if (preg_match('/^\d{2,3}x\d{2,3}$/', (string) $k) && is_array($v) && num(get($v, 'now')) > 0) $prices[$k] = ['old' => num(get($v, 'old')), 'now' => num($v['now'])];
        $spec = []; foreach (array_slice((array) get($x, 'spec'), 0, 20) as $v) if (str($v) !== '') $spec[] = str($v, 120);
        $o['models'][] = ['on' => !empty($x['on']), 'name' => $name, 'img' => pic(get($x, 'img')), 'big' => pic(get($x, 'big')), 'badge' => pickOne(get($x, 'badge'), ['', 'discount', 'hit', 'new', 'text']),
            'badgeText' => str(get($x, 'badgeText'), 24), 'novelty' => pickOne(get($x, 'novelty'), ['', 'yes', 'lead']), 'noveltyTag' => str(get($x, 'noveltyTag'), 24), 'prices' => (object) $prices,
            'type' => array_values(array_intersect(['spring', 'latex', 'memory', 'foam'], (array) get($x, 'type'))), 'old' => num(get($x, 'old')), 'now' => num(get($x, 'now')), 'about' => str(get($x, 'about')), 'spec' => $spec];
    }
    $o['extras'] = [];
    foreach (rows(get($d, 'extras')) as $x) if (str(get($x, 'name')) !== '') $o['extras'][] = ['on' => !empty($x['on']), 'name' => str($x['name'], 80), 'img' => pic(get($x, 'img')), 'price' => num(get($x, 'price')), 'about' => str(get($x, 'about'))];
    return $o;
}
function backup() {
    if (!is_file(DATA . '/config.js')) return;
    @copy(DATA . '/config.js', DATA . '/backup/' . date('Ymd-His') . '-' . bin2hex(random_bytes(2)) . '.js');
    $all = glob(DATA . '/backup/*.js') ?: []; sort($all);
    while (count($all) > KEEP) @unlink(array_shift($all));
}

// ---------- запросы ----------
function out($a, $code = 200) { http_response_code($code); header('Content-Type: application/json; charset=utf-8'); echo json_encode($a, JSON_UNESCAPED_UNICODE); exit; }
function fail($text, $code = 400) { out(['error' => $text], $code); }

$ready = prepare();
$do = isset($_GET['do']) ? (string) $_GET['do'] : '';
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $sent = $_SERVER['HTTP_X_CSRF'] ?? ($_POST['csrf'] ?? '');
    $valid = is_string($sent) && hash_equals($_SESSION['csrf'], $sent);

    if ($do === 'setup' || $do === 'login') {
        $p = isset($_POST['password']) && is_string($_POST['password']) ? $_POST['password'] : '';
        if (!$valid) $error = 'Страница устарела. Введите пароль ещё раз.';
        elseif ($do === 'setup') {
            if (authHash() !== '') $error = 'Пароль уже задан. Войдите с ним.';
            elseif (strlen($p) < 8) $error = 'Пароль должен быть не короче 8 символов.';
            elseif ($p !== ($_POST['again'] ?? '')) $error = 'Пароли не совпали.';
            elseif (!setPassword($p)) $error = 'Не получилось сохранить пароль: нет прав на запись в папку new/data.';
            else { enter(); header('Location: ./'); exit; }
        } else {
            if (tries(null) >= 6) $error = 'Слишком много попыток. Подождите 15 минут.';
            elseif (authHash() !== '' && password_verify($p, authHash())) { tries(false); enter(); header('Location: ./'); exit; }
            else { tries(true); $error = 'Неверный пароль.'; }
        }
    } else {
        if (!logged()) fail('Вы вышли из админки. Обновите страницу и войдите снова.', 401);
        if (!$valid) fail('Страница устарела. Обновите её.', 403);

        if ($do === 'save') {
            // данные приходят в base64: некоторые хостинги блокируют запросы, в которых виден HTML-код
            $raw = (string) file_get_contents('php://input');
            if (strlen($raw) > 8000000) fail('Слишком много данных.');
            $d = json_decode((string) base64_decode($raw, true), true);
            if (!is_array($d) || !isset($d['data']) || !is_array($d['data'])) fail('Данные не дошли целиком. Попробуйте ещё раз.');
            if (empty($d['force']) && (string) get($d, 'version') !== version()) fail('conflict', 409);
            $o = check($d['data']);
            if (is_string($o)) fail($o);
            $json = json_encode($o, JSON_HEX_TAG | JSON_HEX_AMP | JSON_PRESERVE_ZERO_FRACTION);
            if ($json === false) fail('Не получилось собрать данные.');
            backup();
            if (!writeFile(DATA . '/config.js', "Object.assign(window.ECO," . $json . ");\n")) fail('Не получилось сохранить: нет прав на запись в папку new/data.', 500);
            out(['ok' => true, 'version' => version()]);
        }
        if ($do === 'upload') {
            $f = $_FILES['file'] ?? null;
            if (!$f || !is_string($f['tmp_name']) || $f['error'] !== UPLOAD_ERR_OK) fail('Фото не загрузилось. Возможно, файл слишком большой.');
            if ($f['size'] > 8000000) fail('Фото больше 8 МБ.');
            $i = @getimagesize($f['tmp_name']);
            $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'];
            if (!$i || !isset($ext[$i['mime']])) fail('Подойдут только фото JPG, PNG, WebP или GIF.');
            $name = 'p' . date('ymd') . '-' . bin2hex(random_bytes(5)) . '.' . $ext[$i['mime']];
            if (!move_uploaded_file($f['tmp_name'], DATA . '/img/' . $name)) fail('Не получилось сохранить фото: нет прав на запись в папку new/data/img.', 500);
            @chmod(DATA . '/img/' . $name, 0644);
            out(['ok' => true, 'path' => 'data/img/' . $name]);
        }
        if ($do === 'restore') {
            $n = (string) ($_POST['name'] ?? '');
            if (!preg_match('/^\d{8}-\d{6}-[0-9a-f]{4}\.js$/', $n) || !is_file(DATA . '/backup/' . $n)) fail('Такой версии нет.');
            $text = file_get_contents(DATA . '/backup/' . $n);
            backup();
            if (!writeFile(DATA . '/config.js', $text)) fail('Не получилось вернуть версию.', 500);
            out(['ok' => true]);
        }
        if ($do === 'password') {
            if (tries(null) >= 6) fail('Слишком много попыток. Подождите 15 минут.');
            if (!password_verify((string) ($_POST['old'] ?? ''), authHash())) { tries(true); fail('Текущий пароль неверный.'); }
            if (strlen((string) ($_POST['new'] ?? '')) < 8) fail('Новый пароль должен быть не короче 8 символов.');
            if (!setPassword((string) $_POST['new'])) fail('Не получилось сохранить пароль.', 500);
            tries(false); enter(); out(['ok' => true, 'csrf' => $_SESSION['csrf']]);
        }
        if ($do === 'logout') { $_SESSION = []; session_destroy(); out(['ok' => true]); }
        fail('Неизвестная команда.');
    }
}

$h = function ($t) { return htmlspecialchars($t, ENT_QUOTES, 'UTF-8'); };
$css = @filemtime(__DIR__ . '/admin.css'); $js = @filemtime(__DIR__ . '/admin.js');
$list = [];
if (logged()) { $list = array_map('basename', glob(DATA . '/backup/*.js') ?: []); rsort($list); }
?><!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8"><title>Админка Ecomatras</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<link rel="stylesheet" href="admin.css?<?= (int) $css ?>"></head><body>
<?php if (!$ready): ?>
<main class="login"><h1>Нужны права на запись</h1><p>Сайт не может создать папку <b>new/data</b>. В cPanel откройте «Диспетчер файлов», нажмите правой кнопкой на папку <b>new</b>, выберите «Change Permissions» и поставьте <b>755</b>. Потом обновите эту страницу.</p></main>
<?php elseif (!logged()): $first = authHash() === ''; ?>
<main class="login"><img src="../img/logo.jpg" alt="Ecomatras" width="160"><h1><?= $first ? 'Придумайте пароль' : 'Вход в админку' ?></h1>
<?php if ($first): ?><p>Этим паролем вы будете входить в админку. Запишите его.</p><?php endif ?>
<form method="post" action="?do=<?= $first ? 'setup' : 'login' ?>"><input type="hidden" name="csrf" value="<?= $h($_SESSION['csrf']) ?>">
<label for="pw">Пароль</label><input id="pw" type="password" name="password" required minlength="<?= $first ? 8 : 1 ?>" autofocus autocomplete="<?= $first ? 'new' : 'current' ?>-password">
<?php if ($first): ?><label for="pw2">Пароль ещё раз</label><input id="pw2" type="password" name="again" required autocomplete="new-password"><?php endif ?>
<?php if ($error): ?><p class="err" role="alert"><?= $h($error) ?></p><?php endif ?>
<button class="main"><?= $first ? 'Создать и войти' : 'Войти' ?></button></form></main>
<?php else: ?>
<div id="app"></div>
<script>window.ADMIN=<?= json_encode(['csrf' => $_SESSION['csrf'], 'version' => version(), 'backups' => $list], JSON_HEX_TAG | JSON_HEX_AMP) ?></script>
<script src="../config.js?<?= time() ?>"></script>
<?php if (is_file(DATA . '/config.js')): ?><script src="../data/config.js?<?= time() ?>"></script><?php endif ?>
<script src="../frame.js"></script><script src="admin.js?<?= (int) $js ?>"></script>
<?php endif ?>
</body></html>
