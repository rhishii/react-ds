import { useState } from "react";

function randomSecret() {
  return Math.floor(Math.random() * 100) + 1;
}

function NumberGuessGame({ onRecordScore }) {
  const [secret, setSecret] = useState(randomSecret);
  const [guessInput, setGuessInput] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [hint, setHint] = useState("Enter a number between 1 and 100.");
  const [isCracked, setIsCracked] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isCracked) return;

    const value = Number.parseInt(guessInput, 10);
    if (Number.isNaN(value) || value < 1 || value > 100) {
      setHint("Please enter a valid number from 1 to 100.");
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setGuessInput("");

    if (value === secret) {
      setIsCracked(true);
      setHint(`Vault cracked! The secret code was ${secret}.`);
      const points = Math.max(100, 1000 - (nextAttempts - 1) * 100);
      if (onRecordScore) onRecordScore(points);
    } else if (value < secret) {
      setHint(`Too low! Try higher than ${value}.`);
    } else {
      setHint(`Too high! Try lower than ${value}.`);
    }
  };

  const handleRestart = () => {
    setSecret(randomSecret());
    setGuessInput("");
    setAttempts(0);
    setHint("Enter a number between 1 and 100.");
    setIsCracked(false);
  };

  return (
    <div className="mini-game-wrap">
      <div className="mini-game-hud">
        <span>Attempts: {attempts}</span>
        <button type="button" className="mini-game-reset-btn" onClick={handleRestart}>
          New Code
        </button>
      </div>

      <div className="trivia-card">
        <p className="vault-hint">{hint}</p>
        <form className="vault-form" onSubmit={handleSubmit}>
          <input
            type="number"
            min="1"
            max="100"
            className="vault-input"
            placeholder="1 - 100"
            value={guessInput}
            onChange={(event) => setGuessInput(event.target.value)}
            disabled={isCracked}
          />
          <button
            type="submit"
            className="catalog-btn-primary"
            disabled={isCracked}
          >
            Unlock
          </button>
        </form>
      </div>

      {isCracked && (
        <p className="mini-game-banner">
          Solved in {attempts} {attempts === 1 ? "attempt" : "attempts"}!
        </p>
      )}
    </div>
  );
}

export default NumberGuessGame;
