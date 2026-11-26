// Page styling applied through JavaScript
document.body.style.margin = "0";
document.body.style.background = "#e8e8e8";

// Board container: 8 x 8 CSS grid
const board = document.createElement("div");
board.style.display = "grid";
board.style.gridTemplateColumns = "repeat(8, 60px)";
board.style.gridTemplateRows = "repeat(8, 60px)";
board.style.width = "480px";
board.style.margin = "40px auto";
board.style.border = "4px solid #333";

// Piece layouts (unicode chess symbols)
const backBlack = ["♜", "♞", "♝", "♛", "♚", "♝", "♞", "♜"];
const backWhite = ["♖", "♘", "♗", "♕", "♔", "♗", "♘", "♖"];

// Returns the piece for a given row/column, or "" for an empty square
function pieceAt(row, col) {
  if (row === 0) return backBlack[col];
  if (row === 1) return "♟";
  if (row === 6) return "♙";
  if (row === 7) return backWhite[col];
  return "";
}

// Create 64 squares
for (let row = 0; row < 8; row++) {
  for (let col = 0; col < 8; col++) {
    const square = document.createElement("div");
    const isLight = (row + col) % 2 === 0;       // alternate colours

    square.style.background = isLight ? "#f0d9b5" : "#b58863";
    square.style.display = "flex";
    square.style.alignItems = "center";
    square.style.justifyContent = "center";
    square.style.fontSize = "40px";
    square.textContent = pieceAt(row, col);

    board.appendChild(square);
  }
}

document.body.appendChild(board);
