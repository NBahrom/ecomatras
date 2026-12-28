<?php
// Подключить самой первой строкой старого index.php (как именно, см. README.txt)
// Доли в процентах. Сейчас: половина видит старый сайт, половина новый.
$weights = ['old' => 50, 'banner' => 0, 'new' => 50];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $bot = preg_match('/bot|crawl|spider|lighthouse|yandex/i', $_SERVER['HTTP_USER_AGENT'] ?? '');
    $v = $_COOKIE['eco_ab'] ?? '';
    if (isset($_GET['ab'], $weights[$_GET['ab']])) {
        $v = $_GET['ab'];                       // ручная проверка: /?ab=new
    } elseif ($bot) {
        $v = 'old';
    } elseif (empty($weights[$v])) {            // новый посетитель или вариант выключен
        $r = random_int(1, array_sum($weights));
        foreach ($weights as $k => $w) { if (($r -= $w) <= 0 && $w > 0) { $v = $k; break; } }
    }
    if (!$bot) setcookie('eco_ab', $v, time() + 60 * 86400, '/');
    header('Cache-Control: no-store');
    if ($v === 'new') {
        $q = $_SERVER['QUERY_STRING'] ?? '';    // сохраняем gclid и utm-метки
        header('Location: /new/' . ($q !== '' ? '?' . $q : ''), true, 302);
        exit;
    }
}
