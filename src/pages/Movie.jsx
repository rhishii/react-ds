import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./movie.css";
import plusIcon from "../assets/plus.svg";
import likeIcon from "../assets/thumbs-up.svg";
import LogoutButton from "../components/LogoutButton";
import MovieCard from "../components/MovieCard";
import { fetchMongoCatalog } from "../services/moviesApi";
import {
  getMediaId,
  loadWatchlist,
  saveWatchlist,
  toggleWatchlistItem,
} from "../utils/watchlist";

function Movie() {
  const location = useLocation();
  const navigate = useNavigate();
  const selectedMovie = location.state?.movie || null;
  const passedCatalog = location.state?.catalog;

  const [catalog, setCatalog] = useState(() =>
    Array.isArray(passedCatalog) ? passedCatalog : []
  );
  const [isLoading, setIsLoading] = useState(
    !selectedMovie && !Array.isArray(passedCatalog)
  );
  const [myList, setMyList] = useState(loadWatchlist);

  useEffect(() => {
    if (Array.isArray(passedCatalog) && passedCatalog.length > 0) {
      return;
    }

    let isCancelled = false;

    fetchMongoCatalog()
      .then((items) => {
        if (!isCancelled) {
          setCatalog(items);
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setCatalog([]);
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [passedCatalog]);

  useEffect(() => {
    saveWatchlist(myList);
  }, [myList]);

  const currentTitle = selectedMovie || catalog[0] || null;
  const currentId = getMediaId(currentTitle);
  const isSaved = currentTitle
    ? myList.some((m) => getMediaId(m) === currentId)
    : false;

  const handleToggleWatchlist = (item) => {
    setMyList((prev) => toggleWatchlistItem(prev, item));
  };

  if (isLoading && !currentTitle) {
    return (
      <div className="movie-card">
        <LogoutButton floating />
        <div className="movie-content">
          <p className="movie-description">Loading movie details from MongoDB...</p>
        </div>
      </div>
    );
  }

  if (!currentTitle) {
    return (
      <div className="movie-card">
        <LogoutButton floating />
        <div className="movie-content">
          <h1>No movie selected</h1>
          <button
            type="button"
            className="play-btn"
            onClick={() => navigate("/home")}
          >
            ◀ Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="movie-card">
      <LogoutButton floating />
      <div
        className="movie-background"
        style={
          currentTitle.cover
            ? {
                backgroundImage: `linear-gradient(to bottom, transparent, rgba(24, 24, 24, 0.4), #181818), url(${currentTitle.cover})`,
              }
            : undefined
        }
      ></div>

      <div className="movie-content">
        {currentTitle.titleImg ? (
          <img
            src={currentTitle.titleImg}
            alt={currentTitle.name || "Movie Logo"}
            className="movie-logo"
          />
        ) : (
          <h1 className="movie-logo" style={{ fontSize: "52px", color: "#fff" }}>
            {currentTitle.name}
          </h1>
        )}

        <div className="movie-buttons">
          <button
            type="button"
            className="play-btn"
            onClick={() => navigate("/home")}
          >
            ◀ Back to Home
          </button>

          <button
            type="button"
            className="icon-btn"
            title={isSaved ? "Remove from My List" : "Add to My List"}
            onClick={() => handleToggleWatchlist(currentTitle)}
          >
            {isSaved ? "✓" : <img src={plusIcon} alt="plus" />}
          </button>

          <button type="button" className="icon-btn" title="Like">
            <img src={likeIcon} alt="Like" />
          </button>
        </div>

        <div className="movie-details">
          <div className="movie-left">
            <p className="movie-year">
              {currentTitle.rating || "N/A"}{" "}
              {currentTitle.releaseDate ? `• ${currentTitle.releaseDate}` : ""}
            </p>

            <p className="movie-rating">
              U/A 13+ violence, mature themes, tobacco use
            </p>

            <h3>Watch in Tamil, Telugu, Hindi, Malayalam, Kannada</h3>

            <p className="movie-description">{currentTitle.desc}</p>
          </div>

          <div className="movie-right">
            <div>
              <h2>Cast:</h2>
              <p>{currentTitle.cast || "Cast unavailable"}</p>
            </div>

            <div>
              <h2>Genres:</h2>
              <p>{currentTitle.genre || "Drama, Action"}</p>
            </div>

            <div>
              <h2>Category:</h2>
              <p>{currentTitle.type === "tv" ? "TV Series" : "Movie"}</p>
            </div>
          </div>
        </div>
      </div>

      {catalog.length > 0 && (
        <MovieCard
          Mtitle="Top five movies"
          movies={catalog.slice(0, 5)}
          myList={myList}
          onToggleWatchlist={handleToggleWatchlist}
          onSelectMovie={(item) =>
            navigate("/movie", { state: { movie: item, catalog } })
          }
        />
      )}
    </div>
  );
}

export default Movie;
