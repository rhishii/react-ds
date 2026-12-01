import { useEffect, useRef, useState } from "react";

const ROUND_SECONDS = 20;

function pickRandomHole() {
  return Math.floor(Math.random() * 9);
}

function WhackTargetGame({ onRecordScore }) {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [activeHole, setActiveHole] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);

  const scoreRef = useRef(0);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    if (!isPlaying) return undefined;

    const popTimer = setInterval(() => {
      setActiveHole(pickRandomHole());
    }, 650);

    const countdown = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsPlaying(false);
          setActiveHole(-1);
          if (onRecordScore && scoreRef.current > 0) {
            onRecordScore(scoreRef.current);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(popTimer);
      clearInterval(countdown);
    };
  }, [isPlaying, onRecordScore]);

  const handleStart = () => {
    scoreRef.current = 0;
    setScore(0);
    setTimeLeft(ROUND_SECONDS);
    setActiveHole(pickRandomHole());
    setIsPlaying(true);
  };

  const handleHit = (index) => {
    if (!isPlaying || index !== activeHole) return;
    setScore((prev) => prev + 25);
    setActiveHole(pickRandomHole());
  };

  return (
    <div className="mini-game-wrap">
      <div className="mini-game-hud">
        <span>Score: {score}</span>
        <span>Time: {timeLeft}s</span>
        <button type="button" className="mini-game-reset-btn" onClick={handleStart}>
          {isPlaying ? "Restart" : "Start Game"}
        </button>
      </div>

      <div className="whack-grid">
        {Array.from({ length: 9 }, (_, index) => {
          const isActive = isPlaying && activeHole === index;
          return (
            <button
              key={index}
              type="button"
              className={`whack-hole ${isActive ? "active" : ""}`}
              onClick={() => handleHit(index)}
            >
              {isActive ? "👾" : "•"}
            </button>
          );
        })}
      </div>

      {!isPlaying && timeLeft === 0 && (
        <p className="mini-game-banner">Time&apos;s up! Final Score: {score}</p>
      )}
    </div>
  );
}

export default WhackTargetGame;
