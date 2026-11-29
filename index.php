<!DOCTYPE html>
<html>
    <head>
        <link rel="stylesheet" href="style.css">
        <script src="script.js" defer></script>
        <title>Labyrinth</title>
    </head>

<body>
 <ul class="background">
        <li></li>
        <li></li>
        <li></li>
        <li></li>
        <li></li>
        <li></li>
        <li></li>
        <li></li>
        <li></li>
        <li></li>
    </ul>


<div id ="web">
    <p class="text">Labyrinth Game</p>

    <div id="main">
    
    <p id="timer" class="text">timer</p>
    <div id="maze-holder">
        <form id="game-setup" action="generate_maze.php" method="post">
            <p>Choose a level, or set a custom maze size and time in seconds.</p>
            <select name="level" id="level" aria-label="Level" onchange="toggleCustomSettings()">
                <option value="1">Level 1 (11 × 11)</option>
                <option value="2">Level 2 (31 × 31)</option>
                <option value="3">Level 3 (101 × 101)</option>
                <option value="custom">Custom</option>
            </select>
            <div id="custom-settings" hidden>
                <label>X <input type="number" name="width" min="5" max="201" step="2" value="31"></label>
                <label>Y <input type="number" name="height" min="5" max="201" step="2" value="31"></label>
                <label>Time <input type="number" name="time" min="1" max="86400" value="100"></label>
            </div>
            <button id="start-button" type="submit">START GAME</button>
        </form>
    </div>

    </div>
</div>

</body>
</html>
