import { useState } from "react";

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board) {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return board.every(Boolean) ? "draw" : null;
}

function chooseCpuMove(board) {
  const empty = board
    .map((val, idx) => (val === null ? idx : -1))
    .filter((idx) => idx !== -1);
  if (empty.length === 0) return -1;

  for (const idx of empty) {
    const test = [...board];
    test[idx] = "O";
    if (checkWinner(test) === "O") return idx;
  }
  for (const idx of empty) {
    const test = [...board];
    test[idx] = "X";
    if (checkWinner(test) === "X") return idx;
  }
  if (board[4] === null) return 4;
  return empty[Math.floor(Math.random() * empty.length)];
}

function TicTacToeGame({ onRecordScore }) {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [wins, setWins] = useState(0);
  const winner = checkWinner(board);

  const handleCellClick = (index) => {
    if (board[index] || winner) return;

    const afterPlayer = [...board];
    afterPlayer[index] = "X";
    const playerResult = checkWinner(afterPlayer);

    if (playerResult) {
      setBoard(afterPlayer);
      if (playerResult === "X") {
        const nextWins = wins + 1;
        setWins(nextWins);
        if (onRecordScore) onRecordScore(nextWins * 100);
      }
      return;
    }

    const cpuIdx = chooseCpuMove(afterPlayer);
    if (cpuIdx !== -1) {
      afterPlayer[cpuIdx] = "O";
    }
    setBoard(afterPlayer);
  };

  const handleReset = () => {
    setBoard(Array(9).fill(null));
  };

  return (
    <div className="mini-game-wrap">
      <div className="mini-game-hud">
        <span>You: X | CPU: O</span>
        <span>Wins: {wins}</span>
        <button type="button" className="mini-game-reset-btn" onClick={handleReset}>
          New Round
        </button>
      </div>

      <div className="ttt-grid">
        {board.map((cell, idx) => (
          <button
            key={idx}
            type="button"
            className={`ttt-cell ${cell === "X" ? "ttt-x" : cell === "O" ? "ttt-o" : ""}`}
            onClick={() => handleCellClick(idx)}
          >
            {cell || ""}
          </button>
        ))}
      </div>

      {winner && (
        <p className="mini-game-banner">
          {winner === "X"
            ? "You Win!"
            : winner === "O"
            ? "CPU Wins!"
            : "It's a Draw!"}
        </p>
      )}
    </div>
  );
}

export default TicTacToeGame;
