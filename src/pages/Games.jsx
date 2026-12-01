import { useCallback, useEffect, useMemo, useState } from "react";
import CatalogPageShell from "../components/CatalogPageShell";
import GameArcadeModal from "../components/games/GameArcadeModal";
import fallbackPoster from "../assets/netflix-back.jpg";
import { useCatalogActions } from "../hooks/useCatalogActions";
import { fetchMongoGames } from "../services/moviesApi";

const GAME_SCORES_KEY = "netflix_clone_game_scores";
const GENRE_FILTERS = ["All", "Puzzle", "Arcade", "Action", "Quiz", "Strategy"];

function loadSavedScores() {
  try {
    const raw = localStorage.getItem(GAME_SCORES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function Games() {
  const [games, setGames] = useState([]);
  const [activeGenre, setActiveGenre] = useState("All");
  const [activeGame, setActiveGame] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadTick, setReloadTick] = useState(0);
  const [highScores, setHighScores] = useState(loadSavedScores);

  const { myList } = useCatalogActions();

  useEffect(() => {
    let isCancelled = false;

    fetchMongoGames()
      .then((data) => {
        if (isCancelled) return;
        setGames(data);
        setErrorMessage("");
      })
      .catch((error) => {
        if (isCancelled) return;
        setGames([]);
        setErrorMessage(
          error.response?.data?.message ||
            "Unable to load games from MongoDB backend (http://localhost:3000/games)."
        );
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [reloadTick]);

  const handleSaveScore = useCallback((gameKey, score) => {
    setHighScores((prev) => {
      const best = Math.max(prev[gameKey] || 0, score);
      if (best === prev[gameKey]) return prev;
      const updated = { ...prev, [gameKey]: best };
      try {
        localStorage.setItem(GAME_SCORES_KEY, JSON.stringify(updated));
      } catch (error) {
        console.error("Failed to save high score:", error);
      }
      return updated;
    });
  }, []);

  const filteredGames = useMemo(() => {
    if (activeGenre === "All") return games;
    return games.filter(
      (game) => game.genre?.toLowerCase() === activeGenre.toLowerCase()
    );
  }, [activeGenre, games]);

  const featuredGame = games[0] || null;

  const handleRetry = () => {
    setIsLoading(true);
    setErrorMessage("");
    setReloadTick((prev) => prev + 1);
  };

  return (
    <CatalogPageShell activeNav="games" myListCount={myList.length}>
      {featuredGame && !isLoading && !errorMessage && (
        <section className="catalog-spotlight" aria-label="Featured game">
          <img
            src={featuredGame.cover || fallbackPoster}
            alt={featuredGame.name}
            className="catalog-spotlight-bg"
            onError={(event) => {
              event.currentTarget.src = fallbackPoster;
            }}
          />
          <div className="catalog-spotlight-overlay">
            <span className="catalog-spotlight-tag">Netflix Games</span>
            <h1 className="catalog-spotlight-title">{featuredGame.name}</h1>
            <div className="catalog-spotlight-meta">
              <span className="media-rating-score">
                ★ {featuredGame.rating}
              </span>
              <span>{featuredGame.genre}</span>
              <span>
                Best Score: {highScores[featuredGame.gameKey] || 0}
              </span>
            </div>
            <p className="catalog-spotlight-desc">{featuredGame.desc}</p>
            <div className="catalog-spotlight-actions">
              <button
                type="button"
                className="catalog-btn-primary"
                onClick={() => setActiveGame(featuredGame)}
              >
                ▶ Play Now
              </button>
            </div>
          </div>
        </section>
      )}

      <div className="catalog-header-bar">
        <div>
          <h2 className="catalog-page-title">Netflix Games</h2>
          <p className="catalog-page-subtitle">
            Play interactive arcade, puzzle, reflex, and trivia games right in your browser.
          </p>
        </div>

        <div className="catalog-tabs" role="tablist" aria-label="Game categories">
          {GENRE_FILTERS.map((genre) => (
            <button
              key={genre}
              type="button"
              role="tab"
              aria-selected={activeGenre === genre}
              className={`catalog-tab-btn ${
                activeGenre === genre ? "active" : ""
              }`}
              onClick={() => setActiveGenre(genre)}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {isLoading && (
        <div className="catalog-status-box" role="status" aria-live="polite">
          <div className="catalog-spinner" />
          <p className="catalog-status-text">Loading games from MongoDB...</p>
        </div>
      )}

      {!isLoading && errorMessage && (
        <div className="catalog-error-box" role="alert">
          <h3 className="catalog-error-title">Could Not Load Games</h3>
          <p className="catalog-error-message">{errorMessage}</p>
          <div className="catalog-error-actions">
            <button
              type="button"
              className="catalog-btn-primary"
              onClick={handleRetry}
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {!isLoading && !errorMessage && filteredGames.length === 0 && (
        <div className="catalog-status-box">
          <p className="catalog-status-text">
            No games found in MongoDB for this category.
          </p>
        </div>
      )}

      {!isLoading && !errorMessage && filteredGames.length > 0 && (
        <section className="catalog-section">
          <div className="media-grid">
            {filteredGames.map((game) => {
              const best = highScores[game.gameKey] || 0;
              return (
                <article
                  key={game.id}
                  className="media-card"
                  onClick={() => setActiveGame(game)}
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setActiveGame(game);
                    }
                  }}
                >
                  <div className="media-poster-wrap">
                    <img
                      src={game.poster || fallbackPoster}
                      alt={game.name}
                      className="media-poster-img"
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.src = fallbackPoster;
                      }}
                    />

                    <span className="media-type-badge">{game.badge}</span>

                    <div className="media-hover-overlay">
                      <h3 className="media-hover-title">{game.name}</h3>
                      <div className="media-hover-meta">
                        <span className="media-rating-score">★ {game.rating}</span>
                        <span>Best: {best}</span>
                      </div>
                      <p className="media-hover-desc">{game.desc}</p>
                      <div className="media-hover-actions">
                        <button
                          type="button"
                          className="media-card-play"
                          onClick={(event) => {
                            event.stopPropagation();
                            setActiveGame(game);
                          }}
                        >
                          ▶ Play Now
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="media-card-body">
                    <h3 className="media-card-title">{game.name}</h3>
                    <div className="media-card-meta">
                      <span className="media-rating-score">★ {game.rating}</span>
                      <span className="media-card-date">Best: {best}</span>
                    </div>
                    <p className="media-card-desc">{game.desc}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <GameArcadeModal
        game={activeGame}
        bestScore={activeGame ? highScores[activeGame.gameKey] || 0 : 0}
        onClose={() => setActiveGame(null)}
        onSaveScore={handleSaveScore}
      />
    </CatalogPageShell>
  );
}

export default Games;
