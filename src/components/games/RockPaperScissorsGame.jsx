import { useState } from "react";

const CHOICES = [
  { key: "rock", label: "✊ Rock" },
  { key: "paper", label: "✋ Paper" },
  { key: "scissors", label: "✌️ Scissors" },
];

function pickCpuChoice() {
  return CHOICES[Math.floor(Math.random() * CHOICES.length)].key;
}

function getOutcome(player, cpu) {
  if (player === cpu) return "draw";
  if (
    (player === "rock" && cpu === "scissors") ||
    (player === "paper" && cpu === "rock") ||
    (player === "scissors" && cpu === "paper")
  ) {
    return "win";
  }
  return "lose";
}

function RockPaperScissorsGame({ onRecordScore }) {
  const [playerPick, setPlayerPick] = useState(null);
  const [cpuPick, setCpuPick] = useState(null);
  const [outcome, setOutcome] = useState("");
  const [score, setScore] = useState(0);

  const handleChoose = (choiceKey) => {
    const cpuChoice = pickCpuChoice();
    const result = getOutcome(choiceKey, cpuChoice);
    setPlayerPick(choiceKey);
    setCpuPick(cpuChoice);
    setOutcome(result);

    if (result === "win") {
      const nextScore = score + 50;
      setScore(nextScore);
      if (onRecordScore) onRecordScore(nextScore);
    }
  };

  const handleReset = () => {
    setPlayerPick(null);
    setCpuPick(null);
    setOutcome("");
    setScore(0);
  };

  return (
    <div className="mini-game-wrap">
      <div className="mini-game-hud">
        <span>Score: {score}</span>
        <button type="button" className="mini-game-reset-btn" onClick={handleReset}>
          Reset Score
        </button>
      </div>

      <div className="rps-choices">
        {CHOICES.map((choice) => (
          <button
            key={choice.key}
            type="button"
            className="rps-btn"
            onClick={() => handleChoose(choice.key)}
          >
            {choice.label}
          </button>
        ))}
      </div>

      {playerPick && (
        <div className="trivia-result">
          <p>
            You picked <strong>{playerPick}</strong> vs CPU{" "}
            <strong>{cpuPick}</strong>
          </p>
          <p className="mini-game-banner">
            {outcome === "win"
              ? "You Win! +50 pts"
              : outcome === "lose"
              ? "CPU Wins this round!"
              : "Draw Round!"}
          </p>
        </div>
      )}
    </div>
  );
}

export default RockPaperScissorsGame;
