(function () {
  "use strict";

  const GRID_SIZE = 20;
  const CELL = 20;
  const BASE_TICK_MS = 140;
  const MIN_TICK_MS = 60;
  const SPEED_STEP = 5;
  const HIGH_SCORE_KEY = "snake-high-score";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const highScoreEl = document.getElementById("high-score");
  const speedEl = document.getElementById("speed-level");
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayMessage = document.getElementById("overlay-message");
  const startBtn = document.getElementById("start-btn");
  const touchControls = document.getElementById("touch-controls");

  const DIRECTIONS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  const OPPOSITE = {
    up: "down",
    down: "up",
    left: "right",
    right: "left",
  };

  let snake;
  let direction;
  let nextDirection;
  let food;
  let score;
  let highScore;
  let speedLevel;
  let tickMs;
  let lastTick;
  let animationId;
  let state;

  function loadHighScore() {
    const stored = localStorage.getItem(HIGH_SCORE_KEY);
    return stored ? parseInt(stored, 10) : 0;
  }

  function saveHighScore(value) {
    localStorage.setItem(HIGH_SCORE_KEY, String(value));
  }

  function randomCell() {
    return {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  }

  function spawnFood() {
    let cell;
    do {
      cell = randomCell();
    } while (snake.some((s) => s.x === cell.x && s.y === cell.y));
    return cell;
  }

  function resetGame() {
    const mid = Math.floor(GRID_SIZE / 2);
    snake = [
      { x: mid, y: mid },
      { x: mid - 1, y: mid },
      { x: mid - 2, y: mid },
    ];
    direction = "right";
    nextDirection = "right";
    food = spawnFood();
    score = 0;
    speedLevel = 1;
    tickMs = BASE_TICK_MS;
    lastTick = 0;
    updateHud();
  }

  function updateHud() {
    scoreEl.textContent = score;
    highScoreEl.textContent = highScore;
    speedEl.textContent = speedLevel;
  }

  function setDirection(name) {
    if (!DIRECTIONS[name]) return;
    if (OPPOSITE[direction] === name) return;
    nextDirection = name;
  }

  function showOverlay(title, message, buttonText) {
    overlayTitle.textContent = title;
    overlayMessage.textContent = message;
    startBtn.textContent = buttonText;
    overlay.hidden = false;
  }

  function hideOverlay() {
    overlay.hidden = true;
  }

  function drawGrid() {
    ctx.strokeStyle = "rgba(61, 255, 143, 0.04)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL, 0);
      ctx.lineTo(i * CELL, GRID_SIZE * CELL);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL);
      ctx.lineTo(GRID_SIZE * CELL, i * CELL);
      ctx.stroke();
    }
  }

  function drawRoundedRect(x, y, w, h, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }

  function drawSnake() {
    snake.forEach((segment, i) => {
      const pad = i === 0 ? 1 : 2;
      const size = CELL - pad * 2;
      const x = segment.x * CELL + pad;
      const y = segment.y * CELL + pad;
      const color = i === 0 ? "#3dff8f" : "#1fa855";
      const radius = i === 0 ? 5 : 3;
      drawRoundedRect(x, y, size, size, radius, color);

      if (i === 0) {
        ctx.fillStyle = "#0a0f0d";
        const eyeOffset = direction === "left" || direction === "right" ? 4 : 5;
        const eyeSize = 3;
        let ex1, ey1, ex2, ey2;

        if (direction === "right") {
          ex1 = x + size - eyeOffset; ey1 = y + 5;
          ex2 = x + size - eyeOffset; ey2 = y + size - 8;
        } else if (direction === "left") {
          ex1 = x + eyeOffset - eyeSize; ey1 = y + 5;
          ex2 = x + eyeOffset - eyeSize; ey2 = y + size - 8;
        } else if (direction === "up") {
          ex1 = x + 5; ey1 = y + eyeOffset - eyeSize;
          ex2 = x + size - 8; ey2 = y + eyeOffset - eyeSize;
        } else {
          ex1 = x + 5; ey1 = y + size - eyeOffset;
          ex2 = x + size - 8; ey2 = y + size - eyeOffset;
        }

        ctx.beginPath();
        ctx.arc(ex1 + eyeSize / 2, ey1 + eyeSize / 2, eyeSize / 2, 0, Math.PI * 2);
        ctx.arc(ex2 + eyeSize / 2, ey2 + eyeSize / 2, eyeSize / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  function drawFood() {
    const cx = food.x * CELL + CELL / 2;
    const cy = food.y * CELL + CELL / 2;
    const pulse = 0.85 + Math.sin(Date.now() / 200) * 0.15;
    const radius = (CELL / 2 - 3) * pulse;

    ctx.shadowColor = "rgba(255, 71, 87, 0.5)";
    ctx.shadowBlur = 12;
    ctx.fillStyle = "#ff4757";
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
    ctx.beginPath();
    ctx.arc(cx - 2, cy - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid();
    drawFood();
    drawSnake();
  }

  function tick() {
    direction = nextDirection;
    const head = snake[0];
    const delta = DIRECTIONS[direction];
    const newHead = { x: head.x + delta.x, y: head.y + delta.y };

    if (
      newHead.x < 0 ||
      newHead.x >= GRID_SIZE ||
      newHead.y < 0 ||
      newHead.y >= GRID_SIZE
    ) {
      gameOver();
      return;
    }

    if (snake.some((s) => s.x === newHead.x && s.y === newHead.y)) {
      gameOver();
      return;
    }

    snake.unshift(newHead);

    if (newHead.x === food.x && newHead.y === food.y) {
      score += 10;
      if (score > highScore) {
        highScore = score;
        saveHighScore(highScore);
      }

      if (score % 50 === 0 && tickMs > MIN_TICK_MS) {
        speedLevel += 1;
        tickMs = Math.max(MIN_TICK_MS, tickMs - SPEED_STEP);
      }

      food = spawnFood();
      updateHud();
    } else {
      snake.pop();
    }
  }

  function gameLoop(timestamp) {
    if (state !== "playing") return;

    render();

    if (timestamp - lastTick >= tickMs) {
      tick();
      lastTick = timestamp;
    }

    animationId = requestAnimationFrame(gameLoop);
  }

  function startGame() {
    cancelAnimationFrame(animationId);
    resetGame();
    state = "playing";
    hideOverlay();
    animationId = requestAnimationFrame(gameLoop);
  }

  function pauseGame() {
    if (state !== "playing") return;
    state = "paused";
    cancelAnimationFrame(animationId);
    showOverlay("Paused", "Take a breather.", "Resume");
  }

  function resumeGame() {
    if (state !== "paused") return;
    state = "playing";
    hideOverlay();
    lastTick = 0;
    animationId = requestAnimationFrame(gameLoop);
  }

  function gameOver() {
    state = "gameover";
    cancelAnimationFrame(animationId);
    render();
    showOverlay(
      "Game Over",
      `You scored ${score} point${score === 1 ? "" : "s"}.`,
      "Play Again"
    );
  }

  function handleStartClick() {
    if (state === "paused") {
      resumeGame();
    } else {
      startGame();
    }
  }

  function handleKeydown(e) {
    const key = e.key.toLowerCase();

    if (key === " " || key === "spacebar") {
      e.preventDefault();
      if (state === "playing") pauseGame();
      else if (state === "paused") resumeGame();
      else if (state === "idle" || state === "gameover") startGame();
      return;
    }

    if (key === "r") {
      startGame();
      return;
    }

    if (state !== "playing") return;

    const map = {
      arrowup: "up",
      w: "up",
      arrowdown: "down",
      s: "down",
      arrowleft: "left",
      a: "left",
      arrowright: "right",
      d: "right",
    };

    if (map[key]) {
      e.preventDefault();
      setDirection(map[key]);
    }
  }

  function setupTouchControls() {
    touchControls.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-dir]");
      if (!btn) return;
      if (state === "idle" || state === "gameover") {
        startGame();
      }
      if (state === "playing" || state === "paused") {
        if (state === "paused") resumeGame();
        setDirection(btn.dataset.dir);
      }
    });

    let touchStartX = 0;
    let touchStartY = 0;

    canvas.addEventListener("touchstart", (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    canvas.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);

      if (Math.max(absDx, absDy) < 20) return;

      if (state === "idle" || state === "gameover") {
        startGame();
        return;
      }

      if (state === "paused") resumeGame();

      if (absDx > absDy) {
        setDirection(dx > 0 ? "right" : "left");
      } else {
        setDirection(dy > 0 ? "down" : "up");
      }
    }, { passive: true });
  }

  function init() {
    highScore = loadHighScore();
    state = "idle";
    resetGame();
    render();
    updateHud();
    showOverlay("Snake", "Press Space or tap Start to play", "Start Game");

    startBtn.addEventListener("click", handleStartClick);
    document.addEventListener("keydown", handleKeydown);
    setupTouchControls();
  }

  init();
})();
