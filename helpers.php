<?php

function renderDebugBar() {
    ?>
    <div id="debug-bar" hx-swap-oob="true">
        <pre><?php print_r($_SESSION); ?></pre>
    </div>
    <?php
}

function renderDebug2Bar($x, $y) {
    ?>
    <div id="debug2-bar" hx-swap-oob="true">
        <pre><?php echo $x . ',' . $y; ?></pre>
    </div>
    <?php
}

function getPlayerPosition(): array {
    return [
        $_SESSION['player']['x'] ?? 1,
        $_SESSION['player']['y'] ?? 1,
    ];
}

function insideMap(int $x, int $y): bool {
    return ($x | $y | ($_SESSION['width'] - 1 - $x) | ($_SESSION['height'] - 1 - $y)) >= 0;
}

function isWall(int $x, int $y): bool {
    $bitIndex = $y * $_SESSION['width'] + $x;
    return (ord($_SESSION['maze'][$bitIndex >> 3]) & (1 << (7 - ($bitIndex & 7)))) !== 0;
}