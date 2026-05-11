const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const ROWS = 20;
const COLS = 12;
const SIZE = 20;

let board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));

const colors = [
  null,
  "cyan",
  "blue",
  "orange",
  "yellow",
  "green",
  "purple",
  "red"
];

const pieces = [
  [],
  [[1,1,1,1]],                 // I
  [[2,0,0],[2,2,2]],           // J
  [[0,0,3],[3,3,3]],           // L
  [[4,4],[4,4]],               // O
  [[0,5,5],[5,5,0]],           // S
  [[0,6,0],[6,6,6]],           // T
  [[7,7,0],[0,7,7]]            // Z
];

let player = {
  pos: { x: 5, y: 0 },
  matrix: null
};

function createPiece() {
  const rand = Math.floor(Math.random() * 7) + 1;
  player.matrix = pieces[rand];
  player.pos.y = 0;
  player.pos.x = Math.floor(COLS / 2) - 1;
}

function drawSquare(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * SIZE, y * SIZE, SIZE, SIZE);
  ctx.strokeStyle = "#111";
  ctx.strokeRect(x * SIZE, y * SIZE, SIZE, SIZE);
}

function draw() {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  board.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value) drawSquare(x, y, colors[value]);
    });
  });

  player.matrix.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value) drawSquare(x + player.pos.x, y + player.pos.y, colors[value]);
    });
  });
}

function collide() {
  return player.matrix.some((row, y) => {
    return row.some((value, x) => {
      return value &&
        (board[y + player.pos.y] &&
        board[y + player.pos.y][x + player.pos.x]) !== 0;
    });
  });
}

function merge() {
  player.matrix.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value) {
        board[y + player.pos.y][x + player.pos.x] = value;
      }
    });
  });
}

function rotate(matrix) {
  return matrix[0].map((_, i) => matrix.map(row => row[i]).reverse());
}

function drop() {
  player.pos.y++;
  if (collide()) {
    player.pos.y--;
    merge();
    clearLines();
    createPiece();
  }
}

function clearLines() {
  board = board.filter(row => row.some(cell => cell === 0));
  while (board.length < ROWS) {
    board.unshift(Array(COLS).fill(0));
  }
}

document.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") {
    player.pos.x--;
    if (collide()) player.pos.x++;
  }
  if (e.key === "ArrowRight") {
    player.pos.x++;
    if (collide()) player.pos.x--;
  }
  if (e.key === "ArrowDown") {
    drop();
  }
  if (e.key === "ArrowUp") {
    player.matrix = rotate(player.matrix);
    if (collide()) {
      player.matrix = rotate(rotate(rotate(player.matrix)));
    }
  }
});

let dropCounter = 0;
let dropInterval = 500;
let lastTime = 0;

function update(time = 0) {
  const delta = time - lastTime;
  lastTime = time;

  dropCounter += delta;
  if (dropCounter > dropInterval) {
    drop();
    dropCounter = 0;
  }

  draw();
  requestAnimationFrame(update);
}

createPiece();
update();