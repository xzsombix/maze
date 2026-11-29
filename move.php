<?php

require_once 'helpers.php';

function sendWallError() {
    header('Content-Type: text/plain');
    http_response_code(400);
    echo 'There is a wall there';
    exit;
}

session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit;
}

if (isset($_SESSION['expire_time']) && microtime(true) >= $_SESSION['expire_time']) {
    header('Content-Type: text/plain');
    echo 'Game Over!';
    exit;
}

$dir = $_GET['dir'] ?? null;
if (!$dir) {
    exit;
}

[$x, $y] = getPlayerPosition();
$nx = $x;
$ny = $y;

switch ($dir) {
    case 'up':
        $ny--;
        break;
    case 'down':
        $ny++;
        break;
    case 'left':
        $nx--;
        break;
    case 'right':
        $nx++;
        break;
    default:
        exit;
}

if (!insideMap($nx, $ny) || isWall($nx, $ny)) {
    sendWallError();
}

$_SESSION['player']['x'] = $nx;
$_SESSION['player']['y'] = $ny;

[$winX, $winY] = $_SESSION['winpos'];

if ($nx == $winX && $ny == $winY) {
    header('Content-Type: text/plain');
    echo 'You won! Time: ' . number_format(microtime(true) - $_SESSION['start_time'], 1) . ' seconds';
    exit;
}

header('Content-Type: application/json');
echo json_encode([
    'old_x' => $x,
    'old_y' => $y,
    'new_x' => $nx,
    'new_y' => $ny
]);
exit;