import { useEffect, useRef, useState } from "react";

function ReflexTestGame({ onRecordScore }) {
  const [phase, setPhase] = useState("idle"); // idle | waiting | ready | early | result
  const [reactionMs, setReactionMs] = useState(null);
  const startTimeRef = useRef(0);
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const startRound = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setPhase("waiting");
    setReactionMs(null);

    const delay = 1400 + Math.floor(Math.random() * 2000);
    timeoutRef.current = setTimeout(() => {
      startTimeRef.current = Date.now();
      setPhase("ready");
    }, delay);
  };

  const handlePadClick = () => {
    if (phase === "idle" || phase === "early" || phase === "result") {
      startRound();
      return;
    }

    if (phase === "waiting") {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setPhase("early");
      return;
    }

    if (phase === "ready") {
      const elapsed = Math.max(1, Date.now() - startTimeRef.current);
      setReactionMs(elapsed);
      setPhase("result");
      if (onRecordScore) {
        const points = Math.max(100, 1000 - elapsed);
        onRecordScore(points);
      }
    }
  };

  return (
    <div className="mini-game-wrap">
      <div className="mini-game-hud">
        <span>
          {reactionMs !== null ? `Last Reaction: ${reactionMs} ms` : "Test your reflexes"}
        </span>
        <button type="button" className="mini-game-reset-btn" onClick={startRound}>
          Start Round
        </button>
      </div>

      <button
        type="button"
        className={`reflex-pad reflex-${phase}`}
        onClick={handlePadClick}
      >
        {phase === "idle" && "Click to Start"}
        {phase === "waiting" && "Wait for Green..."}
        {phase === "ready" && "CLICK NOW!"}
        {phase === "early" && "Too Early! Click to Retry"}
        {phase === "result" && `${reactionMs} ms — Click to Play Again`}
      </button>
    </div>
  );
}

export default ReflexTestGame;
