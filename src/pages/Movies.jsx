import { useEffect, useMemo, useState } from "react";
import CatalogPageShell from "../components/CatalogPageShell";
import MediaGridCard from "../components/MediaGridCard";
import TrailerModal from "../components/TrailerModal";
import fallbackPoster from "../assets/netflix-back.jpg";
import { useCatalogActions } from "../hooks/useCatalogActions";
import { fetchMongoCatalog, parseNumericRating } from "../services/moviesApi";

const MOVIE_SECTIONS = [
  { key: "all", label: "All Sections" },
  { key: "popular", label: "Popular Movies" },
  { key: "topRated", label: "Top Rated Movies" },
  { key: "latest", label: "Latest Movies" },
];

function Movies() {
  const [movies, setMovies] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  const {
    myList,
    isInMyList,
    handleToggleWatchlist,
    handleMoreInfo,
    handlePlay,
    trailerModal,
    closeTrailerModal,
  } = useCatalogActions();

  useEffect(() => {
    let isCancelled = false;

    fetchMongoCatalog()
      .then((items) => {
        if (isCancelled) return;
        setMovies(items.filter((item) => item.type === "movie"));
        setErrorMessage("");
      })
      .catch((error) => {
        if (isCancelled) return;
        setMovies([]);
        setErrorMessage(
          error.response?.data?.message ||
            "Unable to load movies from MongoDB backend (http://localhost:3000/movies)."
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

  const handleRetry = () => {
    setIsLoading(true);
    setErrorMessage("");
    setReloadTick((prev) => prev + 1);
  };

  const sections = useMemo(() => {
    const topRated = [...movies].sort(
      (a, b) => parseNumericRating(b.rating) - parseNumericRating(a.rating)
    );
    const latest = [...movies].sort((a, b) =>
      String(b.releaseDate).localeCompare(String(a.releaseDate))
    );

    return [
      { key: "popular", title: "Popular Movies", items: movies },
      { key: "topRated", title: "Top Rated Movies", items: topRated },
      { key: "latest", title: "Latest Movies", items: latest },
    ].filter(
      (section) => activeFilter === "all" || activeFilter === section.key
    );
  }, [activeFilter, movies]);

  const spotlight = movies[0] || null;

  return (
    <CatalogPageShell activeNav="movie" myListCount={myList.length}>
      {spotlight && !isLoading && !errorMessage && (
        <section className="catalog-spotlight" aria-label="Featured movie">
          <img
            src={spotlight.cover || fallbackPoster}
            alt={spotlight.name}
            className="catalog-spotlight-bg"
            onError={(event) => {
              event.currentTarget.src = fallbackPoster;
            }}
          />
          <div className="catalog-spotlight-overlay">
            <span className="catalog-spotlight-tag">Featured Movie</span>
            <h1 className="catalog-spotlight-title">{spotlight.name}</h1>
            <div className="catalog-spotlight-meta">
              <span className="media-rating-score">
                ★ {spotlight.ratingValue}
              </span>
              <span>Release: {spotlight.releaseDate}</span>
              <span>{spotlight.genre}</span>
            </div>
            <p className="catalog-spotlight-desc">{spotlight.overview}</p>
            <div className="catalog-spotlight-actions">
              <button
                type="button"
                className="catalog-btn-primary"
                onClick={() => handlePlay(spotlight, movies)}
              >
                ▶ Play
              </button>
              <button
                type="button"
                className="catalog-btn-secondary"
                onClick={() => handleMoreInfo(spotlight, movies)}
              >
                ⓘ More Info
              </button>
              <button
                type="button"
                className="catalog-btn-secondary"
                onClick={() => handleToggleWatchlist(spotlight)}
              >
                {isInMyList(spotlight) ? "✓ In My List" : "+ Add to My List"}
              </button>
            </div>
          </div>
        </section>
      )}

      <div className="catalog-header-bar">
        <div>
          <h2 className="catalog-page-title">Movies</h2>
          <p className="catalog-page-subtitle">
            Movies loaded directly from your MongoDB database.
          </p>
        </div>

        <div className="catalog-tabs" role="tablist" aria-label="Movie sections">
          {MOVIE_SECTIONS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeFilter === tab.key}
              className={`catalog-tab-btn ${
                activeFilter === tab.key ? "active" : ""
              }`}
              onClick={() => setActiveFilter(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading && (
        <div className="catalog-status-box" role="status" aria-live="polite">
          <div className="catalog-spinner" />
          <p className="catalog-status-text">
            Loading movies from MongoDB...
          </p>
        </div>
      )}

      {!isLoading && errorMessage && (
        <div className="catalog-error-box" role="alert">
          <h3 className="catalog-error-title">Could Not Load Movies</h3>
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

      {!isLoading && !errorMessage && movies.length === 0 && (
        <div className="catalog-status-box">
          <p className="catalog-status-text">
            No movies found in your MongoDB database.
          </p>
        </div>
      )}

      {!isLoading &&
        !errorMessage &&
        movies.length > 0 &&
        sections.map((section) => (
          <section key={section.key} className="catalog-section">
            <div className="catalog-section-header">
              <h3 className="catalog-section-title">{section.title}</h3>
              <span className="catalog-section-count">
                {section.items.length} movies
              </span>
            </div>

            <div className="media-grid">
              {section.items.map((movie) => (
                <MediaGridCard
                  key={`${section.key}-${movie.id}`}
                  item={movie}
                  badgeText="Movie"
                  isSaved={isInMyList(movie)}
                  onPlay={(item) => handlePlay(item, section.items)}
                  onMoreInfo={(item) => handleMoreInfo(item, section.items)}
                  onToggleWatchlist={handleToggleWatchlist}
                />
              ))}
            </div>
          </section>
        ))}

      <TrailerModal
        isOpen={trailerModal.isOpen}
        movie={trailerModal.movie}
        onClose={closeTrailerModal}
        onOpenDetails={(item) => handleMoreInfo(item, movies)}
      />
    </CatalogPageShell>
  );
}

export default Movies;
