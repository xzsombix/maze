let interval = null;
let mazeData = null; // Uint8Array
let mazeWidth = 1001;
let mazeHeight = 1001;
let player = { x: 1, y: 1 };
let winpos = [999, 999];
const chunkSize = 21;
let gameActive = false;
let isMoving = false;

window.followPlayerMode = true;

function toggleCustomSettings() {
  document.getElementById("custom-settings").hidden = document.getElementById("level").value !== "custom";
}

function startTimer(seconds) {
  if (interval) clearInterval(interval);
  const startTime = Date.now() + seconds * 1000;

  interval = setInterval(() => {
    const elapsedTime = startTime - Date.now();
    const timerElem = document.getElementById("timer");
    if (elapsedTime <= 0) {
      if (timerElem) timerElem.innerHTML = "0.0";
      clearInterval(interval);
      showGameMessage("Game Over!");
    } else {
      if (timerElem) timerElem.innerHTML = (elapsedTime / 1000).toFixed(1);
    }
  }, 100);
}

function stopTimer() {
  if (interval) clearInterval(interval);
}

function isWallClient(x, y) {
  if (x < 0 || y < 0 || x >= mazeWidth || y >= mazeHeight) return true;
  const bitIndex = y * mazeWidth + x;
  const byteIndex = bitIndex >> 3;
  const bitOffset = 7 - (bitIndex & 7);
  return (mazeData[byteIndex] & (1 << bitOffset)) !== 0;
}

function renderChunk() {
  const canvas = document.getElementById("mazeCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const chunkX = Math.floor(player.x / chunkSize);
  const chunkY = Math.floor(player.y / chunkSize);

  const startX = chunkX * chunkSize;
  const startY = chunkY * chunkSize;

  const cellWidth = canvas.width / chunkSize;
  const cellHeight = canvas.height / chunkSize;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let r = 0; r < chunkSize; r++) {
    for (let c = 0; c < chunkSize; c++) {
      const wx = startX + c;
      const wy = startY + r;
      drawCell(ctx, c, r, wx, wy, cellWidth, cellHeight);
    }
  }
}

// Centered viewport  
function renderCentered() {
  const canvas = document.getElementById("mazeCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const half = Math.floor(chunkSize / 2); // 10
  const startX = player.x - half;
  const startY = player.y - half;

  const cellWidth = canvas.width / chunkSize;
  const cellHeight = canvas.height / chunkSize;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let r = 0; r < chunkSize; r++) {
    for (let c = 0; c < chunkSize; c++) {
      const wx = startX + c;
      const wy = startY + r;
      drawCell(ctx, c, r, wx, wy, cellWidth, cellHeight);
    }
  }
}

function renderView() {
  if (window.followPlayerMode) {
    renderCentered();
  } else {
    renderChunk();
  }
}

function drawCell(ctx, localX, localY, worldX, worldY, cellWidth, cellHeight) {
  const px = localX * cellWidth;
  const py = localY * cellHeight;

  if (worldX < 0 || worldY < 0 || worldX >= mazeWidth || worldY >= mazeHeight) {
    ctx.fillStyle = "black";
  } else if (worldX === player.x && worldY === player.y) {
    ctx.fillStyle = "#810000"; // player color
  } else if (worldX === winpos[0] && worldY === winpos[1]) {
    ctx.fillStyle = "#ffd700"; // win position
  } else if (isWallClient(worldX, worldY)) {
    ctx.fillStyle = "black"; // wall color
  } else {
    ctx.fillStyle = "#bbbb"; // path color
  }

  ctx.fillRect(px, py, cellWidth, cellHeight);
}

function updateTiles(oldX, oldY, newX, newY) {
  const canvas = document.getElementById("mazeCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const chunkX = Math.floor(newX / chunkSize);
  const chunkY = Math.floor(newY / chunkSize);

  const startX = chunkX * chunkSize;
  const startY = chunkY * chunkSize;

  const cellWidth = canvas.width / chunkSize;
  const cellHeight = canvas.height / chunkSize;

  // Redraw old cell
  if (oldX >= startX && oldX < startX + chunkSize && oldY >= startY && oldY < startY + chunkSize) {
    drawCell(ctx, oldX - startX, oldY - startY, oldX, oldY, cellWidth, cellHeight);
  }

  // Redraw new cell
  if (newX >= startX && newX < startX + chunkSize && newY >= startY && newY < startY + chunkSize) {
    drawCell(ctx, newX - startX, newY - startY, newX, newY, cellWidth, cellHeight);
  }
}

function showGameMessage(msg) {
  gameActive = false;
  stopTimer();
  const holder = document.getElementById("maze-holder");
  if (!holder) return;
  holder.innerHTML = '<div class="game-message">' + msg + "</div>";
}

function initCanvasMaze() {
  const canvas = document.getElementById("mazeCanvas");
  if (!canvas) return;

  const bitsBase64 = canvas.getAttribute("data-bits");
  mazeWidth = parseInt(canvas.getAttribute("data-width") || "1001", 10);
  mazeHeight = parseInt(canvas.getAttribute("data-height") || "1001", 10);
  player = { x: 1, y: 1 };

  const winX = parseInt(canvas.getAttribute("data-win-x") || (mazeWidth - 2).toString(), 10);
  const winY = parseInt(canvas.getAttribute("data-win-y") || (mazeHeight - 2).toString(), 10);
  winpos = [winX, winY];

  if (bitsBase64) {
    const binaryString = atob(bitsBase64);
    mazeData = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      mazeData[i] = binaryString.charCodeAt(i);
    }
  }

  gameActive = true;
  startTimer(Number(canvas.getAttribute("data-time")));
  canvas.style.display = "block";
  canvas.addEventListener("click", moveFromClick);
  renderView();
}

function moveFromClick(event) {
  const bounds = event.currentTarget.getBoundingClientRect();
  const playerX = window.followPlayerMode ? Math.floor(chunkSize / 2) : player.x % chunkSize;
  const playerY = window.followPlayerMode ? Math.floor(chunkSize / 2) : player.y % chunkSize;
  const dx = (event.clientX - bounds.left) / bounds.width * chunkSize - (playerX + 0.5);
  const dy = (event.clientY - bounds.top) / bounds.height * chunkSize - (playerY + 0.5);
  if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;

  if (Math.abs(dx) >= Math.abs(dy)) {
    movePlayer(dx > 0 ? "right" : "left");
  } else {
    movePlayer(dy > 0 ? "down" : "up");
  }
}

window.addEventListener("keydown", (e) => {
  const keyMap = {
    ArrowUp: "up",
    KeyW: "up",
    w: "up",
    W: "up",
    ArrowDown: "down",
    KeyS: "down",
    s: "down",
    S: "down",
    ArrowLeft: "left",
    KeyA: "left",
    a: "left",
    A: "left",
    ArrowRight: "right",
    KeyD: "right",
    d: "right",
    D: "right",
  };

  const dir = keyMap[e.code] || keyMap[e.key];
  if (!dir || !gameActive) return;

  e.preventDefault();
  movePlayer(dir);
});

async function movePlayer(dir) {
  if (!gameActive || isMoving) return;

  isMoving = true;
  try {
    const res = await fetch("move.php?dir=" + dir, { method: "POST" });
    const text = await res.text();
    const trimmed = text.trim();

    if (trimmed === "Game Over!") {
      showGameMessage("Game Over!");
      return;
    }

    if (trimmed.startsWith("You won!")) {
      showGameMessage(trimmed);
      return;
    }

    let data;
    try {
      data = JSON.parse(trimmed);
    } catch (err) {
      // Wall collision or error
      return;
    }

    if (data && data.old_x !== undefined && data.new_x !== undefined) {
      const oldX = data.old_x;
      const oldY = data.old_y;
      const newX = data.new_x;
      const newY = data.new_y;

      const oldChunkX = Math.floor(oldX / chunkSize);
      const oldChunkY = Math.floor(oldY / chunkSize);
      const newChunkX = Math.floor(newX / chunkSize);
      const newChunkY = Math.floor(newY / chunkSize);

      player = { x: newX, y: newY };

      if (window.followPlayerMode) {
        renderCentered();
      } else {
        if (oldChunkX !== newChunkX || oldChunkY !== newChunkY) {
          renderChunk();
        } else {
          updateTiles(oldX, oldY, newX, newY);
        }
      }
    }
  } catch (err) {
    console.error(err);
  } finally {
    isMoving = false;
  }
}

document.getElementById("game-setup").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = document.getElementById("start-button");
  if (button.disabled) return;
  button.disabled = true;
  try {
    const response = await fetch(form.action, { method: form.method, body: new FormData(form) });
    if (!response.ok) throw new Error("Maze generation failed");
    const template = document.createElement("template");
    template.innerHTML = await response.text();
    const canvas = template.content.querySelector("canvas#mazeCanvas[data-bits]");
    if (!canvas) throw new Error("Missing maze canvas");
    form.replaceWith(canvas);
    initCanvasMaze();
  } catch (error) {
    document.getElementById("timer").textContent = "Couldn't start the maze. Try again.";
    button.disabled = false;
  }
});
