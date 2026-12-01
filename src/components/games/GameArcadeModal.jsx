import CinemaTriviaGame from "./CinemaTriviaGame";
import MemoryMatchGame from "./MemoryMatchGame";
import NumberGuessGame from "./NumberGuessGame";
import ReflexTestGame from "./ReflexTestGame";
import RockPaperScissorsGame from "./RockPaperScissorsGame";
import SnakeArcadeGame from "./SnakeArcadeGame";
import TicTacToeGame from "./TicTacToeGame";
import WhackTargetGame from "./WhackTargetGame";
import "./games.css";

function GameArcadeModal({ game, bestScore = 0, onClose, onSaveScore }) {
  if (!game) return null;

  const handleRecordScore = (score) => {
    if (onSaveScore) {
      onSaveScore(game.gameKey || game.id, score);
    }
  };

  const renderGame = () => {
    switch (game.gameKey) {
      case "memory":
        return <MemoryMatchGame onRecordScore={handleRecordScore} />;
      case "snake":
        return <SnakeArcadeGame onRecordScore={handleRecordScore} />;
      case "reflex":
        return <ReflexTestGame onRecordScore={handleRecordScore} />;
      case "tictactoe":
        return <TicTacToeGame onRecordScore={handleRecordScore} />;
      case "guess":
        return <NumberGuessGame onRecordScore={handleRecordScore} />;
      case "whack":
        return <WhackTargetGame onRecordScore={handleRecordScore} />;
      case "rps":
        return <RockPaperScissorsGame onRecordScore={handleRecordScore} />;
      case "trivia":
      default:
        return <CinemaTriviaGame onRecordScore={handleRecordScore} />;
    }
  };

  return (
    <div
      className="catalog-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={game.name}
      onClick={onClose}
    >
      <div
        className="catalog-modal-box game-modal-box"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="catalog-modal-header">
          <div>
            <h3 className="catalog-modal-title">{game.name}</h3>
            <span className="game-modal-best">
              Best Score: {bestScore}
            </span>
          </div>
          <button
            type="button"
            className="catalog-modal-close"
            onClick={onClose}
            aria-label="Close game"
          >
            ✕
          </button>
        </div>

        <div className="game-modal-body">{renderGame()}</div>
      </div>
    </div>
  );
}

export default GameArcadeModal;
