import { useCallback, useEffect, useRef, useState } from "react";

const GRID_SIZE = 14;
const INITIAL_SNAKE = [
  { x: 6, y: 7 },
  { x: 5, y: 7 },
  { x: 4, y: 7 },
];
const INITIAL_DIR = { x: 1, y: 0 };

function randomFood(occupied) {
  const occupiedKeys = new Set(occupied.map((p) => `${p.x},${p.y}`));
  const candidates = [];
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (!occupiedKeys.has(`${x},${y}`)) {
        candidates.push({ x, y });
      }
    }
  }
  if (candidates.length === 0) return { x: 0, y: 0 };
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function SnakeArcadeGame({ onRecordScore }) {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState(() => randomFood(INITIAL_SNAKE));
  const [isRunning, setIsRunning] = useState(true);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);

  const dirRef = useRef(INITIAL_DIR);
  const foodRef = useRef(food);
  const scoreRef = useRef(score);

  useEffect(() => {
    foodRef.current = food;
  }, [food]);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  const changeDirection = useCallback((nextDir) => {
    const current = dirRef.current;
    if (current.x + nextDir.x === 0 && current.y + nextDir.y === 0) {
      return;
    }
    dirRef.current = nextDir;
  }, []);

  const handleRestart = () => {
    dirRef.current = INITIAL_DIR;
    const freshFood = randomFood(INITIAL_SNAKE);
    foodRef.current = freshFood;
    scoreRef.current = 0;
    setSnake(INITIAL_SNAKE);
    setFood(freshFood);
    setScore(0);
    setIsGameOver(false);
    setIsRunning(true);
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      const keyMap = {
        ArrowUp: { x: 0, y: -1 },
        w: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 },
        s: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 },
        a: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 },
        d: { x: 1, y: 0 },
      };
      const next = keyMap[event.key];
      if (next) {
        event.preventDefault();
        changeDirection(next);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [changeDirection]);

  useEffect(() => {
    if (!isRunning || isGameOver) return undefined;

    const timer = setInterval(() => {
      setSnake((prev) => {
        const head = prev[0];
        const nextHead = {
          x: head.x + dirRef.current.x,
          y: head.y + dirRef.current.y,
        };

        const hitWall =
          nextHead.x < 0 ||
          nextHead.x >= GRID_SIZE ||
          nextHead.y < 0 ||
          nextHead.y >= GRID_SIZE;
        const hitSelf = prev.some(
          (segment) => segment.x === nextHead.x && segment.y === nextHead.y
        );

        if (hitWall || hitSelf) {
          setIsGameOver(true);
          setIsRunning(false);
          if (onRecordScore && scoreRef.current > 0) {
            onRecordScore(scoreRef.current);
          }
          return prev;
        }

        const ateFood =
          nextHead.x === foodRef.current.x && nextHead.y === foodRef.current.y;
        const nextSnake = ateFood
          ? [nextHead, ...prev]
          : [nextHead, ...prev.slice(0, -1)];

        if (ateFood) {
          const nextScore = scoreRef.current + 10;
          setScore(nextScore);
          setFood(randomFood(nextSnake));
        }

        return nextSnake;
      });
    }, 150);

    return () => clearInterval(timer);
  }, [isGameOver, isRunning, onRecordScore]);

  const snakeKeys = new Set(snake.map((segment) => `${segment.x},${segment.y}`));
  const headKey = `${snake[0].x},${snake[0].y}`;
  const foodKey = `${food.x},${food.y}`;

  return (
    <div className="mini-game-wrap">
      <div className="mini-game-hud">
        <span>Score: {score}</span>
        <span>{isGameOver ? "Game Over" : isRunning ? "Playing" : "Paused"}</span>
        <div className="mini-game-hud-actions">
          {!isGameOver && (
            <button
              type="button"
              className="mini-game-reset-btn"
              onClick={() => setIsRunning((prev) => !prev)}
            >
              {isRunning ? "Pause" : "Resume"}
            </button>
          )}
          <button type="button" className="mini-game-reset-btn" onClick={handleRestart}>
            Restart
          </button>
        </div>
      </div>

      <div className="snake-board" role="grid" aria-label="Snake game board">
        {Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, idx) => {
          const x = idx % GRID_SIZE;
          const y = Math.floor(idx / GRID_SIZE);
          const key = `${x},${y}`;
          const isHead = key === headKey;
          const isBody = !isHead && snakeKeys.has(key);
          const isFood = key === foodKey;

          return (
            <div
              key={key}
              className={`snake-cell ${
                isHead
                  ? "snake-head"
                  : isBody
                  ? "snake-body"
                  : isFood
                  ? "snake-food"
                  : ""
              }`}
            />
          );
        })}
      </div>

      <div className="snake-controls" aria-label="Directional controls">
        <button
          type="button"
          className="snake-dir-btn"
          onClick={() => changeDirection({ x: 0, y: -1 })}
        >
          ▲
        </button>
        <div className="snake-dir-row">
          <button
            type="button"
            className="snake-dir-btn"
            onClick={() => changeDirection({ x: -1, y: 0 })}
          >
            ◀
          </button>
          <button
            type="button"
            className="snake-dir-btn"
            onClick={() => changeDirection({ x: 0, y: 1 })}
          >
            ▼
          </button>
          <button
            type="button"
            className="snake-dir-btn"
            onClick={() => changeDirection({ x: 1, y: 0 })}
          >
            ▶
          </button>
        </div>
      </div>
    </div>
  );
}

export default SnakeArcadeGame;
