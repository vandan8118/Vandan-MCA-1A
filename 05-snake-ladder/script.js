// start square -> end square
const ladders = { 4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81, 74: 92 };
const snakes  = { 27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 76: 58, 89: 53, 99: 41 };

const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const rollBtn = document.getElementById("rollBtn");

let positions, turn, gameOver;
const cells = {};   // square number -> DOM element

// Build the board. Rows alternate direction (zig-zag numbering), 100 at top-left.
function buildBoard() {
  boardEl.innerHTML = "";
  for (let row = 9; row >= 0; row--) {
    for (let col = 0; col < 10; col++) {
      const num = row % 2 === 0 ? row * 10 + col + 1 : row * 10 + (10 - col);
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.textContent = num;
      if (ladders[num]) { cell.classList.add("ladder"); cell.textContent += " 🪜" + ladders[num]; }
      if (snakes[num])  { cell.classList.add("snake");  cell.textContent += " 🐍" + snakes[num]; }
      cells[num] = cell;
      boardEl.appendChild(cell);
    }
  }
}

// Remove old tokens and draw both players at their positions
function drawTokens() {
  document.querySelectorAll(".token").forEach(t => t.remove());
  positions.forEach((pos, i) => {
    if (pos === 0) return;                      // 0 = not on board yet
    const token = document.createElement("div");
    token.className = "token p" + (i + 1);
    cells[pos].appendChild(token);
  });
}

function rollDice() {
  if (gameOver) return;
  const dice = Math.floor(Math.random() * 6) + 1;
  let pos = positions[turn] + dice;
  let msg = `Player ${turn + 1} rolled ${dice}. `;

  if (pos > 100) {                              // need exact roll to finish
    msg += "Too high, stay put. ";
    pos = positions[turn];
  } else if (ladders[pos]) {
    msg += `Ladder! ${pos} → ${ladders[pos]}. `;
    pos = ladders[pos];
  } else if (snakes[pos]) {
    msg += `Snake! ${pos} → ${snakes[pos]}. `;
    pos = snakes[pos];
  }

  positions[turn] = pos;
  drawTokens();

  if (pos === 100) {
    gameOver = true;
    statusEl.textContent = `🎉 Player ${turn + 1} wins!`;
    return;
  }
  turn = 1 - turn;                              // switch player
  statusEl.textContent = msg + `Player ${turn + 1}'s turn.`;
}

function startGame() {
  positions = [0, 0];
  turn = 0;
  gameOver = false;
  buildBoard();
  drawTokens();
  statusEl.textContent = "Player 1's turn";
}

rollBtn.addEventListener("click", rollDice);
document.getElementById("resetBtn").addEventListener("click", startGame);
startGame();
