import { useEffect, useState } from "react";

const SYMBOLS = ["🎬", "🍿", "🎭", "🎞️", "🏆", "🎧"];

function createShuffledDeck() {
  const paired = [...SYMBOLS, ...SYMBOLS].map((symbol, index) => ({
    uid: `${index}-${symbol}-${Math.random().toString(36).slice(2, 6)}`,
    symbol,
  }));

  for (let i = paired.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [paired[i], paired[j]] = [paired[j], paired[i]];
  }
  return paired;
}

function MemoryMatchGame({ onRecordScore }) {
  const [cards, setCards] = useState(createShuffledDeck);
  const [flippedIds, setFlippedIds] = useState([]);
  const [matchedSymbols, setMatchedSymbols] = useState([]);
  const [moves, setMoves] = useState(0);
  const [isLocked, setIsLocked] = useState(false);

  const isWon = matchedSymbols.length === SYMBOLS.length;

  useEffect(() => {
    if (isWon && moves > 0 && onRecordScore) {
      const score = Math.max(100, 1000 - moves * 40);
      onRecordScore(score);
    }
  }, [isWon, moves, onRecordScore]);

  const handleRestart = () => {
    setCards(createShuffledDeck());
    setFlippedIds([]);
    setMatchedSymbols([]);
    setMoves(0);
    setIsLocked(false);
  };

  const handleFlip = (card) => {
    if (
      isLocked ||
      flippedIds.includes(card.uid) ||
      matchedSymbols.includes(card.symbol)
    ) {
      return;
    }

    const nextFlipped = [...flippedIds, card.uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((prev) => prev + 1);
      setIsLocked(true);
      const [firstId, secondId] = nextFlipped;
      const firstCard = cards.find((c) => c.uid === firstId);
      const secondCard = cards.find((c) => c.uid === secondId);

      if (firstCard && secondCard && firstCard.symbol === secondCard.symbol) {
        setMatchedSymbols((prev) => [...prev, firstCard.symbol]);
        setFlippedIds([]);
        setIsLocked(false);
      } else {
        setTimeout(() => {
          setFlippedIds([]);
          setIsLocked(false);
        }, 650);
      }
    }
  };

  return (
    <div className="mini-game-wrap">
      <div className="mini-game-hud">
        <span>Moves: {moves}</span>
        <span>
          Pairs: {matchedSymbols.length}/{SYMBOLS.length}
        </span>
        <button type="button" className="mini-game-reset-btn" onClick={handleRestart}>
          New Game
        </button>
      </div>

      <div className="memory-grid">
        {cards.map((card) => {
          const isRevealed =
            flippedIds.includes(card.uid) || matchedSymbols.includes(card.symbol);
          return (
            <button
              key={card.uid}
              type="button"
              className={`memory-card ${isRevealed ? "revealed" : ""} ${
                matchedSymbols.includes(card.symbol) ? "matched" : ""
              }`}
              onClick={() => handleFlip(card)}
              aria-label={isRevealed ? card.symbol : "Hidden card"}
            >
              {isRevealed ? card.symbol : "N"}
            </button>
          );
        })}
      </div>

      {isWon && (
        <p className="mini-game-banner">
          Cleared all pairs in {moves} moves!
        </p>
      )}
    </div>
  );
}

export default MemoryMatchGame;
