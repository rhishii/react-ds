import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import searchIcon from "../assets/magnifying-glass.svg";
import fallbackPoster from "../assets/netflix-back.jpg";
import LogoutButton from "../components/LogoutButton";
import { fetchMongoCatalog } from "../services/moviesApi";
import {
  getMediaId,
  loadWatchlist,
  saveWatchlist,
  toggleWatchlistItem,
} from "../utils/watchlist";
import "./search.css";

const DEBOUNCE_DELAY_MS = 350;

function Search() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialQuery = location.state?.query || "";

  const [movies, setMovies] = useState([]);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);
  const [myList, setMyList] = useState(loadWatchlist);

  const searchInputRef = useRef(null);

  useEffect(() => {
    let isCancelled = false;

    fetchMongoCatalog()
      .then((items) => {
        if (isCancelled) return;
        setMovies(items);
        setApiError("");
      })
      .catch((error) => {
        if (isCancelled) return;
        const message =
          error.response?.data?.message ||
          "Unable to fetch movies from the MongoDB backend API (http://localhost:3000/movies). Please verify the server is running.";
        setApiError(message);
        setMovies([]);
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

  const handleRetryFetch = () => {
    setIsLoading(true);
    setApiError("");
    setReloadTick((prev) => prev + 1);
  };

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, DEBOUNCE_DELAY_MS);

    return () => clearTimeout(timerId);
  }, [searchQuery]);

  useEffect(() => {
    saveWatchlist(myList);
  }, [myList]);

  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, []);

  const isDebouncing = searchQuery.trim() !== debouncedQuery.trim();
  const normalizedQuery = debouncedQuery.trim().toLowerCase();

  const filteredMovies = useMemo(() => {
    if (!normalizedQuery) {
      return movies;
    }
    return movies.filter((movie) =>
      movie.name.toLowerCase().includes(normalizedQuery)
    );
  }, [movies, normalizedQuery]);

  const handleClearSearch = () => {
    setSearchQuery("");
    setDebouncedQuery("");
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  const handleNavToHome = (navKey) => {
    navigate("/home", { state: { activeNav: navKey } });
  };

  const handleOpenMovie = (movie) => {
    navigate("/movie", { state: { movie, catalog: movies } });
  };

  const handleToggleWatchlist = (event, movie) => {
    event.stopPropagation();
    setMyList((prev) => toggleWatchlistItem(prev, movie));
  };

  return (
    <div className="search-page">
      <header className="search-navbar">
        <div className="search-navbar-inner">
          <button
            type="button"
            className="search-brand"
            onClick={() => handleNavToHome("home")}
          >
            NETFLIX
          </button>

          <nav className="search-nav-links" aria-label="Primary navigation">
            <button
              type="button"
              className="search-nav-link"
              onClick={() => handleNavToHome("home")}
            >
              Home
            </button>
            <button
              type="button"
              className="search-nav-link"
              onClick={() => navigate("/movies")}
            >
              Movies
            </button>
            <button
              type="button"
              className="search-nav-link"
              onClick={() => navigate("/series")}
            >
              Series
            </button>
            <button
              type="button"
              className="search-nav-link"
              onClick={() => navigate("/my-list")}
            >
              My List
            </button>
            <button
              type="button"
              className="search-nav-link"
              onClick={() => navigate("/trending")}
            >
              Trending
            </button>
            <button
              type="button"
              className="search-nav-link"
              onClick={() => navigate("/games")}
            >
              Games
            </button>
            <button
              type="button"
              className="search-nav-link active"
              onClick={() => searchInputRef.current?.focus()}
            >
              Search
            </button>
          </nav>

          <LogoutButton />
        </div>
      </header>

      <main className="search-content">
        <section className="search-hero" aria-label="Movie search">
          <h1 className="search-heading">Search Movies</h1>
          <p className="search-subheading">
            Explore titles, genres, and ratings from MongoDB.
          </p>

          <div className="search-input-box">
            <img src={searchIcon} alt="" className="search-input-icon" />
            <input
              ref={searchInputRef}
              type="text"
              className="search-input-field"
              placeholder="Search by movie name..."
              aria-label="Search movies by name"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                title="Clear search"
              >
                Clear
              </button>
            )}
          </div>
        </section>

        {(isLoading || isDebouncing) && (
          <div className="search-status-box" role="status" aria-live="polite">
            <div className="search-spinner" />
            <p className="search-status-text">
              {isLoading ? "Loading movies from MongoDB..." : "Searching movies..."}
            </p>
          </div>
        )}

        {!isLoading && apiError && (
          <div className="search-error-box" role="alert">
            <h2 className="search-error-title">Could Not Load Movies</h2>
            <p className="search-error-message">{apiError}</p>
            <div className="search-error-actions">
              <button
                type="button"
                className="search-btn-primary"
                onClick={handleRetryFetch}
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {!isLoading && !isDebouncing && !apiError && (
          <section className="search-results-section">
            <div className="search-results-header">
              <h2 className="search-results-title">
                {normalizedQuery
                  ? `Results for "${debouncedQuery.trim()}"`
                  : "All Movies & Shows"}
              </h2>
              <span className="search-results-count">
                {filteredMovies.length}{" "}
                {filteredMovies.length === 1 ? "title" : "titles"}
              </span>
            </div>

            {filteredMovies.length === 0 ? (
              <div className="search-empty-box">
                <h3 className="search-empty-title">No results found</h3>
                <p className="search-empty-text">
                  {normalizedQuery
                    ? `We couldn't find any movie matching "${debouncedQuery.trim()}".`
                    : "No movies are currently available in MongoDB."}
                </p>
                {searchQuery && (
                  <button
                    type="button"
                    className="search-btn-primary"
                    onClick={handleClearSearch}
                  >
                    Clear Search
                  </button>
                )}
              </div>
            ) : (
              <div className="search-grid">
                {filteredMovies.map((movie) => {
                  const movieId = getMediaId(movie);
                  const isSaved = myList.some(
                    (saved) => getMediaId(saved) === movieId
                  );

                  return (
                    <article
                      key={movieId}
                      className="search-movie-card"
                      onClick={() => handleOpenMovie(movie)}
                      tabIndex={0}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          handleOpenMovie(movie);
                        }
                      }}
                    >
                      <div className="search-poster-wrap">
                        <img
                          src={movie.poster || fallbackPoster}
                          alt={movie.name}
                          className="search-poster-img"
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.src = fallbackPoster;
                          }}
                        />

                        <button
                          type="button"
                          className={`search-watchlist-btn ${
                            isSaved ? "saved" : ""
                          }`}
                          onClick={(event) =>
                            handleToggleWatchlist(event, movie)
                          }
                          aria-label={
                            isSaved ? "Remove from My List" : "Add to My List"
                          }
                          title={
                            isSaved ? "Remove from My List" : "Add to My List"
                          }
                        >
                          {isSaved ? "✓" : "+"}
                        </button>

                        <div className="search-hover-details">
                          <span className="search-hover-badge">
                            {movie.type === "tv" ? "TV Show" : "Movie"}
                          </span>
                          <h3 className="search-hover-title">{movie.name}</h3>
                          <div className="search-hover-meta">
                            <span className="search-rating-tag">
                              ★ {movie.rating}
                            </span>
                            <span>{movie.year}</span>
                          </div>
                          <p className="search-hover-genre">{movie.genre}</p>
                          {movie.desc && (
                            <p className="search-hover-desc">{movie.desc}</p>
                          )}
                          <span className="search-hover-cta">
                            View Details →
                          </span>
                        </div>
                      </div>

                      <div className="search-card-body">
                        <h3 className="search-card-title">{movie.name}</h3>
                        <div className="search-card-meta">
                          <span className="search-card-rating">
                            ★ {movie.rating}
                          </span>
                          <span className="search-card-year">{movie.year}</span>
                        </div>
                        <p className="search-card-genre">{movie.genre}</p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default Search;
