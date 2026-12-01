import { useEffect, useMemo, useState } from "react";
import CatalogPageShell from "../components/CatalogPageShell";
import MediaGridCard from "../components/MediaGridCard";
import TrailerModal from "../components/TrailerModal";
import fallbackPoster from "../assets/netflix-back.jpg";
import { useCatalogActions } from "../hooks/useCatalogActions";
import { fetchMongoCatalog } from "../services/moviesApi";

const CATEGORY_TABS = [
  { key: "all", label: "All Trending" },
  { key: "movie", label: "Trending Movies" },
  { key: "tv", label: "Trending TV Shows" },
];

function Trending() {
  const [items, setItems] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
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
      .then((data) => {
        if (isCancelled) return;
        setItems(data);
        setErrorMessage("");
      })
      .catch((error) => {
        if (isCancelled) return;
        setItems([]);
        setErrorMessage(
          error.response?.data?.message ||
            "Unable to load trending titles from MongoDB backend (http://localhost:3000/movies)."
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

  const tabCounts = useMemo(
    () => ({
      all: items.length,
      movie: items.filter((item) => item.type === "movie").length,
      tv: items.filter((item) => item.type === "tv").length,
    }),
    [items]
  );

  const activeItems = useMemo(() => {
    if (activeTab === "all") return items;
    return items.filter((item) => item.type === activeTab);
  }, [activeTab, items]);

  const spotlight = activeItems[0] || null;

  const handleRetry = () => {
    setIsLoading(true);
    setErrorMessage("");
    setReloadTick((prev) => prev + 1);
  };

  return (
    <CatalogPageShell activeNav="trending" myListCount={myList.length}>
      {spotlight && !isLoading && !errorMessage && (
        <section className="catalog-spotlight" aria-label="Featured trending title">
          <img
            src={spotlight.cover || fallbackPoster}
            alt={spotlight.name}
            className="catalog-spotlight-bg"
            onError={(event) => {
              event.currentTarget.src = fallbackPoster;
            }}
          />
          <div className="catalog-spotlight-overlay">
            <span className="catalog-spotlight-tag">#1 Trending Now</span>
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
                onClick={() => handlePlay(spotlight, activeItems)}
              >
                ▶ Play
              </button>
              <button
                type="button"
                className="catalog-btn-secondary"
                onClick={() => handleMoreInfo(spotlight, activeItems)}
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
          <h2 className="catalog-page-title">Trending Movies & Shows</h2>
          <p className="catalog-page-subtitle">
            Live catalog loaded directly from your MongoDB database.
          </p>
        </div>

        <div className="catalog-tabs" role="tablist" aria-label="Trending categories">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              className={`catalog-tab-btn ${
                activeTab === tab.key ? "active" : ""
              }`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
              <span className="catalog-tab-count">{tabCounts[tab.key]}</span>
            </button>
          ))}
        </div>
      </div>

      {isLoading && (
        <div className="catalog-status-box" role="status" aria-live="polite">
          <div className="catalog-spinner" />
          <p className="catalog-status-text">
            Loading trending titles from MongoDB...
          </p>
        </div>
      )}

      {!isLoading && errorMessage && (
        <div className="catalog-error-box" role="alert">
          <h3 className="catalog-error-title">Unable to Load Trending</h3>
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

      {!isLoading && !errorMessage && (
        <section className="catalog-section">
          {activeItems.length === 0 ? (
            <div className="catalog-status-box">
              <p className="catalog-status-text">
                No trending titles found in MongoDB for this category.
              </p>
            </div>
          ) : (
            <div className="media-grid">
              {activeItems.map((movie, index) => (
                <MediaGridCard
                  key={movie.id}
                  item={movie}
                  badgeText={`#${index + 1}`}
                  isSaved={isInMyList(movie)}
                  onPlay={(item) => handlePlay(item, activeItems)}
                  onMoreInfo={(item) => handleMoreInfo(item, activeItems)}
                  onToggleWatchlist={handleToggleWatchlist}
                />
              ))}
            </div>
          )}
        </section>
      )}

      <TrailerModal
        isOpen={trailerModal.isOpen}
        movie={trailerModal.movie}
        onClose={closeTrailerModal}
        onOpenDetails={(item) => handleMoreInfo(item, activeItems)}
      />
    </CatalogPageShell>
  );
}

export default Trending;
