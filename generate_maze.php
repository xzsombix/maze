<?php 

function generateMaze(int $width = 1001, int $height = 1001): string {
    $width = ($width % 2 === 0) ? $width + 1 : $width;
    $height = ($height % 2 === 0) ? $height + 1 : $height;

    $totalBits = $width * $height;
    $byteCount = (int)ceil($totalBits / 8);
    $maze = str_repeat("\xFF", $byteCount);

    $setPath = function(&$m, int $x, int $y) use ($width) {
        $idx = $y * $width + $x;
        $m[$idx >> 3] = chr(ord($m[$idx >> 3]) & ~(1 << (7 - ($idx & 7))));
    };

    $isWallBit = function(&$m, int $x, int $y) use ($width) {
        $idx = $y * $width + $x;
        return (ord($m[$idx >> 3]) & (1 << (7 - ($idx & 7)))) !== 0;
    };

    $setPath($maze, 1, 1);
    $stack = [[1, 1]];
    $directions = [[0, -2], [0, 2], [-2, 0], [2, 0]];

    while (!empty($stack)) {
        [$cx, $cy] = $stack[count($stack) - 1];
        shuffle($directions);
        $carved = false;

        foreach ($directions as [$dx, $dy]) {
            $nx = $cx + $dx;
            $ny = $cy + $dy;

            if ($nx > 0 && $nx < $width - 1 && $ny > 0 && $ny < $height - 1 && $isWallBit($maze, $nx, $ny)) {
                $setPath($maze, $cx + ($dx >> 1), $cy + ($dy >> 1));
                $setPath($maze, $nx, $ny);
                $stack[] = [$nx, $ny];
                $carved = true;
                break;
            }
        }

        if (!$carved) {
            array_pop($stack);
        }
    }

    return $maze;
}

session_start();

$_SESSION = [];

$level = $_POST['level'] ?? '1';
if ($level === 'custom') {
    $width = filter_input(INPUT_POST, 'width', FILTER_VALIDATE_INT, ['options' => ['min_range' => 5, 'max_range' => 201]]) ?: 31;
    $height = filter_input(INPUT_POST, 'height', FILTER_VALIDATE_INT, ['options' => ['min_range' => 5, 'max_range' => 201]]) ?: 31;
    $duration = filter_input(INPUT_POST, 'time', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 86400]]) ?: 100;
} else {
    $width = $height = match ($level) {
        '2' => 31,
        '3' => 101,
        default => 11,
    };
    $duration = 100;
}

if ($width % 2 == 0) $width++;
if ($height % 2 == 0) $height++;

$_SESSION['width'] = $width;
$_SESSION['height'] = $height;

$_SESSION['maze'] = generateMaze($width, $height);
$_SESSION['player'] = ['x' => 1, 'y' => 1];
$_SESSION['winpos'] = [$width - 2, $height - 2];
$_SESSION['start_time'] = microtime(true);
$_SESSION['expire_time'] = $_SESSION['start_time'] + $duration;

$base64Bits = base64_encode($_SESSION['maze']);

header('Content-Type: text/html');
header('Access-Control-Allow-Origin: *');

echo '<canvas id="mazeCanvas" width="440" height="440" data-width="' . $width . '" data-height="' . $height . '" data-time="' . $duration . '" data-win-x="' . ($width - 2) . '" data-win-y="' . ($height - 2) . '" data-bits="' . $base64Bits . '"></canvas>';
exit;
